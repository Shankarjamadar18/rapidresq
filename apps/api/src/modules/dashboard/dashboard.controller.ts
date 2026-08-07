import { Request, Response } from "express";
import { DashboardService } from "./dashboard.service";
import { asyncHandler } from "../../middleware/asyncHandler";

const service = new DashboardService();

export class DashboardController {
  getDashboard = asyncHandler(
  async (req: Request, res: Response) => {
    const dashboard =
      await service.getDashboard();

    return res.status(200).json({
      success: true,
      data: dashboard,
    });
  }
);

  getAnalytics = asyncHandler(
  async (req: Request, res: Response) => {
    const analytics =
      await service.getAnalytics();

    return res.status(200).json({
      success: true,
      data: analytics,
    });
  }
);
}
