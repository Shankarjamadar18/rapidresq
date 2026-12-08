import { Emergency } from "./emergency.model";
import { IEmergency } from "./emergency.types";
import { User } from "../users/user.model";
import mongoose from "mongoose";
import { AppError } from "../../core/errors/AppError";
import { UserRole } from "../users/user.types";

interface EmergencyVisibility {
  userId: string;
  role: UserRole;
}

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

  async findDetailsById(id: string) {
    return Emergency.findById(id)
      .populate("reportedBy", "fullName email role")
      .populate("assignedResponder", "fullName email role");
  }

  async findAll(query: Record<string, unknown> = {}, visibility?: EmergencyVisibility) {
    const safeQuery = query ?? {};
    const page = Number(safeQuery.page) || 1;
    const limit = Number(safeQuery.limit) || 10;
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};
    if (visibility?.role === UserRole.CITIZEN) {
      filter.reportedBy = visibility.userId;
    } else if (visibility?.role === UserRole.RESPONDER) {
      filter.assignedResponder = visibility.userId;
    }
    if (safeQuery.priority) {
      filter.priority = Number(safeQuery.priority);
    }

    if (safeQuery.from || safeQuery.to) {
      filter.createdAt = {};

      if (safeQuery.from) {
        (filter.createdAt as Record<string, Date>).$gte = new Date(safeQuery.from as string);
      }

      if (safeQuery.to) {
        (filter.createdAt as Record<string, Date>).$lte = new Date(safeQuery.to as string);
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
      .sort(sort as string)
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
    const emergency = await Emergency.findById(id);
    if (!emergency) return null;
    if (emergency.status !== status) {
      throw new AppError("Use the dedicated lifecycle endpoint to change emergency status", 409);
    }
    return emergency;
  }

  async assignResponderSafely(id: string, responderId: string, previousResponderId?: string) {
    const session = await mongoose.startSession();
    let result: { emergency: IEmergency; responder: NonNullable<Awaited<ReturnType<typeof User.findById>>> } | null = null;
    try {
      await session.withTransaction(async () => {
        const conflictingAssignment = await Emergency.exists({
          _id: { $ne: id },
          assignedResponder: responderId,
          status: { $in: ["pending", "accepted", "in_progress"] },
        }).session(session);
        if (conflictingAssignment) throw new AppError("Responder is already assigned to another active emergency", 409);

        const responder = await User.findOneAndUpdate(
          { _id: responderId, role: "responder", isActive: true, availability: "available" },
          { $set: { availability: "busy" } },
          { new: true, session }
        ).select("-password");
        if (!responder) throw new AppError("Responder is inactive, unavailable, or not a responder", 409);

        const filter: Record<string, unknown> = { _id: id, status: { $nin: ["completed", "cancelled", "in_progress"] } };
        filter.assignedResponder = previousResponderId ? new mongoose.Types.ObjectId(previousResponderId) : { $exists: false };
        const emergency = await Emergency.findOneAndUpdate(
          filter,
          { $set: { assignedResponder: responderId } },
          { new: true, runValidators: true, session }
        );
        if (!emergency) throw new AppError("Emergency assignment changed or is no longer allowed", 409);

        if (previousResponderId) {
          const released = await User.updateOne(
            { _id: previousResponderId, role: "responder", availability: "busy" },
            { $set: { availability: "available" } },
            { session }
          );
          if (released.modifiedCount !== 1) throw new AppError("Previous responder state changed; assignment was not completed", 409);
        }
        result = { emergency, responder };
      });
      return result;
    } catch (error) {
      if (isTransactionUnsupported(error)) {
        return this.assignResponderWithCompensation(id, responderId, previousResponderId);
      }
      throw error;
    } finally {
      await session.endSession();
    }
  }

  private async assignResponderWithCompensation(id: string, responderId: string, previousResponderId?: string) {
    const conflictingAssignment = await Emergency.exists({
      _id: { $ne: id },
      assignedResponder: responderId,
      status: { $in: ["pending", "accepted", "in_progress"] },
    });
    if (conflictingAssignment) throw new AppError("Responder is already assigned to another active emergency", 409);

    const responder = await User.findOneAndUpdate(
      { _id: responderId, role: "responder", isActive: true, availability: "available" },
      { $set: { availability: "busy" } },
      { new: true }
    ).select("-password");
    if (!responder) throw new AppError("Responder is inactive, unavailable, or not a responder", 409);

    const filter: Record<string, unknown> = { _id: id, status: { $nin: ["completed", "cancelled", "in_progress"] } };
    filter.assignedResponder = previousResponderId ? new mongoose.Types.ObjectId(previousResponderId) : { $exists: false };
    let emergency: IEmergency | null;
    try {
      emergency = await Emergency.findOneAndUpdate(filter, { $set: { assignedResponder: responderId } }, { new: true, runValidators: true });
    } catch (error) {
      await this.releaseClaimedResponderOrRequireRecovery(responderId, error);
      throw error;
    }
    if (!emergency) {
      await this.releaseClaimedResponderOrRequireRecovery(responderId);
      throw new AppError("Emergency assignment changed or is no longer allowed", 409);
    }
    if (previousResponderId) {
      let released;
      try {
        released = await User.updateOne({ _id: previousResponderId, role: "responder", availability: "busy" }, { $set: { availability: "available" } });
      } catch (error) {
        await this.restorePreviousAssignmentOrRequireRecovery(id, emergency, previousResponderId, responderId, error);
        throw error;
      }
      if (released.modifiedCount !== 1) {
        await this.restorePreviousAssignmentOrRequireRecovery(id, emergency, previousResponderId, responderId);
        throw new AppError("Previous responder state changed; assignment was rolled back", 409);
      }
    }
    return { emergency, responder };
  }

  private async releaseClaimedResponderOrRequireRecovery(responderId: string, originalError?: unknown): Promise<void> {
    try {
      const stillAssigned = await Emergency.exists({
        assignedResponder: responderId,
        status: { $in: ["pending", "accepted", "in_progress"] },
      });
      if (stillAssigned) {
        throw new AppError("Responder remains assigned to an active emergency", 500);
      }
      const result = await User.updateOne(
        { _id: responderId, role: "responder", availability: "busy" },
        { $set: { availability: "available" } }
      );
      if (result.matchedCount !== 1 || result.modifiedCount !== 1) {
        throw new AppError("Responder availability was not restored", 500);
      }
    } catch (compensationError) {
      const cause = errorMessage(originalError);
      throw new AppError(
        `Assignment failed${cause ? ` (${cause})` : ""}; responder ${responderId} may remain busy. Recovery required: verify active assignments and set availability consistently. Compensation failed: ${errorMessage(compensationError)}`,
        500
      );
    }
  }

  private async restorePreviousAssignmentOrRequireRecovery(
    emergencyId: string,
    updatedEmergency: IEmergency,
    previousResponderId: string,
    newResponderId: string,
    originalError?: unknown
  ): Promise<void> {
    try {
      const restoredEmergency = await Emergency.updateOne(
        { _id: emergencyId, status: updatedEmergency.status, assignedResponder: newResponderId },
        { $set: { assignedResponder: previousResponderId } }
      );
      if (restoredEmergency.matchedCount !== 1 || restoredEmergency.modifiedCount !== 1) {
        throw new AppError("Emergency assignment was not restored", 500);
      }
      await this.ensureResponderBusyOrRequireRecovery(previousResponderId);
      await this.releaseClaimedResponderOrRequireRecovery(newResponderId, originalError);
    } catch (compensationError) {
      throw new AppError(
        `Reassignment failed${originalError ? ` (${errorMessage(originalError)})` : ""}; emergency ${emergencyId} and responder availability may be inconsistent. Recovery required: verify the emergency assignment and both responders. Compensation failed: ${errorMessage(compensationError)}`,
        500
      );
    }
  }

  private async ensureResponderBusyOrRequireRecovery(responderId: string): Promise<void> {
    const responder = await User.findOne({ _id: responderId, role: "responder" }).select("availability");
    if (!responder) {
      throw new AppError(`Responder ${responderId} is missing; recovery required: restore the responder record or repair its emergency assignment`, 500);
    }
    if (responder.availability === "busy") return;

    const restored = await User.updateOne(
      { _id: responderId, role: "responder", availability: responder.availability },
      { $set: { availability: "busy" } }
    );
    if (restored.matchedCount !== 1 || restored.modifiedCount !== 1) {
      throw new AppError(`Responder ${responderId} could not be restored to busy; recovery required: reconcile its active assignment and availability`, 500);
    }
  }

  // ==========================
  // ACCEPT
  // ==========================

  async acceptEmergency(id: string, responderId: string) {
    const emergency = await Emergency.findById(id);

    if (!emergency) {
      return null;
    }

    if (emergency.assignedResponder?.toString() !== responderId) {
      throw new AppError("Emergency assignment changed; only the assigned responder can accept it", 409);
    }

    if (emergency.status === "completed") {
      throw new AppError("Completed emergency cannot be accepted", 409);
    }

    if (emergency.status === "cancelled") {
      throw new AppError("Cancelled emergency cannot be accepted", 409);
    }

    if (emergency.status !== "pending") {
      throw new AppError("Only pending emergencies can be accepted", 409);
    }
    const updated = await Emergency.findOneAndUpdate(
      { _id: id, status: "pending", assignedResponder: responderId },
      { $set: { status: "accepted" } },
      { new: true }
    );
    if (!updated) throw new AppError("Emergency assignment or status changed; retry the operation", 409);
    return updated;
  }

  // ==========================
// START
// ==========================

async startEmergency(id: string, responderId: string) {
  const emergency = await Emergency.findById(id);

  if (!emergency) {
    return null;
  }

  if (emergency.assignedResponder?.toString() !== responderId) {
    throw new AppError("Emergency assignment changed; only the assigned responder can start it", 409);
  }

    if (emergency.status === "completed") {
    throw new AppError("Completed emergency cannot be restarted", 409);
  }

  if (emergency.status === "cancelled") {
    throw new AppError("Cancelled emergency cannot be restarted", 409);
  }

  if (emergency.status === "pending") {
    throw new AppError("Emergency must be accepted first", 409);
  }

  if (emergency.status === "in_progress") {
    throw new AppError("Emergency is already in progress", 409);
  }
  if (!emergency.assignedResponder) throw new AppError("Emergency must have an assigned responder before it can start", 409);
  const updated = await Emergency.findOneAndUpdate(
    { _id: id, status: "accepted", assignedResponder: responderId },
    { $set: { status: "in_progress" } },
    { new: true }
  );
  if (!updated) throw new AppError("Emergency assignment or status changed; retry the operation", 409);
  return updated;
}

  // ==========================
  // REJECT
  // ==========================

  async rejectEmergency(id: string, responderId: string) {
    const emergency = await Emergency.findById(id);

    if (!emergency) {
      return null;
    }

    if (emergency.assignedResponder?.toString() !== responderId) throw new AppError("Emergency assignment changed; only the assigned responder can reject it", 409);
    if (emergency.status !== "accepted") throw new AppError("Only an accepted assigned emergency can be rejected", 409);
    return this.releaseResponderAndUpdate(id, responderId, "accepted", { status: "pending" }, true);
  }

  async cancelEmergency(id: string) {
  const emergency = await Emergency.findById(id);

  if (!emergency) {
    return null;
  }

  if (emergency.status === "completed") {
    throw new AppError("Completed emergency cannot be cancelled", 409);
  }

  if (emergency.status === "cancelled") {
    throw new AppError("Emergency already cancelled", 409);
  }

  if (emergency.status !== "pending" && emergency.status !== "accepted" && emergency.status !== "in_progress") throw new AppError("Emergency cannot be cancelled from its current status", 409);
  if (emergency.assignedResponder) return this.releaseResponderAndUpdate(id, emergency.assignedResponder.toString(), emergency.status, { status: "cancelled" }, true);
  return Emergency.findOneAndUpdate({ _id: id, status: emergency.status, assignedResponder: { $exists: false } }, { $set: { status: "cancelled" } }, { new: true });
}

  // ==========================
  // COMPLETE
  // ==========================

  async completeEmergency(id: string, responderId: string) {
    const emergency = await Emergency.findById(id);

    if (!emergency) {
      return null;
    }

    if (emergency.assignedResponder?.toString() !== responderId) {
      throw new AppError("Emergency assignment changed; only the assigned responder can complete it", 409);
    }

    if (emergency.status !== "in_progress") {
      throw new AppError("Only emergencies in progress can be completed", 409);
    }

    if (!emergency.assignedResponder) throw new AppError("In-progress emergency has no assigned responder", 409);
    return this.releaseResponderAndUpdate(id, responderId, "in_progress", { status: "completed", completedAt: new Date() });
  }

  private async releaseResponderAndUpdate(id: string, responderId: string, expectedStatus: string, values: Record<string, unknown>, clearAssignment = false) {
    const session = await mongoose.startSession();
    try {
      let result: IEmergency | null = null;
      await session.withTransaction(async () => {
        const emergency = await Emergency.findOne({ _id: id, status: expectedStatus, assignedResponder: responderId }).session(session);
        if (!emergency) throw new AppError("Emergency assignment changed; retry the operation", 409);
        const filter: Record<string, unknown> = { _id: id, status: expectedStatus, assignedResponder: responderId };
        const update: Record<string, unknown> = { $set: values };
        if (clearAssignment) update.$unset = { assignedResponder: 1 };
        const updated = await Emergency.findOneAndUpdate(filter, update, { new: true, session });
        if (!updated) throw new AppError("Emergency state changed; retry the operation", 409);
        const released = await User.updateOne({ _id: responderId, role: "responder", availability: "busy" }, { $set: { availability: "available" } }, { session });
        if (released.modifiedCount !== 1) throw new AppError("Assigned responder was not busy; lifecycle update was not completed", 409);
        result = updated;
      });
      return result;
    } catch (error) {
      if (isTransactionUnsupported(error)) return this.releaseResponderAndUpdateWithCompensation(id, responderId, expectedStatus, values, clearAssignment);
      throw error;
    } finally {
      await session.endSession();
    }
  }

  private async releaseResponderAndUpdateWithCompensation(id: string, responderId: string, expectedStatus: string, values: Record<string, unknown>, clearAssignment: boolean) {
    const emergency = await Emergency.findOne({ _id: id, status: expectedStatus, assignedResponder: responderId });
    if (!emergency) throw new AppError("Emergency assignment changed; retry the operation", 409);
    const filter: Record<string, unknown> = { _id: id, status: expectedStatus, assignedResponder: responderId };
    const update: Record<string, unknown> = { $set: values };
    if (clearAssignment) update.$unset = { assignedResponder: 1 };
    let updated: IEmergency | null;
    try {
      updated = await Emergency.findOneAndUpdate(filter, update, { new: true });
    } catch (error) {
      await this.rollbackLifecycleOrRequireRecovery(id, emergency, responderId, values, clearAssignment, error);
      throw error;
    }
    if (!updated) throw new AppError("Emergency state changed; retry the operation", 409);
    let released;
    try {
      released = await User.updateOne({ _id: responderId, role: "responder", availability: "busy" }, { $set: { availability: "available" } });
    } catch (error) {
      await this.rollbackLifecycleOrRequireRecovery(id, emergency, responderId, values, clearAssignment, error);
      throw error;
    }
    if (released.modifiedCount !== 1) {
      await this.rollbackLifecycleOrRequireRecovery(id, emergency, responderId, values, clearAssignment);
      throw new AppError("Responder availability could not be released; emergency change was rolled back", 409);
    }
    return updated;
  }

  private async rollbackLifecycleOrRequireRecovery(
    emergencyId: string,
    previousEmergency: IEmergency,
    responderId: string,
    values: Record<string, unknown>,
    clearAssignment: boolean,
    originalError?: unknown
  ): Promise<void> {
    try {
      const currentEmergency = await Emergency.findById(emergencyId);
      if (!currentEmergency) throw new AppError("Emergency record is missing", 500);
      const currentResponderId = currentEmergency.assignedResponder?.toString();
      const previousResponderId = previousEmergency.assignedResponder?.toString();

      if (currentEmergency.status === previousEmergency.status && currentResponderId === previousResponderId) {
        await this.ensureResponderBusyOrRequireRecovery(responderId);
        return;
      }
      if (currentEmergency.status !== values.status || (clearAssignment ? currentResponderId !== undefined : currentResponderId !== responderId)) {
        throw new AppError("Emergency changed again while compensation was being considered", 500);
      }

      const rollbackFilter: Record<string, unknown> = {
        _id: emergencyId,
        status: values.status,
        ...(clearAssignment ? { assignedResponder: { $exists: false } } : { assignedResponder: responderId }),
      };
      const rollback = await Emergency.updateOne(
        rollbackFilter,
        { $set: { status: previousEmergency.status, assignedResponder: responderId }, $unset: { completedAt: 1 } }
      );
      if (rollback.matchedCount !== 1 || rollback.modifiedCount !== 1) {
        throw new AppError("Emergency state was not restored", 500);
      }

      await this.ensureResponderBusyOrRequireRecovery(responderId);
    } catch (compensationError) {
      throw new AppError(
        `Lifecycle update failed${originalError ? ` (${errorMessage(originalError)})` : ""}; emergency ${emergencyId} and responder ${responderId} may be inconsistent. Recovery required: verify emergency status, assignment, and responder availability. Compensation failed: ${errorMessage(compensationError)}`,
        500
      );
    }
  }

  // ==========================
  // LOCATION
  // ==========================

  async findNearby(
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

  async exportCSV(query: Record<string, unknown>) {
  const filter: Record<string, unknown> = {};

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
      (filter.createdAt as Record<string, Date>).$gte = new Date(query.from as string);
    }

    if (query.to) {
      (filter.createdAt as Record<string, Date>).$lte = new Date(query.to as string);
    }
  }

  return Emergency.find(filter)
    .populate("reportedBy", "fullName email")
    .populate("assignedResponder", "fullName email")
    .sort("-createdAt");
}

}

function isTransactionUnsupported(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return /transaction numbers are only allowed|does not support transactions|replica set member or mongos|transactions are not supported/i.test(error.message);
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "unknown database error";
}
