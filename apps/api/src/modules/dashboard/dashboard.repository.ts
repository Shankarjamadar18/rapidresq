import { Emergency } from "../emergency/emergency.model";
import { User } from "../users/user.model";

export class DashboardRepository {
  async getDashboard() {
    // Emergency counts
    const totalEmergencies =
      await Emergency.countDocuments();

    const pending =
      await Emergency.countDocuments({
        status: "pending",
      });

    const accepted =
      await Emergency.countDocuments({
        status: "accepted",
      });

    const inProgress =
      await Emergency.countDocuments({
        status: "in_progress",
      });

    const completed =
      await Emergency.countDocuments({
        status: "completed",
      });

    const cancelled =
      await Emergency.countDocuments({
        status: "cancelled",
      });

    // Responders
    const totalResponders =
      await User.countDocuments({
        role: "responder",
      });

    const availableResponders =
      await User.countDocuments({
        role: "responder",
        availability: "available",
      });

    const busyResponders =
      await User.countDocuments({
        role: "responder",
        availability: "busy",
      });

    // Users
    const totalUsers =
      await User.countDocuments();

    // Latest emergencies
    const recentEmergencies =
  await Emergency.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .populate(
      "reportedBy",
      "fullName email"
    )
    .lean();

    return {
      totalEmergencies,
      pending,
      accepted,
      inProgress,
      completed,
      cancelled,

      totalResponders,
      availableResponders,
      busyResponders,

      totalUsers,

      recentEmergencies,
    };
  }
  async getAnalytics() {
  const categoryStats = await Emergency.aggregate([
    {
      $group: {
        _id: "$category",
        count: {
          $sum: 1,
        },
      },
    },
    {
      $sort: {
        count: -1,
      },
    },
  ]);

  const statusStats = await Emergency.aggregate([
    {
      $group: {
        _id: "$status",
        count: {
          $sum: 1,
        },
      },
    },
    {
      $sort: {
        count: -1,
      },
    },
  ]);

  const monthlyEmergencies =
    await Emergency.aggregate([
      {
        $group: {
          _id: {
            year: {
              $year: "$createdAt",
            },
            month: {
              $month: "$createdAt",
            },
          },
          count: {
            $sum: 1,
          },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
    ]);

    const responderStats = await User.aggregate([
  {
    $match: {
      role: "responder",
    },
  },
  {
    $group: {
      _id: "$availability",
      count: {
        $sum: 1,
      },
    },
  },
]);

  return {
  categoryStats,
  statusStats,
  monthlyEmergencies,
  responderStats,
};
}
}