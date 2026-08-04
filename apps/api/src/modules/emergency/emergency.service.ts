import { EmergencyRepository } from "./emergency.repository";

export class EmergencyService {
  private repository = new EmergencyRepository();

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

  async getByStatus(status: string) {
  return this.repository.findByStatus(status);
}

  async getStats() {
  return this.repository.getStats();
}

  async nearby(
    lng: number,
    lat: number,
    radius: number
  ) {
    return this.repository.nearby(lng, lat, radius);
  }
}