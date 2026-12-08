import { createContext, useContext } from "react";
import type { EmergencyRecord } from "../types/emergency.types";

export type ResponderLifecycleAction = "accept" | "reject" | "start" | "complete";

export interface MyEmergenciesContextValue {
  emergencies: EmergencyRecord[];
  loading: boolean;
  error: string | null;
  success: string | null;
  realtimeNotice: string | null;
  submittingEmergencyId: string | null;
  refresh: () => Promise<boolean>;
  runAction: (id: string, action: ResponderLifecycleAction) => Promise<boolean>;
  clearFeedback: () => void;
}

export const MyEmergenciesContext = createContext<MyEmergenciesContextValue | null>(null);

export function useMyEmergencies(): MyEmergenciesContextValue {
  const context = useContext(MyEmergenciesContext);
  if (!context) throw new Error("useMyEmergencies must be used within a responder emergency provider.");
  return context;
}
