import { Router } from "express";
import { EmergencyController } from "./emergency.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate";
import { createEmergencySchema } from "./emergency.validation";
import {
  updateEmergencySchema,
} from "./emergency.validation";

const router = Router();
const controller = new EmergencyController();

router.post(
  "/",
  authenticate,
  validate(createEmergencySchema),
  controller.create
);

router.patch(
  "/:id",
  authenticate,
  validate(updateEmergencySchema),
  controller.update.bind(controller)
);

router.get("/", authenticate, controller.getAll);

router.get("/:id", authenticate, controller.getById);

export default router;