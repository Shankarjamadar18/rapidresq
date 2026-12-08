import { useCallback, useContext, useEffect, useState } from "react";
import {
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "../api/notification";
import type { NotificationRecord } from "../types/notification.types";
import { RealtimeContext } from "../realtime/context";
import { notificationRealtimeEvents } from "../types/realtime.types";

export function useNotifications() {
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getNotifications();
      setNotifications(response);
    } catch (err) {
      console.error("Failed to load notifications:", err);
      setError("Failed to load notifications.");
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchNotifications();
  }, [fetchNotifications]);

  const refresh = useCallback(async () => {
    await fetchNotifications();
  }, [fetchNotifications]);

  const socket = useContext(RealtimeContext).socket;

  useEffect(() => {
    if (!socket) return;
    const listener = () => { void refresh(); };
    socket.on(notificationRealtimeEvents.created, listener);
    return () => { socket.off(notificationRealtimeEvents.created, listener); };
  }, [socket, refresh]);

  const markAsRead = useCallback(async (id: string) => {
    try {
      const response = await markNotificationAsRead(id);
      const updatedNotification = response.data;

      if (updatedNotification) {
        setNotifications((current) =>
          current.map((notification) =>
            notification._id === id ? updatedNotification : notification
          )
        );
      }
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
      throw err;
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      await markAllNotificationsAsRead();
      setNotifications((current) =>
        current.map((notification) => ({ ...notification, isRead: true }))
      );
    } catch (err) {
      console.error("Failed to mark notifications as read:", err);
      throw err;
    }
  }, []);

  return {
    notifications,
    loading,
    error,
    refresh,
    markAsRead,
    markAllAsRead,
  };
}
