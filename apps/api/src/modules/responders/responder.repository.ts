import { User } from "../users/user.model";
import { Emergency } from "../emergency/emergency.model";
import { AppError } from "../../core/errors/AppError";
import { UserRole } from "../users/user.types";
import type { ResponderApplicationInput } from "./responder.validation";

export class ResponderRepository {
  async submitApplication(userId: string, data: ResponderApplicationInput) {
    return User.findOneAndUpdate(
      {
        _id: userId,
        role: UserRole.CITIZEN,
        responderApplicationStatus: { $exists: false },
      },
      {
        $set: {
          responderApplicationStatus: "pending",
          responderApplication: { ...data, submittedAt: new Date() },
        },
      },
      { new: true, runValidators: true },
    ).select("-password");
  }

  async findPendingApplications() {
    return User.find({
      role: UserRole.CITIZEN,
      responderApplicationStatus: "pending",
    })
      .select("-password")
      .sort({ "responderApplication.submittedAt": 1 })
      .lean();
  }

  async findApplicationById(id: string) {
    return User.findById(id).select("role responderApplicationStatus");
  }

  async approveApplication(id: string, reviewerId: string) {
    return User.findOneAndUpdate(
      {
        _id: id,
        role: UserRole.CITIZEN,
        responderApplicationStatus: "pending",
      },
      {
        $set: {
          role: UserRole.RESPONDER,
          responderApplicationStatus: "approved",
          availability: "offline",
          "responderApplication.reviewedAt": new Date(),
          "responderApplication.reviewedBy": reviewerId,
        },
      },
      { new: true, runValidators: true },
    ).select("-password");
  }

  async rejectApplication(id: string, reviewerId: string, reason: string) {
    return User.findOneAndUpdate(
      {
        _id: id,
        role: UserRole.CITIZEN,
        responderApplicationStatus: "pending",
      },
      {
        $set: {
          responderApplicationStatus: "rejected",
          "responderApplication.reviewedAt": new Date(),
          "responderApplication.reviewedBy": reviewerId,
          "responderApplication.rejectionReason": reason,
        },
      },
      { new: true, runValidators: true },
    ).select("-password");
  }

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
    const responder = await User.findOne({ _id: id, role: "responder", isActive: true }).select("availability");
    if (!responder) return null;

    const activeAssignment = await Emergency.exists({
      assignedResponder: id,
      status: { $in: ["pending", "accepted", "in_progress"] },
    });
    if ((activeAssignment && availability !== "busy") || (responder.availability === "busy" && availability !== "busy")) {
      throw new AppError("A busy responder can only be released by the emergency lifecycle", 409);
    }
    const updated = await User.findOneAndUpdate(
      {
        _id: id,
        role: "responder",
        isActive: true,
        availability: responder.availability,
      },
      { $set: { availability } },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");
    if (!updated) {
      throw new AppError("Responder availability changed concurrently; retry the update", 409);
    }
    return updated;
  }

  async updateAvailabilityConditionally(id: string, expected: string, next: string) {
    return User.findOneAndUpdate(
      { _id: id, role: "responder", isActive: true, availability: expected },
      { $set: { availability: next } },
      { new: true, runValidators: true }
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
      isActive: true,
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
