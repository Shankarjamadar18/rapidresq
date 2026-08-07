import { Timeline } from "./timeline.model";
import { TimelineEvent } from "./timeline.types";

export class TimelineRepository {
  async create(
    emergencyId: string,
    event: TimelineEvent,
    message: string,
    createdBy?: string
  ) {
    return Timeline.create({
      emergencyId,
      event,
      message,
      createdBy,
    });
  }

  async findByEmergency(emergencyId: string) {
    return Timeline.find({
      emergencyId,
    })
      .populate("createdBy", "fullName email role")
      .sort({
        createdAt: 1,
      });
  }

  async deleteByEmergency(emergencyId: string) {
    return Timeline.deleteMany({
      emergencyId,
    });
  }
}