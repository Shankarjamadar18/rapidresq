import { Router } from "express";
import { EmergencyController } from "./emergency.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate";
import { createEmergencySchema } from "./emergency.validation";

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

export default router;