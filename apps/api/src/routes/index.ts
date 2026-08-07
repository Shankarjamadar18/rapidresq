import { Router } from "express";

import userRoutes from "../modules/users/user.routes";
import authRoutes from "../modules/auth/auth.routes";
import emergencyRoutes from "../modules/emergency/emergency.routes";
import responderRoutes from "../modules/responders/responder.routes";
import timelineRoutes from "../modules/timeline/timeline.routes";
import notificationRoutes from "../modules/notifications/notification.routes";
import dashboardRoutes from "../modules/dashboard/dashboard.routes";
import { logger } from "../core/logger/logger";

const router = Router();

router.use("/users", userRoutes);

router.use("/auth", authRoutes);

router.use("/emergency", emergencyRoutes);

router.use("/responders", responderRoutes);

router.use("/timeline", timelineRoutes);

router.use("/notifications", notificationRoutes);

router.use("/dashboard",dashboardRoutes);

logger.info("✅ routes/index.ts loaded");

export default router;