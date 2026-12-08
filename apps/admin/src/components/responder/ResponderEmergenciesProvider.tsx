import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  acceptEmergency,
  completeEmergency,
  getEmergencies,
  rejectEmergency,
  startEmergency,
} from "../../api/emergency";
import type { EmergencyRecord } from "../../types/emergency.types";
import {
  MyEmergenciesContext,
  type MyEmergenciesContextValue,
  type ResponderLifecycleAction,
} from "../../hooks/useMyEmergencies";
import { useEmergencyRealtime } from "../../realtime/useEmergencyRealtime";
import { emergencyRealtimeMessages } from "../../types/realtime.types";
import type { EmergencyRealtimeEventName } from "../../types/realtime.types";

interface ProviderProps {
  children: ReactNode;
}

const successMessages: Record<ResponderLifecycleAction, string> = {
  accept: "Emergency accepted.",
  reject: "Assignment rejected and released. This emergency is no longer assigned to you.",
  start: "Emergency response started.",
  complete: "Emergency completed.",
};

function errorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: unknown }>(error)) {
    const message = error.response?.data?.message;
    return typeof message === "string" ? message : error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
}

function ResponderEmergenciesProvider({ children }: ProviderProps) {
  const [emergencies, setEmergencies] = useState<EmergencyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [realtimeNotice, setRealtimeNotice] = useState<string | null>(null);
  const [submittingEmergencyId, setSubmittingEmergencyId] = useState<string | null>(null);
  const requestSequence = useRef(0);
  const actionLock = useRef(false);

  const refresh = useCallback(async (): Promise<boolean> => {
    const requestId = ++requestSequence.current;
    setLoading(true);
    setError(null);
    try {
      const first = await getEmergencies({ page: 1, limit: 100 });
      if (!first.success) throw new Error(first.message || "Could not load assigned emergencies.");

      const records = [...first.data.emergencies];
      for (let page = 2; page <= first.data.pagination.totalPages; page += 1) {
        const response = await getEmergencies({ page, limit: 100 });
        if (!response.success) throw new Error(response.message || "Could not load all assigned emergencies.");
        records.push(...response.data.emergencies);
      }

      if (requestId !== requestSequence.current) return false;
      setEmergencies(records);
      return true;
    } catch (cause) {
      if (requestId !== requestSequence.current) return false;
      setError(errorMessage(cause, "Could not load assigned emergencies."));
      return false;
    } finally {
      if (requestId === requestSequence.current) setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const handleRealtimeEvent = useCallback((eventName: EmergencyRealtimeEventName) => {
    if (!actionLock.current) setRealtimeNotice(emergencyRealtimeMessages[eventName]);
    void refresh();
  }, [refresh]);
  useEmergencyRealtime(handleRealtimeEvent);

  const runAction = useCallback(async (id: string, action: ResponderLifecycleAction): Promise<boolean> => {
    if (actionLock.current) return false;
    actionLock.current = true;
    setSubmittingEmergencyId(id);
    setError(null);
    setSuccess(null);

    try {
      const operations: Record<ResponderLifecycleAction, (emergencyId: string) => ReturnType<typeof acceptEmergency>> = {
        accept: acceptEmergency,
        reject: rejectEmergency,
        start: startEmergency,
        complete: completeEmergency,
      };
      const response = await operations[action](id);
      if (!response.success || !response.data) {
        throw new Error(response.message || "The server did not confirm the emergency update.");
      }

      if (action === "reject") {
        setEmergencies((current) => current.filter((item) => item._id !== id));
      } else {
        setEmergencies((current) => current.map((item) => item._id === id ? response.data : item));
      }
      setSuccess(successMessages[action]);

      const refreshed = await refresh();
      if (!refreshed) {
        setError("The action succeeded, but assigned emergencies could not be refreshed. Retry the refresh.");
      }
      return true;
    } catch (cause) {
      const actionError = errorMessage(cause, "The emergency may have changed or may no longer be assigned to you. Refresh and try again.");
      const refreshed = await refresh();
      setError(refreshed ? actionError : `${actionError} The assigned emergency list could not be refreshed.`);
      return false;
    } finally {
      actionLock.current = false;
      setSubmittingEmergencyId(null);
    }
  }, [refresh]);

  const clearFeedback = useCallback(() => {
    setError(null);
    setSuccess(null);
    setRealtimeNotice(null);
  }, []);

  const value: MyEmergenciesContextValue = {
    emergencies,
    loading,
    error,
    success,
    realtimeNotice,
    submittingEmergencyId,
    refresh,
    runAction,
    clearFeedback,
  };

  return <MyEmergenciesContext.Provider value={value}>{children}</MyEmergenciesContext.Provider>;
}

export default ResponderEmergenciesProvider;
