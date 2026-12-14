import { Router } from "express";
import authMiddleware from "../core/middleware/authMiddleware.js";
import { getRecommendations } from "../controllers/recommendationController.js";
import { validateUUID } from "../core/middleware/ValidateId.js";
import {
  getPropertyCompatibility,
  getBookingCompatibility,
} from "../controllers/compatibilityController.js";

const router = Router();

router.get("/", authMiddleware, getRecommendations);
router.get("/compatibility/property/:id", authMiddleware, validateUUID, getPropertyCompatibility);
router.get("/compatibility/booking/:id", authMiddleware, validateUUID, getBookingCompatibility);

export default router;
