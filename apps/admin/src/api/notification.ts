import apiClient from "./client";
import type {
  NotificationActionResponse,
  NotificationListResponse,
} from "../types/notification.types";

export const getNotifications = async (): Promise<NotificationListResponse> => {
  const response = await apiClient.get<NotificationListResponse>(
    "/notifications"
  );

  return response.data;
};

export const markNotificationAsRead = async (
  id: string
): Promise<NotificationActionResponse> => {
  const response = await apiClient.patch<NotificationActionResponse>(
    `/notifications/${id}/read`
  );

  return response.data;
};

export const markAllNotificationsAsRead = async (): Promise<NotificationActionResponse> => {
  const response = await apiClient.patch<NotificationActionResponse>(
    "/notifications/read-all"
  );

  return response.data;
};
