import { Request, Response } from "express";
import { EmergencyService } from "./emergency.service";
import { convertToCSV } from "../../utils/csv";
import { asyncHandler } from "../../middleware/asyncHandler";

const service = new EmergencyService();

export class EmergencyController {


  exportCSV = asyncHandler(async (req: Request, res: Response) => {
    const emergencies = await service.exportCSV(req.query);

    const csv = convertToCSV(emergencies);

    res.header("Content-Type", "text/csv");
    res.attachment("emergencies.csv");

    return res.send(csv);
  });


  start = asyncHandler(async (req: Request, res: Response) => {
    const emergency = await service.startEmergency(req.params.id);

    if (!emergency) {
      return res.status(404).json({
        success: false,
        message: "Emergency not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Emergency started successfully",
      data: emergency,
    });
  });

  completeEmergency = asyncHandler(async (req: Request, res: Response) => {
    const emergency = await service.completeEmergency(req.params.id);

    if (!emergency) {
      return res.status(404).json({
        success: false,
        message: "Emergency not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Emergency completed successfully",
      data: emergency,
    });
  });


  rejectEmergency = asyncHandler(async (req: Request, res: Response) => {
    const emergency = await service.rejectEmergency(req.params.id);

    if (!emergency) {
      return res.status(404).json({
        success: false,
        message: "Emergency not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Emergency rejected successfully",
      data: emergency,
    });
  });

  cancel = asyncHandler(async (req: Request, res: Response) => {
    const emergency = await service.cancelEmergency(req.params.id);

    if (!emergency) {
      return res.status(404).json({
        success: false,
        message: "Emergency not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Emergency cancelled successfully",
      data: emergency,
    });
  });

  autoAssign = asyncHandler(async (req: Request, res: Response) => {
    const result = await service.assignNearestResponder(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Nearest responder assigned successfully",
      data: result,
    });
  });

  stats = asyncHandler(async (_req: Request, res: Response) => {
    const stats = await service.getStats();

    return res.status(200).json({
      success: true,
      data: stats,
    });
  });

  getByStatus = asyncHandler(async (req: Request, res: Response) => {
    const emergencies = await service.getByStatus(req.params.status);

    return res.status(200).json({
      success: true,
      data: emergencies,
    });
  });

  nearby = asyncHandler(async (req: Request, res: Response) => {
    const lng = Number(req.query.lng);
    const lat = Number(req.query.lat);
    const radius = Number(req.query.radius);

    if (Number.isNaN(lng) || Number.isNaN(lat) || Number.isNaN(radius)) {
      return res.status(400).json({
        success: false,
        message: "Invalid coordinates",
      });
    }

    const emergencies = await service.nearby(lng, lat, radius);

    return res.status(200).json({
      success: true,
      data: emergencies,
    });
  });

  create = asyncHandler(async (req: any, res: Response) => {
    const emergency = await service.createEmergency({
      ...req.body,
      reportedBy: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Emergency created successfully",
      data: emergency,
    });
  });

  getAll = asyncHandler(async (req: Request, res: Response) => {
  const emergencies =
    await service.getAllEmergencies(req.query);

  return res.status(200).json({
    success: true,
    data: emergencies,
  });
});
  getById = asyncHandler(async (req: Request, res: Response) => {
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
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const emergency = await service.updateEmergency(req.params.id, req.body);

    if (!emergency) {
      return res.status(404).json({
        success: false,
        message: "Emergency not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Emergency updated successfully",
      data: emergency,
    });
  });

  delete = asyncHandler(async (req: Request, res: Response) => {
    const emergency = await service.deleteEmergency(req.params.id);

    if (!emergency) {
      return res.status(404).json({
        success: false,
        message: "Emergency not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Emergency deleted successfully",
    });
  });

  acceptEmergency = asyncHandler(async (req: Request, res: Response) => {
    const emergency = await service.acceptEmergency(req.params.id);

    if (!emergency) {
      return res.status(404).json({
        success: false,
        message: "Emergency not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Emergency accepted successfully",
      data: emergency,
    });
  });

  updateStatus = asyncHandler(async (req: Request, res: Response) => {
    const emergency = await service.updateStatus(req.params.id, req.body.status);

    if (!emergency) {
      return res.status(404).json({
        success: false,
        message: "Emergency not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Emergency status updated successfully",
      data: emergency,
    });
  });

  assignResponder = asyncHandler(async (req: Request, res: Response) => {
    const emergency = await service.assignResponder(req.params.id, req.body.responderId);

    if (!emergency) {
      return res.status(404).json({
        success: false,
        message: "Emergency not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Responder assigned successfully",
      data: emergency,
    });
  });



}