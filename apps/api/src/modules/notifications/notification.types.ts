import { Document, Types } from "mongoose";

export enum NotificationType {
  INFO = "info",
  ASSIGNMENT = "assignment",
  ACCEPTED = "accepted",
  STARTED = "started",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
  REJECTED = "rejected",
}
export interface INotification extends Document {
  recipient: Types.ObjectId;

  title: string;

  message: string;

  type: NotificationType;

  isRead: boolean;

  createdAt: Date;
}