import { Request, Response } from "express";
import { ResponderService } from "./responder.service";

const service = new ResponderService();

export class ResponderController {
  async getAll(req: Request, res: Response) {
    try {
      const responders =
        await service.getAllResponders();

      return res.status(200).json({
        success: true,
        data: responders,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to fetch responders";

      return res.status(500).json({
        success: false,
        message,
      });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const responder =
        await service.getResponder(req.params.id);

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
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to fetch responder";

      return res.status(500).json({
        success: false,
        message,
      });
    }
  }

  async updateAvailability(
    req: Request,
    res: Response
  ) {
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
        message:
          "Availability updated successfully",
        data: responder,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to update availability";

      return res.status(500).json({
        success: false,
        message,
      });
    }
  }
}