import { Errand } from "../models/Errand.js";
import { Review } from "../models/Review.js";
import { toReviewDTO } from "../utils/dto.js";
import {
  conflictError,
  forbiddenError,
  notFoundError,
} from "../utils/errors.js";

export async function createReview(user, errandId, { rating, comment }, socketPublisher) {
  const errand = await Errand.findOne({
    _id: errandId,
    communityId: user.communityId,
  });

  if (!errand) {
    throw notFoundError("Errand not found");
  }

  const isRequester = String(errand.requesterId) === String(user._id);
  const isHelper =
    errand.helperId && String(errand.helperId) === String(user._id);

  if (errand.status !== "OPEN" && !isRequester && !isHelper) {
    throw notFoundError("Errand not found");
  }

  if (!isRequester) {
    throw forbiddenError("Only the requester can review the helper");
  }

  if (errand.status !== "COMPLETED" || !errand.helperId) {
    throw conflictError(
      "ERRAND_STATE_CONFLICT",
      "You can only review a completed request"
    );
  }

  try {
    const review = await Review.create({
      errandId: errand._id,
      reviewerId: user._id,
      revieweeId: errand.helperId,
      communityId: errand.communityId,
      rating,
      comment,
    });

    await review.populate([
      { path: "reviewerId", select: "name" },
      { path: "revieweeId", select: "name" },
    ]);

    socketPublisher?.emitErrandUpdated?.(
      [String(errand.requesterId), String(errand.helperId)],
      {
        errandId: String(errand._id),
        updatedAt: new Date().toISOString(),
      }
    );
    socketPublisher?.emitProfileUpdated?.(String(errand.helperId), {
      userId: String(errand.helperId),
    });

    return toReviewDTO(review, { includeErrandId: true });
  } catch (err) {
    if (err?.code === 11000) {
      throw conflictError("REVIEW_EXISTS", "A review has already been submitted for this request");
    }
    throw err;
  }
}
