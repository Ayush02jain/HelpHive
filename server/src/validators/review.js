import { z } from "zod";

export const createReviewSchema = z
  .object({
    rating: z.number().int().min(1).max(5),
    comment: z
      .string()
      .trim()
      .max(300, "Comment must be at most 300 characters")
      .optional()
      .default(""),
  })
  .strict();
