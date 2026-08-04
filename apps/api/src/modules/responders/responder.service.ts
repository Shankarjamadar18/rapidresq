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
}