import { useCallback, useEffect, useState } from "react";
import {
  getResponders,
  updateResponderAvailability,
} from "../api/responder";
import type {
  ResponderAvailability,
  ResponderRecord,
} from "../types/responder.types";

export function useResponders() {
  const [responders, setResponders] = useState<ResponderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchResponders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getResponders();

      setResponders(response.data || []);
    } catch (err) {
      console.error("Failed to load responders:", err);
      setError("Failed to load responders.");
      setResponders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchResponders();
  }, [fetchResponders]);

  const refresh = useCallback(async () => {
    await fetchResponders();
  }, [fetchResponders]);

  const updateAvailability = useCallback(
    async (id: string, availability: ResponderAvailability) => {
      try {
        const response = await updateResponderAvailability(id, availability);

        setResponders((current) =>
          current.map((responder) =>
            responder._id === id ? response.data : responder
          )
        );

        return response.data;
      } catch (err) {
        console.error("Failed to update responder availability:", err);
        throw err;
      }
    },
    []
  );

  return {
    responders,
    loading,
    error,
    refresh,
    updateAvailability,
  };
}
