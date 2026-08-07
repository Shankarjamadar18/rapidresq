import { Schema, model } from "mongoose";
import {
  INotification,
  NotificationType,
} from "./notification.types";

const notificationSchema =
  new Schema<INotification>(
    {
      recipient: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      title: {
        type: String,
        required: true,
        trim: true,
      },

      message: {
        type: String,
        required: true,
        trim: true,
      },

      type: {
        type: String,
        enum: Object.values(NotificationType),
        default: NotificationType.INFO,
      },

      isRead: {
        type: Boolean,
        default: false,
      },
    },
    {
      timestamps: {
        createdAt: true,
        updatedAt: false,
      },
    }
  );

export const Notification = model<INotification>(
  "Notification",
  notificationSchema
);