
import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import { createMatch, getAllMatches, getMatchById, updateMatchStatus } from "../controllers/match.controller.js";
import { createMatchValidator, updateMatchStatusValidator } from "../validators/match.validator.js";
import { validate } from "../middlewares/validator.middleware.js";



const router = Router();

// Admin only: Create a match
router.route("/").post(verifyJWT, authorizeRoles("admin"), createMatchValidator(), validate, createMatch);

// Fan and Admin: Get all matches
router.route("/").get(verifyJWT, getAllMatches);

// Fan and Admin: Get a specific match
router.route("/:id").get(verifyJWT, getMatchById);

// admin changes the match due to any inturruption
router.route("/:id/status").patch(verifyJWT, authorizeRoles("admin"), updateMatchStatusValidator(), validate, updateMatchStatus)    

export default router;
