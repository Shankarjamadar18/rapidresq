import { Document, Types } from "mongoose";

export type EmergencyStatus =
  | "pending"
  | "accepted"
  | "in_progress"
  | "completed"
  | "cancelled";

export type EmergencyCategory =
  | "medical"
  | "fire"
  | "crime"
  | "accident"
  | "flood"
  | "other";

export interface IEmergency extends Document {
  title: string;
  description: string;
  category: EmergencyCategory;
  status: EmergencyStatus;
  priority: number;
  reportedBy: Types.ObjectId;
  assignedResponder?: Types.ObjectId;
  completedAt?: Date;
  location: {
    type: "Point";
    coordinates: [number, number];
  };
  images: string[];
  createdAt: Date;
  updatedAt: Date;
}
