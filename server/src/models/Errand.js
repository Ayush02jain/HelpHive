import mongoose from "mongoose";
import { COMMUNITY_IDS } from "../config/communities.js";

export const ERRAND_CATEGORIES = [
  "GROCERIES",
  "TRANSPORT",
  "BORROW",
  "CAMPUS",
  "DELIVERY",
  "OTHER",
];

export const ERRAND_STATUSES = [
  "OPEN",
  "IN_PROGRESS",
  "AWAITING_CONFIRMATION",
  "COMPLETED",
  "CANCELLED",
];

const pointSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["Point"],
      required: true,
    },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (v) =>
          Array.isArray(v) &&
          v.length === 2 &&
          v.every(Number.isFinite) &&
          v[0] >= -180 &&
          v[0] <= 180 &&
          v[1] >= -90 &&
          v[1] <= 90,
        message: "Invalid GeoJSON coordinates",
      },
    },
  },
  { _id: false }
);

const errandSchema = new mongoose.Schema(
  {
    requesterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    helperId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    communityId: {
      type: String,
      required: true,
      enum: COMMUNITY_IDS,
      immutable: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 80,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 500,
    },
    category: {
      type: String,
      required: true,
      enum: ERRAND_CATEGORIES,
    },
    areaLabel: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    location: {
      type: pointSchema,
      default: undefined,
    },
    status: {
      type: String,
      enum: ERRAND_STATUSES,
      default: "OPEN",
    },
    requesterNote: {
      type: String,
      trim: true,
      default: "",
      maxlength: 300,
    },
    helperNote: {
      type: String,
      trim: true,
      default: "",
      maxlength: 300,
    },
    acceptedAt: { type: Date, default: null },
    markedDoneAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    cancelledAt: { type: Date, default: null },
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    moderationReason: {
      type: String,
      trim: true,
      default: null,
      maxlength: 200,
    },
  },
  { timestamps: true }
);

errandSchema.index({ communityId: 1, status: 1, createdAt: -1, _id: -1 });
errandSchema.index({ requesterId: 1, updatedAt: -1 });
errandSchema.index({ helperId: 1, updatedAt: -1 });
errandSchema.index({ location: "2dsphere" });

export const Errand = mongoose.model("Errand", errandSchema);
