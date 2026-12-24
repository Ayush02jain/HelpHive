import mongoose from "mongoose";
import { COMMUNITY_IDS } from "../config/communities.js";

const reviewSchema = new mongoose.Schema(
  {
    errandId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Errand",
      required: true,
    },
    reviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    revieweeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    communityId: {
      type: String,
      required: true,
      enum: COMMUNITY_IDS,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: {
        validator: Number.isInteger,
        message: "Rating must be an integer between 1 and 5",
      },
    },
    comment: {
      type: String,
      trim: true,
      default: "",
      maxlength: 300,
    },
  },
  { timestamps: true }
);

reviewSchema.index({ errandId: 1 }, { unique: true });
reviewSchema.index({ revieweeId: 1, createdAt: -1 });

export const Review = mongoose.model("Review", reviewSchema);
