import { z } from "zod";

// Keep these lists in sync with the questionnaire in the frontend
// (src/features/preferences/questions.ts).
export const LIFESTYLE_KEYS = {
  sleep: ["early", "late", "flexible"],
  study: ["home", "outside", "mixed"],
  smoking: ["no_strict", "no_ok", "yes"],
  guests: ["rarely", "sometimes", "often"],
  cooking: ["daily", "sometimes", "rarely"],
};

const scale = z.number().int().min(1).max(5);

const lifestyleSchema = z
  .object({
    sleep: z.enum(LIFESTYLE_KEYS.sleep).optional(),
    study: z.enum(LIFESTYLE_KEYS.study).optional(),
    quiet: scale.optional(),
    cleanliness: scale.optional(),
    smoking: z.enum(LIFESTYLE_KEYS.smoking).optional(),
    guests: z.enum(LIFESTYLE_KEYS.guests).optional(),
    cooking: z.enum(LIFESTYLE_KEYS.cooking).optional(),
  })
  .strict();

export const upsertPreferenceSchema = z
  .object({
    university: z.string().trim().max(120).nullable().optional(),
    studyYear: z.number().int().min(1).max(7).nullable().optional(),
    budgetMin: z.number().int().min(0).max(100000).nullable().optional(),
    budgetMax: z.number().int().min(0).max(100000).nullable().optional(),
    roomPreference: z.enum(["SINGLE", "SHARED", "ANY"]).nullable().optional(),
    maxDistanceKm: z.number().min(0).max(100).nullable().optional(),
    mustHaveAmenities: z.array(z.string().trim().max(60)).max(10).optional(),
    stayDuration: z.enum(["TERM", "YEAR", "SUMMER"]).nullable().optional(),
    lifestyle: lifestyleSchema.nullable().optional(),
    allowMatching: z.boolean().optional(),
    questionnaireVersion: z.number().int().min(1).max(100).optional(),
  })
  .strict()
  .refine(
    (d) => d.budgetMin == null || d.budgetMax == null || d.budgetMin <= d.budgetMax,
    { message: "budgetMin must be less than or equal to budgetMax", path: ["budgetMin"] },
  );

export const EVENT_TYPES = [
  "page_view",
  "property_view",
  "property_click",
  "property_impression",
  "search",
  "filter_apply",
  "favorite_add",
  "favorite_remove",
  "booking_request",
  "gallery_open",
  "map_open",
  "share",
  "recommendation_impression",
  "recommendation_click",
  "questionnaire_start",
  "questionnaire_complete",
  "questionnaire_skip",
];

const eventSchema = z
  .object({
    type: z.enum(EVENT_TYPES),
    propertyId: z.string().uuid().nullable().optional(),
    source: z.string().trim().max(60).nullable().optional(),
    metadata: z.record(z.any()).nullable().optional(),
    at: z.string().datetime().optional(),
  })
  .strict();

export const trackEventsSchema = z
  .object({
    anonymousId: z.string().trim().min(8).max(64).nullable().optional(),
    events: z.array(eventSchema).min(1).max(50),
  })
  .strict();
