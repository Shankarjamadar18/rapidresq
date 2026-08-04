import { Router } from "express";
import { ResponderController } from "./responder.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate";
import { updateAvailabilitySchema } from "./responder.validation";

const router = Router();
const controller = new ResponderController();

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
  "/:id/availability",
  authenticate,
  validate(updateAvailabilitySchema),
  controller.updateAvailability.bind(controller)
);

console.log("Responder routes:");
console.log(
  router.stack.map((r: any) => ({
    method: Object.keys(r.route.methods)[0].toUpperCase(),
    path: r.route.path,
  }))
);

console.log("✅ Responder routes loaded");

export default router;