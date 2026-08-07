import { Router } from "express";
import { AuthController } from "./auth.controller";
import { validate } from "../../middleware/validate";
import { loginSchema, registerSchema } from "./auth.validation";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();
const controller = new AuthController();

/**
 * @swagger
 * tags:
 *   name: Authentication
 *   description: User Authentication APIs
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     description: Creates a new user account and returns the registered user details.
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fullName
 *               - email
 *               - password
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: Shankar Jamadar
 *               email:
 *                 type: string
 *                 example: shankar@example.com
 *               password:
 *                 type: string
 *                 example: Password@123
 *               phone:
 *                 type: string
 *                 example: "9876543210"
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: User registered successfully
 *               data:
 *                 id: 66ab1234567890
 *                 fullName: Shankar Jamadar
 *                 email: shankar@example.com
 *       400:
 *         description: Validation failed
 *       409:
 *         description: Email already exists
 */
router.post(
  "/register",
  validate(registerSchema),
  controller.register.bind(controller)
);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: shankar@example.com
 *               password:
 *                 type: string
 *                 example: Password@123
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               token: eyJhbGc...
 *               data:
 *                 id: 66ab123
 *                 fullName: Shankar Jamadar
 *                 role: admin
 *       401:
 *         description: Invalid email or password
 */
router.post(
  "/login",
  validate(loginSchema),
  controller.login.bind(controller)
);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Get current logged in user
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current logged in user
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               data:
 *                 id: 66ab123
 *                 fullName: Shankar Jamadar
 *                 email: shankar@example.com
 *                 role: admin
 *       401:
 *         description: Unauthorized
 */
router.get(
  "/me",
  authenticate,
  controller.me.bind(controller)
);

export default router;