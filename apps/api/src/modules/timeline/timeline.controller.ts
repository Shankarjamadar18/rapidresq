import { Request, Response } from "express";
import { TimelineService } from "./timeline.service";
import { asyncHandler } from "../../middleware/asyncHandler";

const service = new TimelineService();

export class TimelineController {
  getTimeline = asyncHandler(async (req: Request, res: Response) => {
    const timeline = await service.getTimeline(req.params.emergencyId);

    return res.status(200).json({
      success: true,
      data: timeline,
    });
  });
}