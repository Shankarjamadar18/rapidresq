import { ResponderRepository } from "./responder.repository";

export class ResponderService {
  private repository = new ResponderRepository();

  async getAllResponders() {
    return this.repository.findAllResponders();
  }
}