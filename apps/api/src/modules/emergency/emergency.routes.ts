import { Router } from "express";

const router = Router();
//console.log("✅ emergency.routes.ts loaded");

router.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Emergency module is ready",
  });
});

export default router;