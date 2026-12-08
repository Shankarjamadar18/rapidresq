import { ResponderRepository } from "./responder.repository";
import { AppError } from "../../core/errors/AppError";
import type { ResponderApplicationInput } from "./responder.validation";

export class ResponderService {
  private repository = new ResponderRepository();

  async submitApplication(userId: string, data: ResponderApplicationInput) {
    const application = await this.repository.submitApplication(userId, data);
    if (!application) {
      throw new AppError("A responder application has already been submitted or this account cannot apply", 409);
    }
    return application;
  }

  async getPendingApplications() {
    return this.repository.findPendingApplications();
  }

  async approveApplication(id: string, reviewerId: string) {
    const current = await this.repository.findApplicationById(id);
    if (!current) throw new AppError("Responder application not found", 404);
    if (current.role !== "citizen" || current.responderApplicationStatus !== "pending") {
      throw new AppError("Only pending responder applications can be approved", 409);
    }
    const approved = await this.repository.approveApplication(id, reviewerId);
    if (!approved) throw new AppError("Responder application changed during review; refresh and retry", 409);
    return approved;
  }

  async rejectApplication(id: string, reviewerId: string, reason: string) {
    const current = await this.repository.findApplicationById(id);
    if (!current) throw new AppError("Responder application not found", 404);
    if (current.role !== "citizen" || current.responderApplicationStatus !== "pending") {
      throw new AppError("Only pending responder applications can be rejected", 409);
    }
    const rejected = await this.repository.rejectApplication(id, reviewerId, reason);
    if (!rejected) throw new AppError("Responder application changed during review; refresh and retry", 409);
    return rejected;
  }

  async getAllResponders() {
    return this.repository.findAllResponders();
  }

  async getResponder(id: string) {
    return this.repository.findById(id);
  }

  async updateAvailability(
    id: string,
    availability: string
  ) {
    return this.repository.updateAvailability(
      id,
      availability
    );
  }

  async updateLocation(
    id: string,
    latitude: number,
    longitude: number
  ) {
    return this.repository.updateLocation(
      id,
      latitude,
      longitude
    );
  }

  async findNearby(
    longitude: number,
    latitude: number,
    radius: number
  ) {
    return this.repository.findNearby(
      longitude,
      latitude,
      radius
    );
  }

  async nearby(lng: number, lat: number, radius: number) {
    return this.findNearby(lng, lat, radius);
  }

  // ✅ NEW
  async findNearestResponder(
    longitude: number,
    latitude: number,
    radius = 10000
  ) {
    return this.repository.findNearestResponder(
      longitude,
      latitude,
      radius
    );
  }
}
