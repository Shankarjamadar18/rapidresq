import { Request, Response } from "express";
import { NotificationService } from "./notification.service";
import { asyncHandler } from "../../middleware/asyncHandler";

const service = new NotificationService();

export class NotificationController {
  getMyNotifications = asyncHandler(async (req: any, res: Response) => {
    const userId = req.user?.id ?? req.user?._id?.toString();

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    const notifications = await service.getNotifications(userId);

    return res.status(200).json(notifications);
  });

  markAsRead = asyncHandler(async (req: Request, res: Response) => {
    const notification = await service.markAsRead(req.params.id);

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Notification marked as read",
      data: notification,
    });
  });

  markAllAsRead = asyncHandler(async (req: any, res: Response) => {
    await service.markAllAsRead(req.user.id);

    return res.status(200).json({
      success: true,
      message: "All notifications marked as read",
    });
  });
}