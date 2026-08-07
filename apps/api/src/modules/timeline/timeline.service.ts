import { TimelineRepository } from "./timeline.repository";
import { TimelineEvent } from "./timeline.types";

export class TimelineService {
  private repository = new TimelineRepository();

  async createTimeline(
    emergencyId: string,
    event: TimelineEvent,
    message: string,
    createdBy?: string
  ) {
    return this.repository.create(
      emergencyId,
      event,
      message,
      createdBy
    );
  }

  async getTimeline(emergencyId: string) {
    return this.repository.findByEmergency(emergencyId);
  }

  async deleteTimeline(emergencyId: string) {
    return this.repository.deleteByEmergency(emergencyId);
  }
}