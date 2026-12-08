import { useCallback, useEffect, useRef, useState } from "react";
import {
  acceptEmergency,
  assignResponder,
  autoAssignResponder,
  cancelEmergency,
  completeEmergency,
  deleteEmergency,
  getEmergencies,
  rejectEmergency,
  startEmergency,
  updateEmergencyStatus,
} from "../api/emergency";
import type { EmergencyQueryParams } from "../api/emergency";
import type {
  EmergencyRecord,
  EmergencyStatus,
  PaginationMetadata,
} from "../types/emergency.types";

type EmergencyFilters = Omit<EmergencyQueryParams, "page" | "limit">;

export function useEmergencies(filters: EmergencyFilters = {}) {
  const [emergencies, setEmergencies] = useState<EmergencyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginationMetadata | null>(null);
  const [page, setPage] = useState(1);
  const limit = 10;
  const requestSequence = useRef(0);

  const fetchEmergencies = useCallback(
    async (nextPage = 1) => {
      const requestId = ++requestSequence.current;
      try {
        setLoading(true);
        setError(null);

        const response = await getEmergencies({
          ...filters,
          page: nextPage,
          limit,
        });

        if (!response.success) {
          throw new Error(response.message || "The server could not load emergencies.");
        }

        if (requestId !== requestSequence.current) return false;
        setEmergencies(response.data?.emergencies || []);
        setPagination(response.data?.pagination || null);
        setPage(nextPage);
        return true;
      } catch (err) {
        console.error("Failed to load emergencies:", err);
        if (requestId !== requestSequence.current) return false;
        const responseData = (err as {
          response?: { data?: { message?: unknown } };
        }).response?.data;
        const responseMessage = responseData?.message;
        setError(
          typeof responseMessage === "string"
            ? responseMessage
            : err instanceof Error
              ? err.message
              : "Failed to load emergencies."
        );
        return false;
      } finally {
        if (requestId === requestSequence.current) setLoading(false);
      }
    },
    [filters, limit]
  );

  useEffect(() => {
    void fetchEmergencies(1);
  }, [fetchEmergencies]);

  const refresh = useCallback(async () => {
    return fetchEmergencies(page);
  }, [fetchEmergencies, page]);

  const fetchPage = useCallback(
    async (nextPage: number) => {
      return fetchEmergencies(nextPage);
    },
    [fetchEmergencies]
  );

  const updateStatus = useCallback(async (id: string, status: EmergencyStatus) => {
    try {
      const response = await updateEmergencyStatus(id, status);
      setEmergencies((current) =>
        current.map((emergency) =>
          emergency._id === id ? response.data : emergency
        )
      );
      return response.data;
    } catch (err) {
      console.error("Failed to update emergency status:", err);
      throw err;
    }
  }, []);

  const assign = useCallback(async (id: string, responderId: string) => {
    try {
      const response = await assignResponder(id, responderId);
      const updatedEmergency = response.data.emergency;

      if (!response.success || !updatedEmergency) {
        throw new Error(response.message || "The responder assignment was not confirmed by the server.");
      }

      setEmergencies((current) =>
        current.map((emergency) =>
          emergency._id === id ? updatedEmergency : emergency
        )
      );
      return updatedEmergency;
    } catch (err) {
      console.error("Failed to assign responder:", err);
      throw err;
    }
  }, []);

  const autoAssign = useCallback(async (id: string) => {
    try {
      const response = await autoAssignResponder(id);
      const updatedEmergency = response.data.emergency;
      const assignedResponder = response.data.responder;

      if (!response.success || !updatedEmergency || !assignedResponder) {
        throw new Error(response.message || "The server did not confirm an automatic responder assignment.");
      }

      setEmergencies((current) =>
        current.map((emergency) =>
          emergency._id === id ? updatedEmergency : emergency
        )
      );
      return { emergency: updatedEmergency, responder: assignedResponder };
    } catch (err) {
      console.error("Failed to auto-assign responder:", err);
      throw err;
    }
  }, []);

  const remove = useCallback(async (id: string) => {
    try {
      await deleteEmergency(id);
      setEmergencies((current) => current.filter((emergency) => emergency._id !== id));
    } catch (err) {
      console.error("Failed to delete emergency:", err);
      throw err;
    }
  }, []);

  const accept = useCallback(async (id: string) => {
    try {
      const response = await acceptEmergency(id);
      if (!response.success || !response.data) {
        throw new Error(response.message || "The server did not confirm accepting this emergency.");
      }
      setEmergencies((current) =>
        current.map((emergency) =>
          emergency._id === id ? response.data : emergency
        )
      );
      return response.data;
    } catch (err) {
      console.error("Failed to accept emergency:", err);
      throw err;
    }
  }, []);

  const start = useCallback(async (id: string) => {
    try {
      const response = await startEmergency(id);
      if (!response.success || !response.data) {
        throw new Error(response.message || "The server did not confirm starting this emergency.");
      }
      setEmergencies((current) =>
        current.map((emergency) =>
          emergency._id === id ? response.data : emergency
        )
      );
      return response.data;
    } catch (err) {
      console.error("Failed to start emergency:", err);
      throw err;
    }
  }, []);

  const reject = useCallback(async (id: string) => {
    try {
      const response = await rejectEmergency(id);
      if (!response.success || !response.data) {
        throw new Error(response.message || "The server did not confirm rejecting this emergency.");
      }
      setEmergencies((current) =>
        current.map((emergency) =>
          emergency._id === id ? response.data : emergency
        )
      );
      return response.data;
    } catch (err) {
      console.error("Failed to reject emergency:", err);
      throw err;
    }
  }, []);

  const complete = useCallback(async (id: string) => {
    try {
      const response = await completeEmergency(id);
      if (!response.success || !response.data) {
        throw new Error(response.message || "The server did not confirm completing this emergency.");
      }
      setEmergencies((current) =>
        current.map((emergency) =>
          emergency._id === id ? response.data : emergency
        )
      );
      return response.data;
    } catch (err) {
      console.error("Failed to complete emergency:", err);
      throw err;
    }
  }, []);

  const cancel = useCallback(async (id: string) => {
    try {
      const response = await cancelEmergency(id);
      setEmergencies((current) =>
        current.map((emergency) =>
          emergency._id === id ? response.data : emergency
        )
      );
    } catch (err) {
      console.error("Failed to cancel emergency:", err);
      throw err;
    }
  }, []);

  return {
    emergencies,
    loading,
    error,
    pagination,
    page,
    fetchPage,
    refresh,
    updateStatus,
    assign,
    autoAssign,
    remove,
    accept,
    start,
    reject,
    complete,
    cancel,
  };
}
