import { NotificationRepository } from "./notification.repository";
import { NotificationType } from "./notification.types";

export class NotificationService {
  private repository = new NotificationRepository();

  async createNotification(
    recipient: string,
    title: string,
    message: string,
    type: NotificationType
  ) {
    return this.repository.create(
      recipient,
      title,
      message,
      type
    );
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