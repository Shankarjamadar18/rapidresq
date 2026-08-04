import { Request, Response } from "express";
import { EmergencyService } from "./emergency.service";

const service = new EmergencyService();

export class EmergencyController {
  async create(req: any, res: Response) {
    try {
      const emergency = await service.createEmergency({
        ...req.body,
        reportedBy: req.user.id,
      });

      return res.status(201).json({
        success: true,
        message: "Emergency created successfully",
        data: emergency,
      });
    } catch (error) {
      console.error(error);

      const message =
        error instanceof Error
          ? error.message
          : "Failed to create emergency";

      return res.status(500).json({
        success: false,
        message,
      });
    }
  }

  async getAll(req: Request, res: Response) {
    try {
      const emergencies = await service.getAllEmergencies();

      return res.status(200).json({
        success: true,
        data: emergencies,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to fetch emergencies";

      return res.status(500).json({
        success: false,
        message,
      });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const emergency = await service.getEmergency(req.params.id);

      if (!emergency) {
        return res.status(404).json({
          success: false,
          message: "Emergency not found",
        });
      }

      return res.status(200).json({
        success: true,
        data: emergency,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to fetch emergency";

      return res.status(500).json({
        success: false,
        message,
      });
    }
  }
  async update(req: Request, res: Response) {
  console.log("===== UPDATE METHOD =====");
  console.log(service);
  console.log(typeof service.updateEmergency);

  return res.json({
    test: true,
  });
}






}

