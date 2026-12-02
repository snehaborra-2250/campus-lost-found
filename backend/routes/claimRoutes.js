import { Router } from "express";
import { protect, adminOnly } from "../middleware/auth.js";
import { createClaim, myClaims, reviewClaim, allClaims } from "../controllers/claimController.js";
const router = Router();
router.post("/:itemId", protect, createClaim);
router.get("/mine", protect, myClaims);
router.patch("/:id/review", protect, reviewClaim);
router.get("/", protect, adminOnly, allClaims);
export default router;