export type NotificationType =
  | "info"
  | "assignment"
  | "accepted"
  | "started"
  | "completed"
  | "cancelled"
  | "rejected";

export interface NotificationRecord {
  _id: string;
  recipient: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
}

export type NotificationListResponse = NotificationRecord[];

export interface NotificationActionResponse {
  success: boolean;
  message?: string;
  data?: NotificationRecord;
}
