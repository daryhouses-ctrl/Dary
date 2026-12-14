import asyncHandler from "express-async-handler";
import {
  getPropertyCompatibilityService,
  getBookingCompatibilityService,
} from "../services/compatibilityServices.js";
import { getUserRoleNames } from "../utils/rbac.js";
import { sendSuccess } from "../utils/apiResponse.js";

// @desc   How well the signed-in student fits with the people in each room of a listing
// @route  GET /api/v1/recommendations/compatibility/property/:id
// @access Private (student)
export const getPropertyCompatibility = asyncHandler(async (req, res) => {
  const data = await getPropertyCompatibilityService(req.user.id, req.params.id);
  return sendSuccess(res, { statusCode: 200, message: "Compatibility retrieved", data });
});

// @desc   Compatibility of a booking's student with the people already in that room
// @route  GET /api/v1/recommendations/compatibility/booking/:id
// @access Private (admin, super_admin)
export const getBookingCompatibility = asyncHandler(async (req, res) => {
  const roles = await getUserRoleNames(req.user.id);
  if (!roles.some((r) => r === "admin" || r === "super_admin")) {
    return res.status(403).json({ success: false, message: "Forbidden" });
  }
  const data = await getBookingCompatibilityService(req.params.id);
  return sendSuccess(res, { statusCode: 200, message: "Compatibility retrieved", data });
});
