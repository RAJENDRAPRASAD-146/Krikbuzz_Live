import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import {
  createMatch,
  getAllMatches,
  getMatchById,
  updateMatchStatus,
} from "../controllers/match.controller.js";
import {
  createMatchValidator,
  updateMatchStatusValidator,
} from "../validators/match.validator.js";
import { validate } from "../middlewares/validator.middleware.js";
import {
  createBallValidator,
  getMatchBallsValidator,
} from "../validators/ball.validator.js";
import {
  createBall,
  getMatchBalls,
  getMatchScoreboard,
} from "../controllers/ball.controller.js";
import { createPredictionValidator, getLeaderboardValidator } from "../validators/prediction.validator.js";
import { createPrediction, getMatchLeaderboard } from "../controllers/prediction.controller.js";
import { getChatHistoryValidator, sendChatMessageValidator } from "../validators/chat.validator.js";
import { getChatHistory, sendChatMessage } from "../controllers/chat.controller.js";
import { chatRateLimit } from "../middlewares/chatRateLimit.middleware.js";
import { askMatchValidator } from "../validators/askMatch.validator.js";
import { askMatch } from "../controllers/askMatch.controller.js";
import { startSimulationValidator } from "../validators/simulation.validator.js";
import { startMatchSimulation, startNextInningsSimulation } from "../controllers/simulation.controller.js";

const router = Router();

// Admin only: Create a match
router
  .route("/")
  .post(
    verifyJWT,
    authorizeRoles("admin"),
    createMatchValidator(),
    validate,
    createMatch,
  );
// Fan and Admin: Get all matches
router.route("/").get(verifyJWT, getAllMatches);

// Fan and Admin: Get a specific matchc;
router.route("/:id").get(verifyJWT, getMatchById);

// admin changes the match due to any inturruption
router
  .route("/:id/status")
  .patch(
    verifyJWT,
    authorizeRoles("admin"),
    updateMatchStatusValidator(),
    validate,
    updateMatchStatus,
  );

// Admin: Record a delivery
router
  .route("/:id/balls")
  .post(
    verifyJWT,
    authorizeRoles("admin"),
    createBallValidator(),
    validate,
    createBall,
  );

// Fan and Admin: Retrieve deliveries
router
  .route("/:id/balls")
  .get(verifyJWT, getMatchBallsValidator(), validate, getMatchBalls);

// Fan and Admin: Retrieve scoreboard
router
  .route("/:id/scoreboard")
  .get(verifyJWT, getMatchBallsValidator(), validate, getMatchScoreboard);

// Fan can predict the score for an over
router
  .route("/:id/predictions")
  .post(verifyJWT, createPredictionValidator(), validate, createPrediction);

router.route("/:id/leaderboard").get(verifyJWT, getLeaderboardValidator(), validate, getMatchLeaderboard);

// Both fans and admins can send messages.
router.route("/:id/chat").post(verifyJWT, sendChatMessageValidator(), validate, chatRateLimit, sendChatMessage);

// chat history for fans and admins
router.route("/:id/chat").get(verifyJWT, getChatHistoryValidator(), validate, getChatHistory);

// ask about the match
router.route("/:id/ask").post(verifyJWT, askMatchValidator(), validate, askMatch);

// match simulation
router.route(":/id/simulate").post(verifyJWT, authorizeRoles("admin"), startSimulationValidator(), validate, startMatchSimulation);


// Add Next Innings API Route
router.route("/:id/simulate/next-innings").post(verifyJWT, authorizeRoles("admin"), startSimulationValidator(), validate, startNextInningsSimulation);

export default router;
