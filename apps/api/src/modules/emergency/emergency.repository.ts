import { Emergency } from "./emergency.model";
import { IEmergency } from "./emergency.types";

export class EmergencyRepository {
  async create(data: Partial<IEmergency>) {
    return Emergency.create(data);
  }

  async findById(id: string) {
    return Emergency.findById(id);
  }

  async findAll() {
    return Emergency.find().sort({ createdAt: -1 });
  }

  async update(id: string, data: Partial<IEmergency>) {
    return Emergency.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });
  }

  async delete(id: string) {
    return Emergency.findByIdAndDelete(id);
  }

  async updateStatus(id: string, status: string) {
    return Emergency.findByIdAndUpdate(
      id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    );
  }

  async assignResponder(id: string, responderId: string) {
    return Emergency.findByIdAndUpdate(
      id,
      { assignedResponder: responderId },
      {
        new: true,
        runValidators: true,
      }
    );
  }

  async nearby(
    lng: number,
    lat: number,
    radius: number
  ) {
    return Emergency.find({
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [lng, lat],
          },
          $maxDistance: radius,
        },
      },
    });
  }
  


async findByStatus(status: string) {
  return Emergency.find({ status }).sort({
    createdAt: -1,
  });
}
async getStats() {
  const total = await Emergency.countDocuments();

  const pending = await Emergency.countDocuments({
    status: "pending",
  });

  const accepted = await Emergency.countDocuments({
    status: "accepted",
  });

  const resolved = await Emergency.countDocuments({
    status: "resolved",
  });

  const rejected = await Emergency.countDocuments({
    status: "rejected",
  });

  return {
    total,
    pending,
    accepted,
    resolved,
    rejected,
  };
}

}