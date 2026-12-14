import { Router } from "express";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";

import { optionalAuthMiddleware } from "../core/middleware/authMiddleware.js";
import validate from "../core/middleware/ValidateMiddleware.js";
import { trackEvents } from "../controllers/preferenceController.js";
import { trackEventsSchema } from "../validation/preferenceValidation.js";

const router = Router();

// Events arrive in batches of up to 50; 60 batches a minute per IP is plenty.
// The app does not set "trust proxy", so on Vercel req.ip is the proxy's address.
// Key on the client address Vercel forwards instead, or every visitor would share one limit.
const clientIp = (req) =>
  String(req.headers["x-real-ip"] || "").trim() ||
  String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
  req.ip;

const eventsLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  keyGenerator: (req) => ipKeyGenerator(clientIp(req)),
  validate: { xForwardedForHeader: false },
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many events" },
});

router.post("/", eventsLimiter, optionalAuthMiddleware, validate(trackEventsSchema), trackEvents);

export default router;
