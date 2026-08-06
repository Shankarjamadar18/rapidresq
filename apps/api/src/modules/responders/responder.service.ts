import { ResponderRepository } from "./responder.repository";

export class ResponderService {
  private repository = new ResponderRepository();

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