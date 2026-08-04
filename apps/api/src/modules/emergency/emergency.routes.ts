import { Router } from "express";
import { EmergencyController } from "./emergency.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate";
import {
  createEmergencySchema,
  updateEmergencySchema,
} from "./emergency.validation";

const router = Router();
const controller = new EmergencyController();

router.post(
  "/",
  authenticate,
  validate(createEmergencySchema),
  controller.create.bind(controller)
);

router.get(
  "/",
  authenticate,
  controller.getAll.bind(controller)
);

router.get(
  "/:id",
  authenticate,
  controller.getById.bind(controller)
);

router.patch(
  "/:id",
  authenticate,
  validate(updateEmergencySchema),
  controller.update.bind(controller)
);

router.delete(
  "/:id",
  authenticate,
  controller.delete.bind(controller)
);

export default router;