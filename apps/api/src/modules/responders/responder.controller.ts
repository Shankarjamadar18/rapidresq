import { Request, Response } from "express";
import { ResponderService } from "./responder.service";

const service = new ResponderService();

export class ResponderController {
  async getAll(req: Request, res: Response) {
    try {
      const responders = await service.getAllResponders();

      return res.status(200).json({
        success: true,
        data: responders,
      });
    } catch {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch responders",
      });
    }
  }

  async getById(req: Request, res: Response) {
    try {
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
    } catch {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch responder",
      });
    }
  }

  async updateAvailability(req: Request, res: Response) {
    try {
      const responder =
  await service.updateAvailability(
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
    } catch {
      return res.status(500).json({
        success: false,
        message: "Failed to update availability",
      });
    }
  }

  async nearby(req: Request, res: Response) {
    try {
      const lat = Number(req.query.lat);
      const lng = Number(req.query.lng);
      const radius = Number(req.query.radius);

      const responders = await service.nearby(
        lng,
        lat,
        radius
      );

      return res.status(200).json({
        success: true,
        data: responders,
      });
    } catch {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch nearby responders",
      });
    }
  }

  async updateLocation(req: Request, res: Response) {
    try {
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
    } catch (error) {
      console.error(error);

      const message =
        error instanceof Error
          ? error.message
          : "Failed to update location";

      return res.status(500).json({
        success: false,
        message,
      });
    }
  }
}