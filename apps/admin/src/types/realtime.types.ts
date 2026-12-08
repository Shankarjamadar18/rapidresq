import type { EmergencyCategory, EmergencyStatus } from "./emergency.types";

export const emergencyRealtimeEvents = {
  created: "emergency:created",
  assigned: "emergency:assigned",
  accepted: "emergency:accepted",
  rejected: "emergency:rejected",
  started: "emergency:started",
  completed: "emergency:completed",
  cancelled: "emergency:cancelled",
} as const;

export const responderRealtimeEvents = {
  locationUpdated: "responder:location_updated",
} as const;

export const notificationRealtimeEvents = {
  created: "notification:created",
} as const;

export type EmergencyRealtimeEventName = typeof emergencyRealtimeEvents[keyof typeof emergencyRealtimeEvents];

/** Mirrors the minimal F2.5.2 API payload; emergency details still come from authorized REST endpoints. */
export interface EmergencyRealtimePayload {
  emergencyId: string;
  status: EmergencyStatus;
  category: EmergencyCategory;
  priority: number;
  occurredAt: string;
}

export interface EmergencyRealtimeServerEvents extends Record<string, (...args: never[]) => void> {
  [emergencyRealtimeEvents.created]: (payload: EmergencyRealtimePayload) => void;
  [emergencyRealtimeEvents.assigned]: (payload: EmergencyRealtimePayload) => void;
  [emergencyRealtimeEvents.accepted]: (payload: EmergencyRealtimePayload) => void;
  [emergencyRealtimeEvents.rejected]: (payload: EmergencyRealtimePayload) => void;
  [emergencyRealtimeEvents.started]: (payload: EmergencyRealtimePayload) => void;
  [emergencyRealtimeEvents.completed]: (payload: EmergencyRealtimePayload) => void;
  [emergencyRealtimeEvents.cancelled]: (payload: EmergencyRealtimePayload) => void;
  [responderRealtimeEvents.locationUpdated]: (payload: ResponderLocationRealtimePayload) => void;
  [notificationRealtimeEvents.created]: (payload: NotificationRealtimePayload) => void;
}

export interface ResponderLocationRealtimePayload {
  responderId: string;
  occurredAt: string;
}

export interface NotificationRealtimePayload {
  notificationId: string;
  title: string;
  message: string;
  type: string;
  occurredAt: string;
}

export const emergencyRealtimeEventNames = Object.values(emergencyRealtimeEvents);

export const emergencyRealtimeMessages: Record<EmergencyRealtimeEventName, string> = {
  [emergencyRealtimeEvents.created]: "A new emergency was reported.",
  [emergencyRealtimeEvents.assigned]: "A responder was assigned to an emergency.",
  [emergencyRealtimeEvents.accepted]: "An emergency assignment was accepted.",
  [emergencyRealtimeEvents.rejected]: "A responder returned an emergency to the pending queue.",
  [emergencyRealtimeEvents.started]: "An emergency response started.",
  [emergencyRealtimeEvents.completed]: "An emergency was completed.",
  [emergencyRealtimeEvents.cancelled]: "An emergency was cancelled.",
};
