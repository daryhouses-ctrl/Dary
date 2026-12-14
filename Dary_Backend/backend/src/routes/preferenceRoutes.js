import { Router } from "express";

import authMiddleware from "../core/middleware/authMiddleware.js";
import validate from "../core/middleware/ValidateMiddleware.js";
import {
  getMyPreference,
  upsertMyPreference,
  skipMyPreference,
  deleteMyPreference,
} from "../controllers/preferenceController.js";
import { upsertPreferenceSchema } from "../validation/preferenceValidation.js";

// A student only ever reads or writes their own row, so signing in is the only check.
const router = Router();

router.use(authMiddleware);

router.get("/me", getMyPreference);
router.put("/me", validate(upsertPreferenceSchema), upsertMyPreference);
router.post("/me/skip", skipMyPreference);
router.delete("/me", deleteMyPreference);

export default router;
