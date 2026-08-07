import { EmergencyRepository } from "./emergency.repository";
import { ResponderRepository } from "../responders/responder.repository";
import { TimelineService } from "../timeline/timeline.service";
import { TimelineEvent } from "../timeline/timeline.types";
import { NotificationService } from "../notifications/notification.service";
import { NotificationType } from "../notifications/notification.types";
import { logger } from "../../core/logger/logger";

export class EmergencyService {
  private repository = new EmergencyRepository();
  private responderRepository = new ResponderRepository();
  private timelineService = new TimelineService();
  private notificationService =new NotificationService();

  async createEmergency(data: any) {
  const emergency = await this.repository.create(data);

  await this.timelineService.createTimeline(
    emergency._id.toString(),
    TimelineEvent.CREATED,
    "Emergency created",
    emergency.reportedBy.toString()
  );

  return emergency;
}

  async getEmergency(id: string) {
    return this.repository.findById(id);
  }

  async getAllEmergencies(query: any) {
    return this.repository.findAll(query);
}

  async updateEmergency(id: string, data: any) {
    return this.repository.update(id, data);
  }

  async deleteEmergency(id: string) {
    return this.repository.delete(id);
  }

  async updateStatus(id: string, status: string) {
    return this.repository.updateStatus(id, status);
  }

  async acceptEmergency(id: string) {
  const emergency =
    await this.repository.acceptEmergency(id);

  if (emergency) {
    await this.timelineService.createTimeline(
      emergency._id.toString(),
      TimelineEvent.ACCEPTED,
      "Emergency accepted",
      emergency.assignedResponder?.toString()
    );
  }

  if (emergency.assignedResponder) {
  await this.notificationService.createNotification(
    emergency.assignedResponder.toString(),
    "Emergency Accepted",
    "You accepted the assigned emergency.",
    NotificationType.ACCEPTED
  );
}

  return emergency;
}
  async assignResponder(id: string, responderId: string) {
    return this.repository.assignResponder(id, responderId);
  }

  async rejectEmergency(id: string) {
  const emergency =
    await this.repository.rejectEmergency(id);

  if (!emergency) {
    return null;
  }

  if (emergency.reportedBy) {
    await this.notificationService.createNotification(
      emergency.reportedBy.toString(),
      "Emergency Rejected",
      "Responder rejected the emergency.",
      NotificationType.REJECTED
    );
  }

  return emergency;
}

 async cancelEmergency(id: string) {
  const emergency =
    await this.repository.cancelEmergency(id);

  if (emergency) {
    await this.timelineService.createTimeline(
      emergency._id.toString(),
      TimelineEvent.CANCELLED,
      "Emergency cancelled"
    );
  }
  if (emergency.reportedBy) {
  await this.notificationService.createNotification(
    emergency.reportedBy.toString(),
    "Emergency Cancelled",
    "Your emergency has been cancelled.",
    NotificationType.CANCELLED
  );
}

  return emergency;
}

  async completeEmergency(id: string) {
  const emergency =
    await this.repository.completeEmergency(id);

  if (emergency) {
    await this.timelineService.createTimeline(
      emergency._id.toString(),
      TimelineEvent.COMPLETED,
      "Emergency completed",
      emergency.assignedResponder?.toString()
    );
  }
  if (emergency.assignedResponder) {
  await this.notificationService.createNotification(
    emergency.assignedResponder.toString(),
    "Emergency Completed",
    "Emergency has been completed.",
    NotificationType.COMPLETED
  );
}

  return emergency;
}
  async startEmergency(id: string) {
  const emergency =
    await this.repository.startEmergency(id);

  if (emergency) {
    await this.timelineService.createTimeline(
      emergency._id.toString(),
      TimelineEvent.STARTED,
      "Emergency started",
      emergency.assignedResponder?.toString()
    );
  }
  if (emergency.assignedResponder) {
  await this.notificationService.createNotification(
    emergency.assignedResponder.toString(),
    "Emergency Started",
    "Emergency response has started.",
    NotificationType.STARTED
  );
}

  return emergency;
}

  async findNearby(
    lng: number,
    lat: number,
    radius: number
  ) {
    return this.repository.findNearby(
      lng,
      lat,
      radius
    );
  }

  async getStats() {
    return this.repository.getStats();
  }

  async findAllForExport(query: any) {
  const filter: any = {};

  if (query.status) {
    filter.status = query.status;
  }

  if (query.category) {
    filter.category = query.category;
  }

  if (query.priority) {
    filter.priority = Number(query.priority);
  }

  if (query.search) {
    filter.$or = [
      {
        title: {
          $regex: query.search,
          $options: "i",
        },
      },
      {
        description: {
          $regex: query.search,
          $options: "i",
        },
      },
    ];
  }

  if (query.from || query.to) {
    filter.createdAt = {};

    if (query.from) {
      filter.createdAt.$gte = new Date(query.from);
    }

    if (query.to) {
      filter.createdAt.$lte = new Date(query.to);
    }
  }

  return Emergency.find(filter)
    .sort("-createdAt")
    .lean();
}
  async exportCSV(query: any) {
  return this.repository.exportCSV(query);
}

  // ===============================
  // RR-302.06
  // ===============================
  async assignNearestResponder(emergencyId: string) {
    // 1. Find emergency
    const emergency = await this.repository.findById(emergencyId);

    if (!emergency) {
      throw new Error("Emergency not found");
    }

    const [lng, lat] = emergency.location.coordinates;

    // 2. Find nearest available responder
    const responder =
      await this.responderRepository.findNearestResponder(
        lng,
        lat
      );

    if (!responder) {
      throw new Error("No available responder found");
    }

    // 3. Assign responder to emergency
    const updatedEmergency =
      await this.repository.assignResponder(
        emergencyId,
        responder._id.toString()
      );

    // 4. Mark responder busy
    const updatedResponder =
      await this.responderRepository.updateAvailability(
        responder._id.toString(),
        "busy"
      );

    await this.timelineService.createTimeline(
      emergencyId,
      TimelineEvent.ASSIGNED,
      `Responder ${updatedResponder?.fullName} assigned`
    );

    try {
      await this.notificationService.createNotification(
        responder._id.toString(),
        "Emergency Assigned",
        `You have been assigned to emergency: ${emergency.title}`,
        NotificationType.ASSIGNMENT
      );
    } catch (err) {
      logger.error(err);
    }

    return {
      emergency: updatedEmergency,
      responder: updatedResponder,
    };
  }
}
