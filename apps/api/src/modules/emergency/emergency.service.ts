import { EmergencyRepository } from "./emergency.repository";
import { IEmergency } from "./emergency.types";
import { ResponderRepository } from "../responders/responder.repository";
import { TimelineService } from "../timeline/timeline.service";
import { TimelineEvent } from "../timeline/timeline.types";
import { NotificationService } from "../notifications/notification.service";
import { NotificationType } from "../notifications/notification.types";
import { AppError } from "../../core/errors/AppError";
import { UserRole } from "../users/user.types";
import {
  emergencyRealtimeEvents,
  publishEmergencyEvent,
  type EmergencyRealtimeEventName,
} from "../../core/socket/socket";

export class EmergencyService {
  private repository = new EmergencyRepository();
  private responderRepository = new ResponderRepository();
  private timelineService = new TimelineService();
  private notificationService =new NotificationService();

  private publishRealtimeEvent(
    eventName: EmergencyRealtimeEventName,
    emergency: IEmergency,
    additionalUserIds: string[] = [],
  ) {
    publishEmergencyEvent(eventName, {
      emergencyId: emergency._id.toString(),
      status: emergency.status,
      category: emergency.category,
      priority: emergency.priority,
      occurredAt: emergency.updatedAt.toISOString(),
    }, [
      emergency.reportedBy.toString(),
      ...(emergency.assignedResponder ? [emergency.assignedResponder.toString()] : []),
      ...additionalUserIds,
    ]);
  }

  async createEmergency(data: Partial<IEmergency>) {
  const emergency = await this.repository.create(data);

  await this.timelineService.createTimeline(
    emergency._id.toString(),
    TimelineEvent.CREATED,
    "Emergency created",
    emergency.reportedBy.toString()
  );

  this.publishRealtimeEvent(emergencyRealtimeEvents.created, emergency);

  return emergency;
}

  async getEmergency(id: string) {
    return this.repository.findById(id);
  }

  async getEmergencyForUser(id: string, actorId: string, actorRole: UserRole) {
    await this.assertCanViewEmergency(id, actorId, actorRole);
    return this.repository.findDetailsById(id);
  }

  async assertCanViewEmergency(id: string, actorId: string, actorRole: UserRole) {
    const emergency = await this.repository.findById(id);
    if (!emergency) {
      throw new AppError("Emergency not found", 404);
    }

    const isReporter = emergency.reportedBy.toString() === actorId;
    const isAssignedResponder = emergency.assignedResponder?.toString() === actorId;
    const canView = actorRole === UserRole.ADMIN ||
      (actorRole === UserRole.CITIZEN && isReporter) ||
      (actorRole === UserRole.RESPONDER && isAssignedResponder);

    if (!canView) {
      throw new AppError("You are not authorized to view this emergency", 403);
    }
  }

  async getAllEmergencies(query: Record<string, unknown>, actorId: string, actorRole: UserRole) {
    return this.repository.findAll(query, { userId: actorId, role: actorRole });
}

  async updateEmergency(id: string, data: Record<string, unknown>) {
    return this.repository.update(id, data);
  }

  async deleteEmergency(id: string) {
    return this.repository.delete(id);
  }

  async updateStatus(id: string, status: string) {
    const emergency = await this.repository.findById(id);
    if (!emergency) return null;
    if (emergency.status !== status) {
      throw new AppError("Use the dedicated lifecycle endpoint to change emergency status", 409);
    }
    return emergency;
  }

  async getByStatus(status: string) {
    return this.repository.findByStatus(status);
  }

  async acceptEmergency(id: string, actorId: string) {
  await this.assertAssignedResponder(id, actorId);
  const emergency =
    await this.repository.acceptEmergency(id, actorId);

  if (!emergency) {
    return null;
  }

  try {
    await this.timelineService.createTimeline(emergency._id.toString(), TimelineEvent.ACCEPTED, "Emergency accepted", emergency.assignedResponder?.toString());
    if (emergency.assignedResponder) await this.notificationService.createNotification(emergency.assignedResponder.toString(), "Emergency Accepted", "You accepted the assigned emergency.", NotificationType.ACCEPTED);
  } catch {
    throw new AppError("Emergency was accepted, but its timeline or notification record could not be created", 500);
  }

  this.publishRealtimeEvent(emergencyRealtimeEvents.accepted, emergency);

  return emergency;
}
  async assignResponder(id: string, responderId: string, requireUnassigned = false) {
    const emergency = await this.repository.findById(id);

    if (!emergency) {
      throw new AppError("Emergency not found", 404);
    }

    if (emergency.status === "completed" || emergency.status === "cancelled") {
      throw new AppError(
        "Completed or cancelled emergencies cannot be assigned",
        409
      );
    }

    if (requireUnassigned && emergency.assignedResponder) {
      throw new AppError("Emergency already has an assigned responder", 409);
    }

    const responder = await this.responderRepository.findById(responderId);

    if (!responder) {
      throw new AppError("Responder not found", 404);
    }

    const isCurrentResponder =
      emergency.assignedResponder?.toString() === responder._id.toString();

    if (!responder.isActive) {
      throw new AppError("Responder is inactive", 409);
    }

    if (!isCurrentResponder && responder.availability !== "available") {
      throw new AppError("Responder is not available", 409);
    }

    if (isCurrentResponder) {
      return {
        emergency,
        responder,
      };
    }

    if (emergency.status === "in_progress") {
      throw new AppError("Responder cannot be reassigned after the emergency has started", 409);
    }

    const previousResponderId = emergency.assignedResponder?.toString();
    const assignment = await this.repository.assignResponderSafely(
      id,
      responder._id.toString(),
      previousResponderId
    );

    const updatedEmergency = assignment?.emergency;

    if (!updatedEmergency) {
      throw new AppError("Emergency not found", 404);
    }

    const updatedResponder = assignment.responder;

    if (!updatedResponder) {
      throw new AppError("Responder not found", 404);
    }

    try {
      await this.timelineService.createTimeline(id, TimelineEvent.ASSIGNED, `Responder ${updatedResponder.fullName} assigned`);
      await this.notificationService.createNotification(updatedResponder._id.toString(), "Emergency Assigned", `You have been assigned to emergency: ${emergency.title}`, NotificationType.ASSIGNMENT);
    } catch {
      throw new AppError("Assignment was saved, but its timeline or notification record could not be created", 500);
    }

    this.publishRealtimeEvent(emergencyRealtimeEvents.assigned, updatedEmergency);

    return {
      emergency: updatedEmergency,
      responder: updatedResponder,
    };
  }

  async rejectEmergency(id: string, actorId: string) {
  const previous = await this.repository.findById(id);
  if (!previous) return null;
  this.assertAssignmentOwner(previous.assignedResponder?.toString(), actorId);
  const emergency = await this.repository.rejectEmergency(id, actorId);

  if (!emergency) {
    return null;
  }

  try {
    await this.timelineService.createTimeline(emergency._id.toString(), TimelineEvent.REJECTED, "Emergency rejected", previous?.assignedResponder?.toString());
    if (emergency.reportedBy) await this.notificationService.createNotification(emergency.reportedBy.toString(), "Emergency Rejected", "Responder rejected the emergency.", NotificationType.REJECTED);
  } catch {
    throw new AppError("Emergency was rejected, but its timeline or notification record could not be created", 500);
  }

  this.publishRealtimeEvent(
    emergencyRealtimeEvents.rejected,
    emergency,
    [previous.assignedResponder?.toString() ?? actorId],
  );

  return emergency;
}

 async cancelEmergency(id: string, actorId: string, actorRole: UserRole) {
  const current = await this.repository.findById(id);
  if (!current) return null;
  if (actorRole !== UserRole.ADMIN && (actorRole !== UserRole.CITIZEN || current.reportedBy.toString() !== actorId)) {
    throw new AppError("Only the reporting citizen or an admin can cancel this emergency", 403);
  }
  const emergency =
    await this.repository.cancelEmergency(id);

  if (!emergency) {
    return null;
  }

  try {
  await this.timelineService.createTimeline(
    emergency._id.toString(),
    TimelineEvent.CANCELLED,
    "Emergency cancelled"
  );
  if (emergency.reportedBy) {
  await this.notificationService.createNotification(
    emergency.reportedBy.toString(),
    "Emergency Cancelled",
    "Your emergency has been cancelled.",
    NotificationType.CANCELLED
  );
}
  } catch {
    throw new AppError("Emergency was cancelled, but its timeline or notification record could not be created", 500);
  }

  this.publishRealtimeEvent(
    emergencyRealtimeEvents.cancelled,
    emergency,
    [current.assignedResponder?.toString() ?? ""],
  );

  return emergency;
}

  async completeEmergency(id: string, actorId: string) {
  await this.assertAssignedResponder(id, actorId);
  const emergency =
    await this.repository.completeEmergency(id, actorId);

  if (!emergency) {
    return null;
  }

  try {
  await this.timelineService.createTimeline(
    emergency._id.toString(),
    TimelineEvent.COMPLETED,
    "Emergency completed",
    emergency.assignedResponder?.toString()
  );
  if (emergency.assignedResponder) {
  await this.notificationService.createNotification(
    emergency.assignedResponder.toString(),
    "Emergency Completed",
    "Emergency has been completed.",
    NotificationType.COMPLETED
  );
}
  } catch {
    throw new AppError("Emergency was completed, but its timeline or notification record could not be created", 500);
  }

  this.publishRealtimeEvent(emergencyRealtimeEvents.completed, emergency);

  return emergency;
}
  async startEmergency(id: string, actorId: string) {
  await this.assertAssignedResponder(id, actorId);
  const emergency =
    await this.repository.startEmergency(id, actorId);

  if (!emergency) {
    return null;
  }

  try {
  await this.timelineService.createTimeline(
    emergency._id.toString(),
    TimelineEvent.STARTED,
    "Emergency started",
    emergency.assignedResponder?.toString()
  );
  if (emergency.assignedResponder) {
  await this.notificationService.createNotification(
    emergency.assignedResponder.toString(),
    "Emergency Started",
    "Emergency response has started.",
    NotificationType.STARTED
  );
}
  } catch {
    throw new AppError("Emergency was started, but its timeline or notification record could not be created", 500);
  }

  this.publishRealtimeEvent(emergencyRealtimeEvents.started, emergency);

  return emergency;
}

  async nearby(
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

  async exportCSV(query: Record<string, unknown>) {
  return this.repository.exportCSV(query);
}

  // ===============================
  // RR-302.06
  // ===============================
  async assignNearestResponder(emergencyId: string) {
    // 1. Find emergency
    const emergency = await this.repository.findById(emergencyId);

    if (!emergency) {
      throw new AppError("Emergency not found", 404);
    }

    if (emergency.status === "completed" || emergency.status === "cancelled" || emergency.status === "in_progress") {
      throw new AppError("Emergency is not eligible for automatic assignment", 409);
    }

    if (emergency.assignedResponder) {
      throw new AppError("Emergency already has an assigned responder", 409);
    }

    const [lng, lat] = emergency.location.coordinates;

    // 2. Find nearest available responder
    const responder =
      await this.responderRepository.findNearestResponder(
        lng,
        lat
      );

    if (!responder) {
      throw new AppError("No available responder found", 409);
    }

    return this.assignResponder(emergencyId, responder._id.toString(), true);
  }

  private async assertAssignedResponder(id: string, actorId: string) {
    const emergency = await this.repository.findById(id);
    if (!emergency) return null;
    this.assertAssignmentOwner(emergency.assignedResponder?.toString(), actorId);
    return emergency;
  }

  private assertAssignmentOwner(assignedResponderId: string | undefined, actorId: string) {
    if (!assignedResponderId || assignedResponderId !== actorId) {
      throw new AppError("Only the assigned responder can perform this operation", 403);
    }
  }
}
