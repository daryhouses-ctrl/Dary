import asyncHandler from "express-async-handler";
import { getRecommendationsService } from "../services/recommendationServices.js";
import { sendSuccess } from "../utils/apiResponse.js";

// @desc   Listings ranked for the signed-in student, with the reasons for each
// @route  GET /api/v1/recommendations?limit=12
// @access Private
export const getRecommendations = asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 100);
  const result = await getRecommendationsService(req.user.id, { limit });
  return sendSuccess(res, {
    statusCode: 200,
    message: "Recommendations retrieved",
    data: result,
  });
});
