import { Schema, model } from "mongoose";
import { IEmergency } from "./emergency.types";

const emergencySchema = new Schema<IEmergency>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      enum: [
        "medical",
        "fire",
        "crime",
        "accident",
        "flood",
        "other",
      ],
      required: true,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "accepted",
        "in_progress",
        "resolved",
        "cancelled",
      ],
      default: "pending",
    },

    priority: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    reportedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    assignedResponder: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    location: {
      type: {
        type: String,
        enum: ["Point"],
        required: true,
      },
      coordinates: {
        type: [Number],
        required: true,
      },
    },

    images: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

emergencySchema.index({
  location: "2dsphere",
});

export const Emergency = model<IEmergency>(
  "Emergency",
  emergencySchema
);