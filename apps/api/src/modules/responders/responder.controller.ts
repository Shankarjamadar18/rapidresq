import { Request, Response } from "express";
import { ResponderService } from "./responder.service";
import { asyncHandler } from "../../middleware/asyncHandler";

const service = new ResponderService();

export class ResponderController {
  getAll = asyncHandler(async (_req: Request, res: Response) => {
    const responders = await service.getAllResponders();

    return res.status(200).json({
      success: true,
      data: responders,
    });
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const responder = await service.getResponder(req.params.id);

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
      req.params.id,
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
      req.params.id,
      latitude,
      longitude
    );

    if (!responder) {
      return res.status(404).json({
        success: false,
        message: "Responder not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Location updated successfully",
      data: responder,
    });
  });
}