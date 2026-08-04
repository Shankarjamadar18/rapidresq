import { User } from "../users/user.model";

export class ResponderRepository {
  async findAllResponders() {
    return User.find({
      role: "responder",
    }).select("-password");
  }

  async findById(id: string) {
    return User.findOne({
      _id: id,
      role: "responder",
    }).select("-password");
  }

  async updateAvailability(
    id: string,
    availability: string
  ) {
    return User.findOneAndUpdate(
      {
        _id: id,
        role: "responder",
      },
      {
        availability,
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");
  }
}