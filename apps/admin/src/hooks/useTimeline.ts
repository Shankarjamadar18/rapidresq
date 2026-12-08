import { useCallback, useRef, useState } from "react";
import { getEmergencyTimeline } from "../api/timeline";
import type { TimelineRecord } from "../types/timeline.types";

export function useTimeline() {
  const [timeline, setTimeline] = useState<TimelineRecord[]>([]);
  const [emergencyId, setEmergencyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestSequence = useRef(0);

  const loadTimeline = useCallback(async (id: string) => {
    const requestId = ++requestSequence.current;
    try {
      setLoading(true);
      setError(null);

      const response = await getEmergencyTimeline(id);
      if (!response.success) {
        throw new Error(response.message || "Failed to load the emergency timeline.");
      }
      if (requestId !== requestSequence.current) return;
      setTimeline(response.data);
      setEmergencyId(id);
    } catch (err) {
      console.error("Failed to load emergency timeline:", err);
      if (requestId !== requestSequence.current) return;
      const response = typeof err === "object" && err !== null && "response" in err
        ? err.response
        : undefined;
      const data = typeof response === "object" && response !== null && "data" in response
        ? response.data
        : undefined;
      const message = typeof data === "object" && data !== null && "message" in data && typeof data.message === "string"
        ? data.message
        : err instanceof Error
          ? err.message
          : "Failed to load the emergency timeline.";
      setError(message);
      setTimeline([]);
      setEmergencyId(id);
    } finally {
      if (requestId === requestSequence.current) setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    if (emergencyId) {
      await loadTimeline(emergencyId);
    }
  }, [emergencyId, loadTimeline]);

  return {
    timeline,
    emergencyId,
    loading,
    error,
    loadTimeline,
    refresh,
  };
}
