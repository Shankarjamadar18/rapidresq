import { Request, Response } from "express";
import type { AuthRequest } from "../../middleware/auth.middleware";
import { NotificationService } from "./notification.service";
import { asyncHandler } from "../../middleware/asyncHandler";
import { getRouteParam } from "../../utils/request";

const service = new NotificationService();

export class NotificationController {
  getMyNotifications = asyncHandler(async (req: AuthRequest, res: Response) => {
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
    const notification = await service.markAsRead(getRouteParam(req, "id"));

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

  markAllAsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
    await service.markAllAsRead(req.user!._id.toString());

    return res.status(200).json({
      success: true,
      message: "All notifications marked as read",
    });
  });
}
