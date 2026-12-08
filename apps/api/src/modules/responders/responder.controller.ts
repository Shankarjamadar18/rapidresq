import { Request, Response } from "express";
import { ResponderService } from "./responder.service";
import { publishResponderLocationEvent } from "../../core/socket/socket";
import { asyncHandler } from "../../middleware/asyncHandler";
import { getRouteParam } from "../../utils/request";
import type { AuthRequest } from "../../middleware/auth.middleware";

const service = new ResponderService();

export class ResponderController {
  submitApplication = asyncHandler(async (req: AuthRequest, res: Response) => {
    const application = await service.submitApplication(req.user!._id.toString(), req.body);
    return res.status(201).json({
      success: true,
      message: "Responder application submitted for admin review",
      data: application,
    });
  });

  getPendingApplications = asyncHandler(async (_req: Request, res: Response) => {
    const applications = await service.getPendingApplications();
    return res.status(200).json({ success: true, data: applications });
  });

  approveApplication = asyncHandler(async (req: AuthRequest, res: Response) => {
    const responder = await service.approveApplication(
      getRouteParam(req, "id"),
      req.user!._id.toString(),
    );
    return res.status(200).json({
      success: true,
      message: "Responder application approved",
      data: responder,
    });
  });

  rejectApplication = asyncHandler(async (req: AuthRequest, res: Response) => {
    const responder = await service.rejectApplication(
      getRouteParam(req, "id"),
      req.user!._id.toString(),
      req.body.reason,
    );
    return res.status(200).json({
      success: true,
      message: "Responder application rejected",
      data: responder,
    });
  });

  getAll = asyncHandler(async (_req: Request, res: Response) => {
    const responders = await service.getAllResponders();

    return res.status(200).json({
      success: true,
      data: responders,
    });
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const responder = await service.getResponder(getRouteParam(req, "id"));

    if (!responder) {
      return res.status(404).json({
        success: false,
        message: "Responder not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: responder,
    });
  });

  updateAvailability = asyncHandler(async (req: Request, res: Response) => {
    const responder = await service.updateAvailability(
      getRouteParam(req, "id"),
      req.body.availability
    );

    if (!responder) {
      return res.status(404).json({
        success: false,
        message: "Responder not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Availability updated successfully",
      data: responder,
    });
  });

  nearby = asyncHandler(async (req: Request, res: Response) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    const radius = Number(req.query.radius);

    const responders = await service.nearby(lng, lat, radius);

    return res.status(200).json({
      success: true,
      data: responders,
    });
  });

  updateLocation = asyncHandler(async (req: Request, res: Response) => {
    const latitude = req.body.latitude ?? req.body.lat;
    const longitude = req.body.longitude ?? req.body.lng;

    if (typeof latitude !== "number" || typeof longitude !== "number") {
      return res.status(400).json({
        success: false,
        message: "Latitude and longitude are required",
      });
    }

    const responder = await service.updateLocation(
      getRouteParam(req, "id"),
      latitude,
      longitude
    );

    if (!responder) {
      return res.status(404).json({
        success: false,
        message: "Responder not found",
      });
    }

    publishResponderLocationEvent(getRouteParam(req, "id"));

    return res.status(200).json({
      success: true,
      message: "Location updated successfully",
      data: responder,
    });
  });
}
