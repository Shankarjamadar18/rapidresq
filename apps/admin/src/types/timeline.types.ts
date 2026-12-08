export type TimelineEvent =
  | "created"
  | "assigned"
  | "accepted"
  | "started"
  | "completed"
  | "cancelled"
  | "rejected";

export interface TimelineActor {
  _id: string;
  fullName: string;
  email: string;
  role: "citizen" | "responder" | "admin";
}

export interface TimelineRecord {
  _id: string;
  emergencyId: string;
  event: TimelineEvent;
  message: string;
  createdBy?: TimelineActor | string | null;
  createdAt: string;
}

export interface TimelineResponse {
  success: boolean;
  data: TimelineRecord[];
  message?: string;
}
