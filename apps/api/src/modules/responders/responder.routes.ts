import { Router } from "express";
import { ResponderController } from "./responder.controller";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();
const controller = new ResponderController();

router.get(
  "/",
  authenticate,
  controller.getAll.bind(controller)
);

console.log("Responder routes loaded");

export default router;