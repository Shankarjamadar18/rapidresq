import { Notification } from "./notification.model";
import { NotificationType } from "./notification.types";

export class NotificationRepository {
  async create(
    recipient: string,
    title: string,
    message: string,
    type: NotificationType
  ) {


    const notification = await Notification.create({
      recipient,
      title,
      message,
      type,
    });




    return notification;
  }

  async findByUser(userId: string) {
    return Notification.find({
      recipient: userId,
    }).sort({
      createdAt: -1,
    });
  }

  async markAsRead(id: string) {
    return Notification.findByIdAndUpdate(
      id,
      {
        isRead: true,
      },
      {
        new: true,
      }
    );
  }

  async markAllAsRead(userId: string) {
    return Notification.updateMany(
      {
        recipient: userId,
        isRead: false,
      },
      {
        isRead: true,
      }
    );
  }

  async delete(id: string) {
    return Notification.findByIdAndDelete(id);
  }
}