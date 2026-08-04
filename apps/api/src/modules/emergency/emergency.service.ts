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
}