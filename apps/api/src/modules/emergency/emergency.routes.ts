import { Router } from "express";
import { EmergencyController } from "./emergency.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { authorize } from "../../middleware/authorize.middleware";
import { logger } from "../../core/logger/logger";
import { validate } from "../../middleware/validate";
import {
  createEmergencySchema,
  updateEmergencySchema,
  updateStatusSchema,
  assignResponderSchema,
} from "./emergency.validation";

const router = Router();
const controller = new EmergencyController();
/**
 * @swagger
 * tags:
 *   name: Emergency
 *   description: Emergency Management APIs
 */

/**
 * @swagger
 * /emergency:
 *   post:
 *     summary: Create a new emergency
 *     description: Creates a new emergency report and returns the created emergency details for responders and operators.
 *     tags: [Emergency]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - category
 *             properties:
 *               title:
 *                 type: string
 *                 example: Major Fire
 *               description:
 *                 type: string
 *                 example: Fire at city mall
 *               category:
 *                 type: string
 *                 example: fire
 *               priority:
 *                 type: integer
 *                 example: 1
 *               location:
 *                 type: object
 *                 example:
 *                   type: Point
 *                   coordinates: [72.8777, 19.0760]
 *     responses:
 *       201:
 *         description: Emergency created successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Emergency created successfully
 *               data:
 *                 id: 66ab1234567890
 *                 title: Major Fire
 *                 status: open
 *                 category: fire
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

router.post(
  "/",
  authenticate,
  authorize("citizen"),
  validate(createEmergencySchema),
  controller.create.bind(controller)
);
/**
 * @swagger
 * /emergency:
 *   get:
 *     summary: Get all emergencies
 *     description: Retrieves a paginated list of emergencies with optional filters for status, category, priority, and search terms.
 *     tags: [Emergency]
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
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           example: open
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           example: fire
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *           example: mall
 *     responses:
 *       200:
 *         description: List of emergencies retrieved successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               data:
 *                 - id: 66ab1234567890
 *                   title: Major Fire
 *                   status: open
 *                   category: fire
 *                   priority: 1
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

router.get(
  "/",
  authenticate,
  controller.getAll.bind(controller)
);

/**
 * @swagger
 * /emergency/nearby:
 *   get:
 *     summary: Find nearby emergencies
 *     description: Returns emergencies near the provided coordinates within the requested radius.
 *     tags: [Emergency]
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
 *         description: Nearby emergencies retrieved successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               data:
 *                 - id: 66ab1234567890
 *                   title: Major Fire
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
  controller.nearby.bind(controller)
);

/**
 * @swagger
 * /emergency/status/{status}:
 *   get:
 *     summary: Get emergencies by status
 *     description: Returns all emergencies that match the provided status value.
 *     tags: [Emergency]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: status
 *         required: true
 *         schema:
 *           type: string
 *           example: open
 *     responses:
 *       200:
 *         description: Emergencies retrieved successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               data:
 *                 - id: 66ab1234567890
 *                   title: Major Fire
 *                   status: open
 *       400:
 *         description: Invalid status value
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: No emergencies found for the given status
 *       500:
 *         description: Internal server error
 */
router.get(
  "/status/:status",
  authenticate,
  controller.getByStatus.bind(controller)
);

/**
 * @swagger
 * /emergency/stats:
 *   get:
 *     summary: Get emergency statistics
 *     description: Returns aggregate emergency statistics for the current system state.
 *     tags: [Emergency]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics retrieved successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               data:
 *                 total: 12
 *                 open: 5
 *                 inProgress: 3
 *                 completed: 4
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get(
  "/stats",
  authenticate,
  controller.stats.bind(controller)
);

/**
 * @swagger
 * /emergency/{id}/auto-assign:
 *   post:
 *     summary: Auto-assign the nearest responder
 *     description: Automatically assigns the nearest available responder to the specified emergency.
 *     tags: [Emergency]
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
 *         description: Responder assigned successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Responder assigned successfully
 *               data:
 *                 emergency:
 *                   id: 66ab1234567890
 *                   assignedResponder: 66cd9876543210
 *                 responder:
 *                   id: 66cd9876543210
 *                   availability: busy
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Emergency not found
 *       500:
 *         description: Internal server error
 */
router.post(
  "/:id/auto-assign",
  authenticate,
  authorize("admin"),
  controller.autoAssign.bind(controller)
);

/**
 * @swagger
 * /emergency/{id}/accept:
 *   patch:
 *     summary: Accept an emergency
 *     description: Marks the specified emergency as accepted by the current responder.
 *     tags: [Emergency]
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
 *         description: Emergency accepted successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Emergency accepted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Emergency not found
 *       500:
 *         description: Internal server error
 */
router.patch(
  "/:id/accept",
  authenticate,
  authorize("responder"),
  controller.acceptEmergency.bind(controller)
);

/**
 * @swagger
 * /emergency/{id}/start:
 *   patch:
 *     summary: Start an emergency response
 *     description: Starts the response workflow for the specified emergency.
 *     tags: [Emergency]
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
 *         description: Emergency started successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Emergency started successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Emergency not found
 *       500:
 *         description: Internal server error
 */
router.patch(
  "/:id/start",
  authenticate,
  authorize("responder"),
  controller.start.bind(controller)
);

/**
 * @swagger
 * /emergency/{id}/reject:
 *   patch:
 *     summary: Reject an emergency
 *     description: Rejects the given emergency and notifies the reporting user.
 *     tags: [Emergency]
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
 *         description: Emergency rejected successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Emergency rejected successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Emergency not found
 *       500:
 *         description: Internal server error
 */
router.patch(
  "/:id/reject",
  authenticate,
  authorize("responder"),
  controller.rejectEmergency.bind(controller)
);

/**
 * @swagger
 * /emergency/{id}/complete:
 *   patch:
 *     summary: Complete an emergency
 *     description: Marks the specified emergency as completed.
 *     tags: [Emergency]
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
 *         description: Emergency completed successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Emergency completed successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Emergency not found
 *       500:
 *         description: Internal server error
 */
router.patch(
  "/:id/complete",
  authenticate,
  authorize("responder"),
  controller.completeEmergency.bind(controller)
);

/**
 * @swagger
 * /emergency/{id}/cancel:
 *   patch:
 *     summary: Cancel an emergency
 *     description: Cancels the specified emergency and updates its status.
 *     tags: [Emergency]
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
 *         description: Emergency cancelled successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Emergency cancelled successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Emergency not found
 *       500:
 *         description: Internal server error
 */
router.patch(
  "/:id/cancel",
  authenticate,
  controller.cancel.bind(controller)
);

/**
 * @swagger
 * /emergency/export:
 *   get:
 *     summary: Export emergencies as CSV
 *     description: Exports emergency records based on the supplied filters.
 *     tags: [Emergency]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           example: open
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           example: fire
 *     responses:
 *       200:
 *         description: CSV export generated successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get(
  "/export",
  authenticate,
  controller.exportCSV.bind(controller)
);

/**
 * @swagger
 * /emergency/{id}:
 *   get:
 *     summary: Get emergency by ID
 *     description: Retrieves the details of a single emergency by its unique identifier.
 *     tags: [Emergency]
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
 *         description: Emergency details retrieved successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               data:
 *                 id: 66ab1234567890
 *                 title: Major Fire
 *                 status: open
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Emergency not found
 *       500:
 *         description: Internal server error
 */

router.get(
  "/:id",
  authenticate,
  controller.getById.bind(controller)
);
/**
 * @swagger
 * /emergency/{id}:
 *   patch:
 *     summary: Update emergency
 *     description: Updates the editable attributes of an existing emergency.
 *     tags: [Emergency]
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
 *             properties:
 *               title:
 *                 type: string
 *                 example: Major Fire Updated
 *               description:
 *                 type: string
 *                 example: Fire at city mall updated
 *               priority:
 *                 type: integer
 *                 example: 2
 *     responses:
 *       200:
 *         description: Emergency updated successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Emergency updated successfully
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Emergency not found
 *       500:
 *         description: Internal server error
 */

router.patch(
  "/:id",
  authenticate,
  authorize("admin"),
  validate(updateEmergencySchema),
  controller.update.bind(controller)
);

/**
 * @swagger
 * /emergency/{id}/status:
 *   patch:
 *     summary: Update emergency status
 *     description: Updates the current status of a specific emergency.
 *     tags: [Emergency]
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
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 example: in-progress
 *     responses:
 *       200:
 *         description: Emergency status updated successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Emergency status updated successfully
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Emergency not found
 *       500:
 *         description: Internal server error
 */
router.patch(
  "/:id/status",
  authenticate,
  authorize("admin"),
  validate(updateStatusSchema),
  controller.updateStatus.bind(controller)
);

/**
 * @swagger
 * /emergency/{id}/assign:
 *   patch:
 *     summary: Assign a responder to an emergency
 *     description: Assigns a specific responder to the indicated emergency.
 *     tags: [Emergency]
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
 *               - responderId
 *             properties:
 *               responderId:
 *                 type: string
 *                 example: 66cd9876543210
 *     responses:
 *       200:
 *         description: Responder assigned successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Responder assigned successfully
 *               data:
 *                 emergency:
 *                   id: 66ab1234567890
 *                   assignedResponder: 66cd9876543210
 *                 responder:
 *                   id: 66cd9876543210
 *                   availability: busy
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Emergency or responder not found
 *       409:
 *         description: Emergency cannot be assigned or responder is unavailable
 *       500:
 *         description: Internal server error
 */
router.patch(
  "/:id/assign",
  authenticate,
  authorize("admin"),
  validate(assignResponderSchema),
  controller.assignResponder.bind(controller)
);
/**
 * @swagger
 * /emergency/{id}:
 *   delete:
 *     summary: Delete emergency
 *     description: Removes the specified emergency from the system.
 *     tags: [Emergency]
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
 *         description: Emergency deleted successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Emergency deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Emergency not found
 *       500:
 *         description: Internal server error
 */

router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  controller.delete.bind(controller)
);
logger.info("Emergency routes loaded");

export default router;
