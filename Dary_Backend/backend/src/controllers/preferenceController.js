import asyncHandler from "express-async-handler";
import {
  getMyPreferenceService,
  upsertMyPreferenceService,
  skipMyPreferenceService,
  deleteMyPreferenceService,
} from "../services/preferenceServices.js";
import { trackEventsService } from "../services/eventServices.js";
import { sendSuccess } from "../utils/apiResponse.js";

const msg = (req, ar, en) =>
  String(req.language || req.headers["accept-language"] || "ar").toLowerCase().startsWith("en") ? en : ar;

// @desc   Get my housing & lifestyle preferences (null if never answered)
// @route  GET /api/v1/preferences/me
// @access Private
export const getMyPreference = asyncHandler(async (req, res) => {
  const preference = await getMyPreferenceService(req.user.id);
  return sendSuccess(res, {
    statusCode: 200,
    message: msg(req, "تم جلب التفضيلات", "Preferences retrieved"),
    data: { preference },
  });
});

// @desc   Save my answers to the questionnaire
// @route  PUT /api/v1/preferences/me
// @access Private
export const upsertMyPreference = asyncHandler(async (req, res) => {
  const preference = await upsertMyPreferenceService(req.user.id, req.body);
  return sendSuccess(res, {
    statusCode: 200,
    message: msg(req, "تم حفظ تفضيلاتك", "Your preferences were saved"),
    data: { preference },
  });
});

// @desc   "Later" — stop asking for now
// @route  POST /api/v1/preferences/me/skip
// @access Private
export const skipMyPreference = asyncHandler(async (req, res) => {
  const preference = await skipMyPreferenceService(req.user.id);
  return sendSuccess(res, {
    statusCode: 200,
    message: msg(req, "تم التأجيل", "Skipped for now"),
    data: { preference },
  });
});

// @desc   Delete all my answers
// @route  DELETE /api/v1/preferences/me
// @access Private
export const deleteMyPreference = asyncHandler(async (req, res) => {
  await deleteMyPreferenceService(req.user.id);
  return sendSuccess(res, {
    statusCode: 200,
    message: msg(req, "تم حذف تفضيلاتك", "Your preferences were deleted"),
    data: null,
  });
});

// @desc   Record behaviour events (guests and signed-in users)
// @route  POST /api/v1/events
// @access Public (optional auth)
export const trackEvents = asyncHandler(async (req, res) => {
  const stored = await trackEventsService({
    userId: req.user?.id,
    anonymousId: req.body.anonymousId,
    events: req.body.events,
  });
  return res.status(202).json({ success: true, data: { stored } });
});
