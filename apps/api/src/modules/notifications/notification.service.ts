import { NotificationRepository } from "./notification.repository";
import { publishNotificationEvent } from "../../core/socket/socket";
import { NotificationType } from "./notification.types";

export class NotificationService {
  private repository = new NotificationRepository();

  async createNotification(
    recipient: string,
    title: string,
    message: string,
    type: NotificationType
  ) {
    const notification = await this.repository.create(
      recipient,
      title,
      message,
      type
    );

    publishNotificationEvent(recipient, {
      notificationId: notification._id.toString(),
      title: notification.title,
      message: notification.message,
      type: notification.type,
      occurredAt: new Date().toISOString(),
    });

    return notification;
  }

  async getNotifications(userId: string) {
    return this.repository.findByUser(userId);
  }

  async markAsRead(id: string) {
    return this.repository.markAsRead(id);
  }

  async markAllAsRead(userId: string) {
    return this.repository.markAllAsRead(userId);
  }

  async deleteNotification(id: string) {
    return this.repository.delete(id);
  }
}