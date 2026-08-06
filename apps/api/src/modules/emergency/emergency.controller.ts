import { Request, Response } from "express";
import { EmergencyService } from "./emergency.service";

const service = new EmergencyService();

export class EmergencyController {

  async autoAssign(req: Request, res: Response) {
  try {
    const result = await service.assignNearestResponder(
      req.params.id
    );

    return res.status(200).json({
      success: true,
      message: "Nearest responder assigned successfully",
      data: result,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to assign responder";

    return res.status(500).json({
      success: false,
      message,
    });
  }
}



  async stats(req: Request, res: Response) {
  try {
    const stats = await service.getStats();

    return res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to fetch statistics";

    return res.status(500).json({
      success: false,
      message,
    });
  }
}

  async getByStatus(req: Request, res: Response) {
  try {
    const emergencies = await service.getByStatus(
      req.params.status
    );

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

  async nearby(req: Request, res: Response) {
  try {
    const lng = Number(req.query.lng);
    const lat = Number(req.query.lat);
    const radius = Number(req.query.radius);

    if (
      Number.isNaN(lng) ||
      Number.isNaN(lat) ||
      Number.isNaN(radius)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid coordinates",
      });
    }

    const emergencies = await service.nearby(
      lng,
      lat,
      radius
    );

    return res.status(200).json({
      success: true,
      data: emergencies,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to fetch nearby emergencies";

    return res.status(500).json({
      success: false,
      message,
    });
  }
}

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
    try {
      const emergency = await service.updateEmergency(
        req.params.id,
        req.body
      );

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
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to update emergency";

      return res.status(500).json({
        success: false,
        message,
      });
    }
  }

  async delete(req: Request, res: Response) {
    try {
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
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to delete emergency";

      return res.status(500).json({
        success: false,
        message,
      });
    }
  }
  async updateStatus(req: Request, res: Response) {
  try {
    const emergency = await service.updateStatus(
      req.params.id,
      req.body.status
    );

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
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to update status";

    return res.status(500).json({
      success: false,
      message,
    });
  }
}

async assignResponder(req: Request, res: Response) {
  try {
    const emergency = await service.assignResponder(
      req.params.id,
      req.body.responderId
    );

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
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to assign responder";

    return res.status(500).json({
      success: false,
      message,
    });
  }
}



}