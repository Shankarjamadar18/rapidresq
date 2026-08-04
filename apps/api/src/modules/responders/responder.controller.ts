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
}