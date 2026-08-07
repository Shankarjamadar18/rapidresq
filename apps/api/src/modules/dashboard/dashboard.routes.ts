import { Router } from "express";
import { DashboardController } from "./dashboard.controller";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();

const controller = new DashboardController();

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Dashboard and analytics APIs
 */

/**
 * @swagger
 * /dashboard:
 *   get:
 *     summary: Get dashboard overview
 *     description: Retrieves the main dashboard overview with key operational metrics for the authenticated user.
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard overview retrieved successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               data:
 *                 totalEmergencies: 12
 *                 activeEmergencies: 5
 *                 availableResponders: 8
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get(
  "/",
  authenticate,
  controller.getDashboard.bind(controller)
);

/**
 * @swagger
 * /dashboard/analytics:
 *   get:
 *     summary: Get dashboard analytics
 *     description: Retrieves analytics data for dashboards, including trends and operational summaries.
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Analytics data retrieved successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               data:
 *                 totalIncidents: 120
 *                 resolvedToday: 34
 *                 averageResponseTime: 8.5
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get(
  "/analytics",
  authenticate,
  controller.getAnalytics.bind(controller)
);

export default router;