import { Response } from "express";
import { TimelineService } from "./timeline.service";
import { asyncHandler } from "../../middleware/asyncHandler";
import { getRouteParam } from "../../utils/request";
import type { AuthRequest } from "../../middleware/auth.middleware";
import { EmergencyService } from "../emergency/emergency.service";

const service = new TimelineService();
const emergencyService = new EmergencyService();

export class TimelineController {
  getTimeline = asyncHandler(async (req: AuthRequest, res: Response) => {
    const emergencyId = getRouteParam(req, "emergencyId");
    await emergencyService.assertCanViewEmergency(
      emergencyId,
      req.user!._id.toString(),
      req.user!.role
    );
    const timeline = await service.getTimeline(emergencyId);

    return res.status(200).json({
      success: true,
      data: timeline,
    });
  });
}
