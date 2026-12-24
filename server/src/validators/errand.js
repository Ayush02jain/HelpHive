import { z } from "zod";
import { ERRAND_CATEGORIES } from "../models/Errand.js";

export const locationSchema = z
  .object({
    lat: z.number().finite().min(-90).max(90),
    lng: z.number().finite().min(-180).max(180),
  })
  .strict();

export const createErrandSchema = z
  .object({
    title: z.string().trim().min(5, "Title must be 5–80 characters").max(80),
    description: z
      .string()
      .trim()
      .min(10, "Description must be 10–500 characters")
      .max(500),
    category: z.enum(ERRAND_CATEGORIES),
    areaLabel: z
      .string()
      .trim()
      .min(2, "Area label must be 2–80 characters")
      .max(80),
    location: locationSchema.optional(),
  })
  .strict();

export const editErrandSchema = z
  .object({
    title: z.string().trim().min(5).max(80).optional(),
    description: z.string().trim().min(10).max(500).optional(),
    category: z.enum(ERRAND_CATEGORIES).optional(),
    areaLabel: z.string().trim().min(2).max(80).optional(),
    location: locationSchema.nullable().optional(),
  })
  .strict()
  .refine((d) => Object.keys(d).length > 0, {
    message: "At least one editable field must be provided",
  });

export const boardQuerySchema = z
  .object({
    category: z.enum(ERRAND_CATEGORIES).optional(),
    q: z.string().trim().max(80).optional(),
    page: z.coerce.number().int().min(1).max(1000).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  })
  .strict();

export const nearbySearchSchema = z
  .object({
    category: z.enum(ERRAND_CATEGORIES).optional(),
    q: z.string().trim().max(80).optional(),
    page: z.number().int().min(1).max(1000).default(1),
    limit: z.number().int().min(1).max(50).default(12),
    location: locationSchema,
    radiusKm: z.union([
      z.literal(1),
      z.literal(3),
      z.literal(5),
      z.literal(10),
    ]),
  })
  .strict();

export const mineQuerySchema = z
  .object({
    view: z.enum(["posted", "accepted"]),
    page: z.coerce.number().int().min(1).max(1000).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  })
  .strict();

export const emptyBodySchema = z.object({}).strict();

export const coordinationSchema = z
  .object({
    note: z.string().trim().max(300, "Note must be at most 300 characters"),
  })
  .strict();

export const adminListQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).max(1000).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  })
  .strict();

export const adminCancelSchema = z
  .object({
    reason: z
      .string()
      .trim()
      .min(3, "Reason must be 3–200 characters")
      .max(200),
  })
  .strict();
