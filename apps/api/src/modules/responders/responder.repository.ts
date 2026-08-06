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

  async updateLocation(
    id: string,
    latitude: number,
    longitude: number
  ) {
    return User.findOneAndUpdate(
      {
        _id: id,
        role: "responder",
      },
      {
        location: {
          type: "Point",
          coordinates: [longitude, latitude],
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");
  }

  async findNearby(
    lng: number,
    lat: number,
    radius: number
  ) {
    return User.find({
      role: "responder",
      availability: "available",
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [lng, lat],
          },
          $maxDistance: radius,
        },
      },
    }).select("-password");
  }

  // ✅ NEW
  async findNearestResponder(
    lng: number,
    lat: number,
    radius: number = 10000
  ) {
    return User.findOne({
      role: "responder",
      availability: "available",
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [lng, lat],
          },
          $maxDistance: radius,
        },
      },
    }).select("-password");
  }
}