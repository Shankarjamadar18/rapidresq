import { useEffect, useState } from "react";
import { getMyResponderProfile } from "../api/responder-self";
import { useAuthStore } from "../store/auth.store";
import type { ResponderRecord } from "../types/responder.types";

export function useResponderProfile() {
  const user = useAuthStore((state) => state.user);
  const [profile, setProfile] = useState<ResponderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || user.role !== "responder") { setLoading(false); return; }
    let active = true;
    setLoading(true);
    getMyResponderProfile(user.id).then((response) => {
      if (active) setProfile(response.data);
    }).catch((cause: unknown) => {
      if (active) setError(cause instanceof Error ? cause.message : "Could not load responder profile.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user]);

  return { profile, loading, error };
}
