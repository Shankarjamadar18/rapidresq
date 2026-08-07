import { Schema, model } from "mongoose";
import { ITimeline, TimelineEvent } from "./timeline.types";

const timelineSchema = new Schema<ITimeline>(
  {
    emergencyId: {
      type: Schema.Types.ObjectId,
      ref: "Emergency",
      required: true,
    },

    event: {
      type: String,
      enum: Object.values(TimelineEvent),
      required: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: {
      createdAt: true,
      updatedAt: false,
    },
  }
);

export const Timeline = model<ITimeline>(
  "Timeline",
  timelineSchema
);