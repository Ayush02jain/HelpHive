export function toUserSummary(userDoc) {
  if (!userDoc) return null;
  if (typeof userDoc === "object" && userDoc.name) {
    return {
      id: String(userDoc._id || userDoc.id),
      name: userDoc.name,
    };
  }
  return {
    id: String(userDoc),
    name: "Community Member",
  };
}

export function toMeDTO(userDoc) {
  return {
    id: String(userDoc._id),
    name: userDoc.name,
    email: userDoc.email,
    communityId: userDoc.communityId,
    role: userDoc.role,
    bio: userDoc.bio || "",
  };
}

export function toBoardDTO(errandDoc, distanceMeters = undefined) {
  const dto = {
    id: String(errandDoc._id),
    title: errandDoc.title,
    description: errandDoc.description,
    category: errandDoc.category,
    areaLabel: errandDoc.areaLabel,
    hasLocation: Boolean(
      errandDoc.location &&
        Array.isArray(errandDoc.location.coordinates) &&
        errandDoc.location.coordinates.length === 2
    ),
    status: errandDoc.status,
    requester: toUserSummary(errandDoc.requesterId),
    helper: errandDoc.helperId ? toUserSummary(errandDoc.helperId) : null,
    createdAt: new Date(errandDoc.createdAt).toISOString(),
    updatedAt: new Date(errandDoc.updatedAt).toISOString(),
  };

  if (typeof distanceMeters === "number" && Number.isFinite(distanceMeters)) {
    dto.distanceKm = Math.round((distanceMeters / 1000) * 10) / 10;
  }

  return dto;
}

export function toReviewDTO(reviewDoc, { includeErrandId = true } = {}) {
  const dto = {
    id: String(reviewDoc._id),
    reviewer: toUserSummary(reviewDoc.reviewerId),
    reviewee: toUserSummary(reviewDoc.revieweeId),
    rating: reviewDoc.rating,
    comment: reviewDoc.comment || "",
    createdAt: new Date(reviewDoc.createdAt).toISOString(),
  };
  if (includeErrandId) {
    return { id: dto.id, errandId: String(reviewDoc.errandId), ...dto };
  }
  return dto;
}

export function toDetailDTO(errandDoc, { viewerId, review = null } = {}) {
  const base = toBoardDTO(errandDoc);
  const requesterId = String(errandDoc.requesterId?._id || errandDoc.requesterId);
  const helperId = errandDoc.helperId
    ? String(errandDoc.helperId?._id || errandDoc.helperId)
    : null;
  const isParticipant =
    viewerId && (String(viewerId) === requesterId || (helperId && String(viewerId) === helperId));
  const isActiveParticipant =
    isParticipant &&
    (errandDoc.status === "IN_PROGRESS" || errandDoc.status === "AWAITING_CONFIRMATION");

  const detail = {
    ...base,
    acceptedAt: errandDoc.acceptedAt ? new Date(errandDoc.acceptedAt).toISOString() : null,
    markedDoneAt: errandDoc.markedDoneAt ? new Date(errandDoc.markedDoneAt).toISOString() : null,
    completedAt: errandDoc.completedAt ? new Date(errandDoc.completedAt).toISOString() : null,
    cancelledAt: errandDoc.cancelledAt ? new Date(errandDoc.cancelledAt).toISOString() : null,
    review: review ? toReviewDTO(review, { includeErrandId: true }) : null,
  };

  if (isActiveParticipant) {
    detail.coordination = {
      requesterNote: errandDoc.requesterNote || "",
      helperNote: errandDoc.helperNote || "",
    };
  }

  if (
    viewerId &&
    String(viewerId) === requesterId &&
    errandDoc.status === "CANCELLED" &&
    errandDoc.moderationReason
  ) {
    detail.moderationReason = errandDoc.moderationReason;
  }

  return detail;
}
