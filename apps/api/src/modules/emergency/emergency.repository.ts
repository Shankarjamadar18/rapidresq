import { Emergency } from "./emergency.model";
import { IEmergency } from "./emergency.types";
import { User } from "../users/user.model";

export class EmergencyRepository {
  // ==========================
  // CREATE
  // ==========================

  async create(data: Partial<IEmergency>) {
    return Emergency.create(data);
  }

  // ==========================
  // READ
  // ==========================

  async findById(id: string) {
    return Emergency.findById(id);
  }

  async findAll(query: any = {}) {
    const safeQuery = query ?? {};
    const page = Number(safeQuery.page) || 1;
    const limit = Number(safeQuery.limit) || 10;
    const skip = (page - 1) * limit;

    const filter: any = {};
    if (safeQuery.priority) {
      filter.priority = Number(safeQuery.priority);
    }

    if (safeQuery.from || safeQuery.to) {
      filter.createdAt = {};

      if (safeQuery.from) {
        filter.createdAt.$gte = new Date(safeQuery.from);
      }

      if (safeQuery.to) {
        filter.createdAt.$lte = new Date(safeQuery.to);
      }
    }

    if (safeQuery.status) {
      filter.status = safeQuery.status;
    }

    if (safeQuery.category) {
      filter.category = safeQuery.category;
    }

    if (safeQuery.search) {
      filter.$or = [
        {
          title: {
            $regex: safeQuery.search,
            $options: "i",
          },
        },
        {
          description: {
            $regex: safeQuery.search,
            $options: "i",
          },
        },
      ];
    }

    const sort = safeQuery.sort || "-createdAt";

    const emergencies = await Emergency.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Emergency.countDocuments(filter);

    return {
      emergencies,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findByStatus(status: string) {
    return Emergency.find({ status }).sort({
      createdAt: -1,
    });
  }

  // ==========================
  // UPDATE
  // ==========================

  async update(id: string, data: Partial<IEmergency>) {
    return Emergency.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });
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
      {
        assignedResponder: responderId,
      },
      {
        new: true,
        runValidators: true,
      }
    );
  }

  // ==========================
  // ACCEPT
  // ==========================

  async acceptEmergency(id: string) {
    const emergency = await Emergency.findById(id);

    if (!emergency) {
      return null;
    }

    if (emergency.status === "completed") {
      throw new Error("Emergency already completed");
    }

    if (emergency.status === "cancelled") {
      throw new Error("Emergency has been cancelled");
    }

    if (emergency.status === "accepted") {
  return emergency;
}

if (emergency.status === "in_progress") {
  throw new Error("Emergency already in progress");
}

    emergency.status = "accepted";

    await emergency.save();

    return emergency;
  }

  // ==========================
// START
// ==========================

async startEmergency(id: string) {
  const emergency = await Emergency.findById(id);

  if (!emergency) {
    return null;
  }

  if (emergency.status === "completed") {
    throw new Error("Emergency already completed");
  }

  if (emergency.status === "cancelled") {
    throw new Error("Emergency has been cancelled");
  }

  if (emergency.status === "pending") {
    throw new Error("Emergency must be accepted first");
  }

  if (emergency.status === "in_progress") {
    throw new Error("Emergency already in progress");
  }

  emergency.status = "in_progress";

  await emergency.save();

  return emergency;
}

  // ==========================
  // REJECT
  // ==========================

  async rejectEmergency(id: string) {
    const emergency = await Emergency.findById(id);

    if (!emergency) {
      return null;
    }

    if (emergency.assignedResponder) {
      await User.findByIdAndUpdate(
        emergency.assignedResponder,
        {
          availability: "available",
        }
      );
    }

    emergency.status = "pending";
    emergency.assignedResponder = undefined;

    await emergency.save();

    return emergency;
  }

  async cancelEmergency(id: string) {
  const emergency = await Emergency.findById(id);

  if (!emergency) {
    return null;
  }

  if (emergency.status === "completed") {
    throw new Error(
      "Completed emergency cannot be cancelled"
    );
  }

  if (emergency.status === "cancelled") {
    throw new Error(
      "Emergency already cancelled"
    );
  }

  if (emergency.assignedResponder) {
    await User.findByIdAndUpdate(
      emergency.assignedResponder,
      {
        availability: "available",
      }
    );
  }

  emergency.status = "cancelled";

  emergency.assignedResponder = undefined;

  await emergency.save();

  return emergency;
}

  // ==========================
  // COMPLETE
  // ==========================

  async completeEmergency(id: string) {
    const emergency = await Emergency.findById(id);

    if (!emergency) {
      return null;
    }

    if (emergency.status !== "in_progress") {
      throw new Error(
        "Only emergencies in progress can be completed"
      );
    }

    if (emergency.assignedResponder) {
      await User.findByIdAndUpdate(
        emergency.assignedResponder,
        {
          availability: "available",
        }
      );
    }

    emergency.status = "completed";
    emergency.completedAt = new Date();

    await emergency.save();

    return emergency;
  }

  // ==========================
  // LOCATION
  // ==========================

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

  // ==========================
  // DELETE
  // ==========================

  async delete(id: string) {
    return Emergency.findByIdAndDelete(id);
  }

  // ==========================
  // DASHBOARD STATS
  // ==========================

  async getStats() {
    const total = await Emergency.countDocuments();

    const pending = await Emergency.countDocuments({
      status: "pending",
    });

    const accepted = await Emergency.countDocuments({
      status: "accepted",
    });

    const inProgress = await Emergency.countDocuments({
      status: "in_progress",
    });

    const completed = await Emergency.countDocuments({
      status: "completed",
    });

    const cancelled = await Emergency.countDocuments({
      status: "cancelled",
    });

    return {
      total,
      pending,
      accepted,
      inProgress,
      completed,
      cancelled,
    };
  }

  async exportCSV(query: any) {
  const filter: any = {};

  if (query.status) {
    filter.status = query.status;
  }

  if (query.category) {
    filter.category = query.category;
  }

  if (query.priority) {
    filter.priority = Number(query.priority);
  }

  if (query.from || query.to) {
    filter.createdAt = {};

    if (query.from) {
      filter.createdAt.$gte = new Date(query.from);
    }

    if (query.to) {
      filter.createdAt.$lte = new Date(query.to);
    }
  }

  return Emergency.find(filter)
    .populate("reportedBy", "fullName email")
    .populate("assignedResponder", "fullName email")
    .sort("-createdAt");
}


}