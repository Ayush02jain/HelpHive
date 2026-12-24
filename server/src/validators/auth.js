import { z } from "zod";
import { COMMUNITY_IDS } from "../config/communities.js";

const passwordSchema = z
  .string({ required_error: "Password is required" })
  .min(10, "Password must be at least 10 characters")
  .refine((val) => Buffer.byteLength(val, "utf8") <= 72, {
    message: "Password must not exceed 72 UTF-8 bytes",
  });

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be 2–60 characters").max(60),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Valid email is required")
      .max(254),
    password: passwordSchema,
    communityId: z.enum(COMMUNITY_IDS, {
      errorMap: () => ({ message: "Please select a valid community" }),
    }),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Valid email is required")
      .max(254),
    password: z
      .string()
      .min(1, "Password is required")
      .refine((val) => Buffer.byteLength(val, "utf8") <= 72, {
        message: "Password is too long",
      }),
  })
  .strict();

export const updateMeSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be 2–60 characters").max(60).optional(),
    bio: z.string().trim().max(200, "Bio must be at most 200 characters").optional(),
  })
  .strict()
  .refine((data) => data.name !== undefined || data.bio !== undefined, {
    message: "At least one field (name or bio) must be provided",
  });
