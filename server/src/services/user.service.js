import { User } from "../models/User.js";
import { Errand } from "../models/Errand.js";
import { Review } from "../models/Review.js";
import { toMeDTO, toReviewDTO } from "../utils/dto.js";
import { notFoundError } from "../utils/errors.js";

export async function getUserProfile(viewer, targetUserId) {
  const target = await User.findOne({
    _id: targetUserId,
    communityId: viewer.communityId,
  });

  if (!target) {
    throw notFoundError("User not found");
  }

  const [completedHelpCount, ratingStats, recentReviews] = await Promise.all([
    Errand.countDocuments({
      helperId: target._id,
      communityId: viewer.communityId,
      status: "COMPLETED",
    }),
    Review.aggregate([
      {
        $match: {
          revieweeId: target._id,
          communityId: viewer.communityId,
        },
      },
      {
        $group: {
          _id: null,
          avg: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]),
    Review.find({
      revieweeId: target._id,
      communityId: viewer.communityId,
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate("reviewerId", "name")
      .populate("revieweeId", "name"),
  ]);

  const stats = ratingStats[0];
  const reviewCount = stats ? stats.count : 0;
  const averageRating =
    stats && stats.count > 0 ? Math.round(stats.avg * 10) / 10 : null;

  return {
    id: String(target._id),
    name: target.name,
    bio: target.bio || "",
    communityId: target.communityId,
    averageRating,
    reviewCount,
    completedHelpCount,
    recentReviews: recentReviews.map((r) =>
      toReviewDTO(r, { includeErrandId: false })
    ),
  };
}

export async function updateMyProfile(user, { name, bio }) {
  const updates = {};
  if (name !== undefined) updates.name = name;
  if (bio !== undefined) updates.bio = bio;

  const updated = await User.findByIdAndUpdate(
    user._id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  return toMeDTO(updated);
}
