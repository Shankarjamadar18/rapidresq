import { EmergencyRepository } from "./emergency.repository";
import { ResponderRepository } from "../responders/responder.repository";

export class EmergencyService {
  private repository = new EmergencyRepository();
  private responderRepository = new ResponderRepository();

  async createEmergency(data: any) {
    return this.repository.create(data);
  }

  async getEmergency(id: string) {
    return this.repository.findById(id);
  }

  async getAllEmergencies() {
    return this.repository.findAll();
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

  async assignResponder(id: string, responderId: string) {
    return this.repository.assignResponder(id, responderId);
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
    // 4. Mark responder busy
const updatedResponder =
  await this.responderRepository.updateAvailability(
    responder._id.toString(),
    "busy"
  );

return {
  emergency: updatedEmergency,
  responder: updatedResponder,
};
  }
}