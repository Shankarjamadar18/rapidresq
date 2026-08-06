import { Router } from "express";
import { EmergencyController } from "./emergency.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate";
import {
  createEmergencySchema,
  updateEmergencySchema,
  updateStatusSchema,
  assignResponderSchema,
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
  "/nearby",
  authenticate,
  controller.nearby.bind(controller)
);

router.get(
  "/status/:status",
  authenticate,
  controller.getByStatus.bind(controller)
);

router.get(
  "/stats",
  authenticate,
  controller.stats.bind(controller)
);

router.post(
  "/:id/auto-assign",
  authenticate,
  controller.autoAssign.bind(controller)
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

router.patch(
  "/:id/status",
  authenticate,
  validate(updateStatusSchema),
  controller.updateStatus.bind(controller)
);

router.patch(
  "/:id/assign",
  authenticate,
  validate(assignResponderSchema),
  controller.assignResponder.bind(controller)
);

router.delete(
  "/:id",
  authenticate,
  controller.delete.bind(controller)
);
console.log("Emergency routes loaded");
console.log(router.stack.map((r: any) => r.route?.path));
export default router;