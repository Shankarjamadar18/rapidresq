import { Router } from "express";
import { AuthController } from "./auth.controller";
import { validate } from "../../middleware/validate";
import { loginSchema, registerSchema } from "./auth.validation";

const router = Router();
const controller = new AuthController();

router.post(
  "/register",
  validate(registerSchema),
  controller.register.bind(controller)
);

router.post(
  "/login",
  validate(loginSchema),
  controller.login.bind(controller)
);

export default router;