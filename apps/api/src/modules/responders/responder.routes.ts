import { Router } from "express";
import { ResponderController } from "./responder.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate";
import {
  updateAvailabilitySchema,
  updateLocationSchema,
} from "./responder.validation";

const router = Router();
const controller = new ResponderController();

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
  "/:id",
  authenticate,
  controller.getById.bind(controller)
);

router.patch(
  "/:id/availability",
  authenticate,
  validate(updateAvailabilitySchema),
  controller.updateAvailability.bind(controller)
);

router.patch(
  "/:id/location",
  authenticate,
  validate(updateLocationSchema),
  controller.updateLocation.bind(controller)
);

console.log("✅ Responder routes loaded");

console.log(
  router.stack.map((r: any) => ({
    method: Object.keys(r.route.methods)[0].toUpperCase(),
    path: r.route.path,
  }))
);

export default router;