import { Router } from "express";
import { ResponderController } from "./responder.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { authorize } from "../../middleware/authorize.middleware";
import type { AuthRequest } from "../../middleware/auth.middleware";
import type { Response, NextFunction } from "express";
import { getRouteParam } from "../../utils/request";
import { validate } from "../../middleware/validate";
import { logger } from "../../core/logger/logger";
import {
  rejectResponderApplicationSchema,
  responderApplicationIdSchema,
  submitResponderApplicationSchema,
  updateAvailabilitySchema,
  updateLocationSchema,
} from "./responder.validation";

const router = Router();
const controller = new ResponderController();

const authorizeResponderOwner = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  const isAdmin = req.user.role === "admin";
  const isOwner =
    req.user.role === "responder" &&
    req.user._id.toString() === getRouteParam(req, "id");

  if (!isAdmin && !isOwner) {
    return res.status(403).json({ success: false, message: "Forbidden" });
  }

  next();
};

router.post(
  "/applications",
  authenticate,
  authorize("citizen"),
  validate(submitResponderApplicationSchema),
  controller.submitApplication.bind(controller),
);

router.get(
  "/applications",
  authenticate,
  authorize("admin"),
  controller.getPendingApplications.bind(controller),
);

router.patch(
  "/applications/:id/approve",
  authenticate,
  authorize("admin"),
  validate(responderApplicationIdSchema),
  controller.approveApplication.bind(controller),
);

router.patch(
  "/applications/:id/reject",
  authenticate,
  authorize("admin"),
  validate(rejectResponderApplicationSchema),
  controller.rejectApplication.bind(controller),
);

/**
 * @swagger
 * tags:
 *   name: Responders
 *   description: Responder management APIs
 */

/**
 * @swagger
 * /responders:
 *   get:
 *     summary: Get all responders
 *     description: Retrieves a list of all registered responders.
 *     tags: [Responders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           example: 10
 *     responses:
 *       200:
 *         description: Responders retrieved successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               data:
 *                 - id: 66ab1234567890
 *                   fullName: John Doe
 *                   role: responder
 *                   availability: available
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get(
  "/",
  authenticate,
  authorize("admin"),
  controller.getAll.bind(controller)
);

/**
 * @swagger
 * /responders/nearby:
 *   get:
 *     summary: Find nearby responders
 *     description: Returns responders near the specified coordinates within a given radius.
 *     tags: [Responders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: lng
 *         required: true
 *         schema:
 *           type: number
 *           example: 72.8777
 *       - in: query
 *         name: lat
 *         required: true
 *         schema:
 *           type: number
 *           example: 19.0760
 *       - in: query
 *         name: radius
 *         required: true
 *         schema:
 *           type: number
 *           example: 5
 *     responses:
 *       200:
 *         description: Nearby responders retrieved successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               data:
 *                 - id: 66ab1234567890
 *                   fullName: John Doe
 *                   distance: 1.2
 *       400:
 *         description: Invalid coordinates or radius
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get(
  "/nearby",
  authenticate,
  authorize("admin", "responder"),
  controller.nearby.bind(controller)
);

/**
 * @swagger
 * /responders/{id}:
 *   get:
 *     summary: Get responder by ID
 *     description: Retrieves the details of a single responder by their unique identifier.
 *     tags: [Responders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           example: 66ab1234567890
 *     responses:
 *       200:
 *         description: Responder details retrieved successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               data:
 *                 id: 66ab1234567890
 *                 fullName: John Doe
 *                 role: responder
 *                 availability: available
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Responder not found
 *       500:
 *         description: Internal server error
 */
router.get(
  "/:id",
  authenticate,
  authorize("admin", "responder"),
  authorizeResponderOwner,
  controller.getById.bind(controller)
);

/**
 * @swagger
 * /responders/{id}/availability:
 *   patch:
 *     summary: Update responder availability
 *     description: Updates the availability status of a specific responder.
 *     tags: [Responders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           example: 66ab1234567890
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - availability
 *             properties:
 *               availability:
 *                 type: string
 *                 example: busy
 *     responses:
 *       200:
 *         description: Availability updated successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Availability updated successfully
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Responder not found
 *       500:
 *         description: Internal server error
 */
router.patch(
  "/:id/availability",
  authenticate,
  authorize("admin", "responder"),
  authorizeResponderOwner,
  validate(updateAvailabilitySchema),
  controller.updateAvailability.bind(controller)
);

/**
 * @swagger
 * /responders/{id}/location:
 *   patch:
 *     summary: Update responder location
 *     description: Updates the live location coordinates of a specific responder.
 *     tags: [Responders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           example: 66ab1234567890
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - latitude
 *               - longitude
 *             properties:
 *               latitude:
 *                 type: number
 *                 example: 19.0760
 *               longitude:
 *                 type: number
 *                 example: 72.8777
 *     responses:
 *       200:
 *         description: Location updated successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Location updated successfully
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Responder not found
 *       500:
 *         description: Internal server error
 */
router.patch(
  "/:id/location",
  authenticate,
  authorize("admin", "responder"),
  authorizeResponderOwner,
  validate(updateLocationSchema),
  controller.updateLocation.bind(controller)
);

logger.info("✅ Responder routes loaded");



export default router;
