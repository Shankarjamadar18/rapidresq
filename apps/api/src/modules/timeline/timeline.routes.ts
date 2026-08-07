import { Router } from "express";
import { TimelineController } from "./timeline.controller";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();
const controller = new TimelineController();

/**
 * @swagger
 * tags:
 *   name: Timeline
 *   description: Emergency timeline and history APIs
 */

/**
 * @swagger
 * /timeline/{emergencyId}:
 *   get:
 *     summary: Get emergency timeline
 *     description: Retrieves the complete timeline or history of events for a specific emergency.
 *     tags: [Timeline]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: emergencyId
 *         required: true
 *         schema:
 *           type: string
 *           example: 66ab1234567890
 *     responses:
 *       200:
 *         description: Emergency timeline retrieved successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               data:
 *                 - id: 66ab1234567890
 *                   event: created
 *                   message: Emergency created
 *                   createdAt: 2026-08-07T10:00:00.000Z
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Emergency not found
 *       500:
 *         description: Internal server error
 */
router.get(
  "/:emergencyId",
  authenticate,
  controller.getTimeline.bind(controller)
);

export default router;