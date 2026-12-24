import { Errand } from "../models/Errand.js";
import { Review } from "../models/Review.js";
import { User } from "../models/User.js";
import { toBoardDTO, toDetailDTO } from "../utils/dto.js";
import { roundCoord, toGeoPoint } from "../utils/location.js";
import {
  conflictError,
  forbiddenError,
  notFoundError,
} from "../utils/errors.js";

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildScopedOpenFilters(communityId, { category, q }) {
  const filter = {
    communityId,
    status: "OPEN",
  };
  if (category) {
    filter.category = category;
  }
  if (q && q.length > 0) {
    const regex = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ title: regex }, { description: regex }];
  }
  return filter;
}

function isParticipant(errand, userId) {
  const uid = String(userId);
  const reqId = String(errand.requesterId?._id || errand.requesterId);
  const helpId = errand.helperId
    ? String(errand.helperId?._id || errand.helperId)
    : null;
  return uid === reqId || (helpId !== null && uid === helpId);
}

function emitBoardInvalidate(socketPublisher, communityId) {
  socketPublisher?.emitBoardInvalidate?.(communityId);
}

function emitErrandUpdated(socketPublisher, errand, extraUserIds = []) {
  const ids = [
    String(errand.requesterId?._id || errand.requesterId),
    errand.helperId ? String(errand.helperId?._id || errand.helperId) : null,
    ...extraUserIds.map((id) => (id ? String(id) : null)),
  ].filter(Boolean);
  const uniqueIds = [...new Set(ids)];
  socketPublisher?.emitErrandUpdated?.(uniqueIds, {
    errandId: String(errand._id),
    updatedAt: new Date(errand.updatedAt).toISOString(),
  });
}

export async function listBoardErrands(user, { category, q, page, limit }) {
  const filter = buildScopedOpenFilters(user.communityId, { category, q });
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Errand.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate("requesterId", "name")
      .populate("helperId", "name")
      .lean(),
    Errand.countDocuments(filter),
  ]);

  return {
    items: items.map((doc) => toBoardDTO(doc)),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function searchNearbyErrands(
  user,
  { category, q, page, limit, location, radiusKm }
) {
  const lng = roundCoord(location.lng);
  const lat = roundCoord(location.lat);
  const scopedOpenFilters = buildScopedOpenFilters(user.communityId, {
    category,
    q,
  });

  const pipeline = [
    {
      $geoNear: {
        near: { type: "Point", coordinates: [lng, lat] },
        key: "location",
        distanceField: "distanceMeters",
        spherical: true,
        maxDistance: radiusKm * 1000,
        query: scopedOpenFilters,
      },
    },
    { $sort: { distanceMeters: 1, _id: 1 } },
    {
      $facet: {
        items: [{ $skip: (page - 1) * limit }, { $limit: limit }],
        total: [{ $count: "count" }],
      },
    },
  ];

  const [result] = await Errand.aggregate(pipeline);
  const rawItems = result?.items || [];
  const total = result?.total?.[0]?.count || 0;

  await User.populate(rawItems, [
    { path: "requesterId", select: "name" },
    { path: "helperId", select: "name" },
  ]);

  return {
    items: rawItems.map((doc) => toBoardDTO(doc, doc.distanceMeters)),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function listMyErrands(user, { view, page, limit }) {
  const filter = {
    communityId: user.communityId,
    ...(view === "posted"
      ? { requesterId: user._id }
      : { helperId: user._id }),
  };
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Errand.find(filter)
      .sort({ updatedAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate("requesterId", "name")
      .populate("helperId", "name")
      .lean(),
    Errand.countDocuments(filter),
  ]);

  return {
    items: items.map((doc) => toBoardDTO(doc)),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function createErrand(user, input, socketPublisher) {
  const payload = {
    requesterId: user._id,
    helperId: null,
    communityId: user.communityId,
    title: input.title,
    description: input.description,
    category: input.category,
    areaLabel: input.areaLabel,
    status: "OPEN",
  };
  if (input.location) {
    payload.location = toGeoPoint(input.location);
  }

  const created = await Errand.create(payload);
  await created.populate([
    { path: "requesterId", select: "name" },
    { path: "helperId", select: "name" },
  ]);

  emitBoardInvalidate(socketPublisher, user.communityId);
  emitErrandUpdated(socketPublisher, created);

  return toDetailDTO(created, { viewerId: user._id });
}

export async function getErrandDetail(user, errandId) {
  const errand = await Errand.findOne({
    _id: errandId,
    communityId: user.communityId,
  })
    .populate("requesterId", "name")
    .populate("helperId", "name");

  if (!errand) {
    throw notFoundError("Errand not found");
  }

  if (errand.status !== "OPEN" && !isParticipant(errand, user._id)) {
    throw notFoundError("Errand not found");
  }

  let review = null;
  if (errand.status === "COMPLETED") {
    review = await Review.findOne({ errandId: errand._id })
      .populate("reviewerId", "name")
      .populate("revieweeId", "name");
  }

  return toDetailDTO(errand, { viewerId: user._id, review });
}

export async function editErrand(user, errandId, input, socketPublisher) {
  const setFields = {};
  const unsetFields = {};

  if (input.title !== undefined) setFields.title = input.title;
  if (input.description !== undefined) setFields.description = input.description;
  if (input.category !== undefined) setFields.category = input.category;
  if (input.areaLabel !== undefined) setFields.areaLabel = input.areaLabel;

  if (input.location === null) {
    unsetFields.location = 1;
  } else if (input.location !== undefined) {
    setFields.location = toGeoPoint(input.location);
  }

  const updateDoc = {};
  if (Object.keys(setFields).length > 0) updateDoc.$set = setFields;
  if (Object.keys(unsetFields).length > 0) updateDoc.$unset = unsetFields;

  const updated = await Errand.findOneAndUpdate(
    {
      _id: errandId,
      communityId: user.communityId,
      requesterId: user._id,
      status: "OPEN",
    },
    updateDoc,
    { new: true, runValidators: true }
  )
    .populate("requesterId", "name")
    .populate("helperId", "name");

  if (!updated) {
    const existing = await Errand.findOne({
      _id: errandId,
      communityId: user.communityId,
    });
    if (!existing) throw notFoundError("Errand not found");
    if (existing.status !== "OPEN" && !isParticipant(existing, user._id)) {
      throw notFoundError("Errand not found");
    }
    if (String(existing.requesterId) !== String(user._id)) {
      throw forbiddenError("Only the requester can edit this request");
    }
    throw conflictError("ERRAND_STATE_CONFLICT", "Only open requests can be edited");
  }

  emitBoardInvalidate(socketPublisher, user.communityId);
  emitErrandUpdated(socketPublisher, updated);

  return toDetailDTO(updated, { viewerId: user._id });
}

export async function acceptErrand(user, errandId, socketPublisher) {
  const updated = await Errand.findOneAndUpdate(
    {
      _id: errandId,
      communityId: user.communityId,
      requesterId: { $ne: user._id },
      status: "OPEN",
      helperId: null,
    },
    {
      $set: {
        helperId: user._id,
        status: "IN_PROGRESS",
        acceptedAt: new Date(),
      },
    },
    { new: true, runValidators: true }
  )
    .populate("requesterId", "name")
    .populate("helperId", "name");

  if (!updated) {
    const existing = await Errand.findOne({
      _id: errandId,
      communityId: user.communityId,
    });
    if (!existing) {
      throw notFoundError("Errand not found");
    }
    if (String(existing.requesterId) === String(user._id)) {
      throw forbiddenError("You cannot accept your own request");
    }
    throw conflictError();
  }

  emitBoardInvalidate(socketPublisher, user.communityId);
  emitErrandUpdated(socketPublisher, updated);

  return toDetailDTO(updated, { viewerId: user._id });
}

export async function releaseErrand(user, errandId, socketPublisher) {
  const updated = await Errand.findOneAndUpdate(
    {
      _id: errandId,
      communityId: user.communityId,
      helperId: user._id,
      status: "IN_PROGRESS",
    },
    {
      $set: {
        helperId: null,
        status: "OPEN",
        acceptedAt: null,
        requesterNote: "",
        helperNote: "",
      },
    },
    { new: true, runValidators: true }
  )
    .populate("requesterId", "name")
    .populate("helperId", "name");

  if (!updated) {
    const existing = await Errand.findOne({
      _id: errandId,
      communityId: user.communityId,
    });
    if (!existing) throw notFoundError("Errand not found");
    if (existing.status !== "OPEN" && !isParticipant(existing, user._id)) {
      throw notFoundError("Errand not found");
    }
    if (!existing.helperId || String(existing.helperId) !== String(user._id)) {
      throw forbiddenError("Only the assigned helper can release this request");
    }
    throw conflictError();
  }

  emitBoardInvalidate(socketPublisher, user.communityId);
  emitErrandUpdated(socketPublisher, updated, [user._id]);

  return toBoardDTO(updated);
}

export async function markDoneErrand(user, errandId, socketPublisher) {
  const updated = await Errand.findOneAndUpdate(
    {
      _id: errandId,
      communityId: user.communityId,
      helperId: user._id,
      status: "IN_PROGRESS",
    },
    {
      $set: {
        status: "AWAITING_CONFIRMATION",
        markedDoneAt: new Date(),
      },
    },
    { new: true, runValidators: true }
  )
    .populate("requesterId", "name")
    .populate("helperId", "name");

  if (!updated) {
    const existing = await Errand.findOne({
      _id: errandId,
      communityId: user.communityId,
    });
    if (!existing) throw notFoundError("Errand not found");
    if (existing.status !== "OPEN" && !isParticipant(existing, user._id)) {
      throw notFoundError("Errand not found");
    }
    if (!existing.helperId || String(existing.helperId) !== String(user._id)) {
      throw forbiddenError("Only the assigned helper can mark this request done");
    }
    throw conflictError();
  }

  emitErrandUpdated(socketPublisher, updated);

  return toDetailDTO(updated, { viewerId: user._id });
}

export async function confirmErrand(user, errandId, socketPublisher) {
  const updated = await Errand.findOneAndUpdate(
    {
      _id: errandId,
      communityId: user.communityId,
      requesterId: user._id,
      status: "AWAITING_CONFIRMATION",
    },
    {
      $set: {
        status: "COMPLETED",
        completedAt: new Date(),
        requesterNote: "",
        helperNote: "",
      },
    },
    { new: true, runValidators: true }
  )
    .populate("requesterId", "name")
    .populate("helperId", "name");

  if (!updated) {
    const existing = await Errand.findOne({
      _id: errandId,
      communityId: user.communityId,
    });
    if (!existing) throw notFoundError("Errand not found");
    if (existing.status !== "OPEN" && !isParticipant(existing, user._id)) {
      throw notFoundError("Errand not found");
    }
    if (String(existing.requesterId) !== String(user._id)) {
      throw forbiddenError("Only the requester can confirm completion");
    }
    throw conflictError();
  }

  emitErrandUpdated(socketPublisher, updated);

  return toDetailDTO(updated, { viewerId: user._id });
}

export async function cancelErrand(user, errandId, socketPublisher) {
  const updated = await Errand.findOneAndUpdate(
    {
      _id: errandId,
      communityId: user.communityId,
      requesterId: user._id,
      status: "OPEN",
    },
    {
      $set: {
        status: "CANCELLED",
        cancelledAt: new Date(),
        cancelledBy: user._id,
      },
    },
    { new: true, runValidators: true }
  )
    .populate("requesterId", "name")
    .populate("helperId", "name");

  if (!updated) {
    const existing = await Errand.findOne({
      _id: errandId,
      communityId: user.communityId,
    });
    if (!existing) throw notFoundError("Errand not found");
    if (existing.status !== "OPEN" && !isParticipant(existing, user._id)) {
      throw notFoundError("Errand not found");
    }
    if (String(existing.requesterId) !== String(user._id)) {
      throw forbiddenError("Only the requester can cancel this request");
    }
    throw conflictError("ERRAND_STATE_CONFLICT", "Only open requests can be cancelled");
  }

  emitBoardInvalidate(socketPublisher, user.communityId);
  emitErrandUpdated(socketPublisher, updated);

  return toDetailDTO(updated, { viewerId: user._id });
}

export async function updateCoordinationNote(user, errandId, note, socketPublisher) {
  // First locate scoped errand to determine which field belongs to this participant
  const existing = await Errand.findOne({
    _id: errandId,
    communityId: user.communityId,
  });

  if (!existing) {
    throw notFoundError("Errand not found");
  }
  if (existing.status !== "OPEN" && !isParticipant(existing, user._id)) {
    throw notFoundError("Errand not found");
  }
  if (!isParticipant(existing, user._id)) {
    throw forbiddenError("Only active participants can update coordination notes");
  }

  const isRequester = String(existing.requesterId) === String(user._id);
  const noteField = isRequester ? "requesterNote" : "helperNote";

  const updated = await Errand.findOneAndUpdate(
    {
      _id: errandId,
      communityId: user.communityId,
      status: { $in: ["IN_PROGRESS", "AWAITING_CONFIRMATION"] },
      ...(isRequester ? { requesterId: user._id } : { helperId: user._id }),
    },
    {
      $set: { [noteField]: note },
    },
    { new: true, runValidators: true }
  )
    .populate("requesterId", "name")
    .populate("helperId", "name");

  if (!updated) {
    throw conflictError(
      "ERRAND_STATE_CONFLICT",
      "Coordination notes can only be updated while the request is active"
    );
  }

  emitErrandUpdated(socketPublisher, updated);

  return toDetailDTO(updated, { viewerId: user._id });
}

export async function adminListOpenErrands(adminUser, { page, limit }) {
  return listBoardErrands(adminUser, { page, limit });
}

export async function adminCancelErrand(adminUser, errandId, reason, socketPublisher) {
  const updated = await Errand.findOneAndUpdate(
    {
      _id: errandId,
      communityId: adminUser.communityId,
      status: "OPEN",
    },
    {
      $set: {
        status: "CANCELLED",
        cancelledAt: new Date(),
        cancelledBy: adminUser._id,
        moderationReason: reason,
      },
    },
    { new: true, runValidators: true }
  )
    .populate("requesterId", "name")
    .populate("helperId", "name");

  if (!updated) {
    const existing = await Errand.findOne({
      _id: errandId,
      communityId: adminUser.communityId,
    });
    if (!existing) throw notFoundError("Errand not found");
    throw conflictError(
      "ERRAND_STATE_CONFLICT",
      "Admin can only moderate open requests"
    );
  }

  emitBoardInvalidate(socketPublisher, adminUser.communityId);
  emitErrandUpdated(socketPublisher, updated);

  return toBoardDTO(updated);
}
