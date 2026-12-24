import mongoose from "mongoose";
import { COMMUNITY_IDS } from "../config/communities.js";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 60,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    communityId: {
      type: String,
      required: true,
      enum: COMMUNITY_IDS,
      immutable: true,
    },
    role: {
      type: String,
      enum: ["MEMBER", "ADMIN"],
      default: "MEMBER",
    },
    bio: {
      type: String,
      trim: true,
      default: "",
      maxlength: 200,
    },
  },
  { timestamps: true }
);

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ communityId: 1 });

export const User = mongoose.model("User", userSchema);
