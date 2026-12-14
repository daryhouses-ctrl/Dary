import { Router } from "express";
import authMiddleware from "../core/middleware/authMiddleware.js";
import { getRecommendations } from "../controllers/recommendationController.js";

const router = Router();

router.get("/", authMiddleware, getRecommendations);

export default router;
