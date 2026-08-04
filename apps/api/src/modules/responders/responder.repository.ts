import { User } from "../users/user.model";

export class ResponderRepository {
  async findAllResponders() {
    return User.find({ role: "responder" }).select("-password");
  }
}