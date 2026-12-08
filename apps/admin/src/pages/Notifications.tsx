import { useState } from "react";
import { useNotifications } from "../hooks/useNotifications";
import type { NotificationType } from "../types/notification.types";
import "./notifications.css";

const formatLabel = (value: string) =>
  value.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

const formatDate = (value: string) => new Date(value).toLocaleString();

function Notifications() {
  const {
    notifications,
    loading,
    error,
    refresh,
    markAsRead,
    markAllAsRead,
  } = useNotifications();
  const [updatingNotificationId, setUpdatingNotificationId] = useState<string | null>(null);
  const [markingAllAsRead, setMarkingAllAsRead] = useState(false);

  const unreadCount = notifications.filter((notification) => !notification.isRead).length;

  const handleMarkAsRead = async (id: string) => {
    try {
      setUpdatingNotificationId(id);
      await markAsRead(id);
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
      window.alert("Unable to mark this notification as read.");
    } finally {
      setUpdatingNotificationId(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setMarkingAllAsRead(true);
      await markAllAsRead();
    } catch (err) {
      console.error("Failed to mark all notifications as read:", err);
      window.alert("Unable to mark all notifications as read.");
    } finally {
      setMarkingAllAsRead(false);
    }
  };

  const getTypeClassName = (type: NotificationType) =>
    `notification-type notification-type-${type}`;

  if (loading) {
    return <div className="dashboard-message">Loading notifications...</div>;
  }

  if (error) {
    return <div className="dashboard-message">{error}</div>;
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <h2>Notifications</h2>
        <p>Review notifications sent to your authenticated account.</p>
      </div>

      <div className="notification-toolbar">
        <div className="notification-toolbar-copy">
          <strong>{unreadCount}</strong>
          <span>{unreadCount === 1 ? "unread notification" : "unread notifications"}</span>
        </div>

        <div className="notification-actions">
          <button type="button" onClick={() => void refresh()}>
            Refresh
          </button>
          <button
            type="button"
            disabled={unreadCount === 0 || markingAllAsRead}
            onClick={() => void handleMarkAllAsRead()}
          >
            Mark all as read
          </button>
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="dashboard-message">No notifications found.</div>
      ) : (
        <div className="notification-list">
          {notifications.map((notification) => (
            <article
              key={notification._id}
              className={`notification-card${notification.isRead ? "" : " notification-card-unread"}`}
            >
              <div className="notification-card-main">
                <div className="notification-card-header">
                  <h3>{notification.title}</h3>
                  <span className={getTypeClassName(notification.type)}>
                    {formatLabel(notification.type)}
                  </span>
                </div>
                <p>{notification.message}</p>
                <time dateTime={notification.createdAt}>
                  {formatDate(notification.createdAt)}
                </time>
              </div>

              {!notification.isRead && (
                <button
                  type="button"
                  disabled={updatingNotificationId === notification._id}
                  onClick={() => void handleMarkAsRead(notification._id)}
                >
                  Mark as read
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notifications;
