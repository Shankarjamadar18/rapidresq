import { Document, Types } from "mongoose";

export enum TimelineEvent {
  CREATED = "created",
  ASSIGNED = "assigned",
  ACCEPTED = "accepted",
  STARTED = "started",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
  REJECTED = "rejected",
}

export interface ITimeline extends Document {
  emergencyId: Types.ObjectId;
  event: TimelineEvent;
  message: string;
  createdBy?: Types.ObjectId;
  createdAt: Date;
}