import mongoose from "mongoose";

import { Ball } from "../models/ball.model.js";
import { Match } from "../models/match.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { calculateMatchScoreboard, calculateMatchScorecard } from "../services/scoreboard.service.js";
import { broadcastBallToMatch, broadcastCommentaryToMatch } from "../services/websocket.service.js";
import { evaluateOverPredictions } from "../services/prediction.service.js";
import { generateBallCommentary } from "../services/commentary.service.js";

export const createBall = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const {
    innings,
    over,
    ballInOver,
    batter,
    bowler,
    runs,
    extras,
    isLegalDelivery,
    isWicket,
    wicket,
  } = req.body;

  // 1. Find match
  const match = await Match.findOne({ matchId: id });

  if (!match) {
    throw new ApiError(404, "Match not found");
  }

  // 2. Only live matches can receive deliveries
  if (match.status !== "live") {
    throw new ApiError(400, "Cannot add a ball unless the match is live");
  }

  // 3. Validate innings
  if (![1, 2].includes(innings)) {
    throw new ApiError(400, "Invalid innings");
  }

  // 4. Validate total runs
  if (runs.total !== runs.batter + runs.extras) {
    throw new ApiError(400, "Total runs must equal batter runs plus extras");
  }

  // 5. Validate extras consistency
  const extrasType = extras?.type ?? null;
  const extrasRuns = extras?.runs ?? 0;

  if (runs.extras !== extrasRuns) {
    throw new ApiError(400, "Runs extras must equal extras.runs");
  }

  // 6. Validate delivery legality
  const illegalDeliveryTypes = ["wide", "no-ball"];

  const expectedLegalDelivery = !illegalDeliveryTypes.includes(extrasType);

  if (isLegalDelivery !== expectedLegalDelivery) {
    throw new ApiError(
      400,
      "Wide and no-ball deliveries cannot be legal deliveries",
    );
  }

  // 7. Validate wicket information
  if (isWicket) {
    if (!wicket?.playerOut || !wicket?.kind) {
      throw new ApiError(400, "Wicket requires playerOut and wicket kind");
    }
  } else if (wicket?.playerOut || wicket?.kind) {
    throw new ApiError(
      400,
      "Wicket information cannot be provided without a wicket",
    );
  }

  // 8. Atomically allocate the next sequence number
  const matchForSequence = await Match.findOneAndUpdate(
    {
      matchId: id,
      status: "live",
    },
    {
      $inc: {
        lastBallSeq: 1,
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!matchForSequence) {
    const matchExists = await Match.exists({ matchId: id });

    if (!matchExists) {
      throw new ApiError(404, "Match not found");
    }

    throw new ApiError(400, "Cannot add a ball unless the match is live");
  }

  const nextSeq = matchForSequence.lastBallSeq;

  // 9. Persist delivery
  const ball = await Ball.create({
    match: matchForSequence._id,
    matchId: id,
    seq: nextSeq,
    innings,
    over,
    ballInOver,
    batter,
    bowler,
    runs,
    extras,
    isLegalDelivery,
    isWicket: isWicket ?? false,
    wicket: isWicket ? wicket : undefined,
  });

  // Lock predictions when the first delivery of an over is recorded
    if (ball.ballInOver === 1) {
        await Over.findOneAndUpdate(
            {
                matchId: id,
                innings: ball.innings,
                over: ball.over
            },
            {
                $set: {
                    isLocked: true,
                    startedAt: ball.timestamp
                }
            },
            {
                upsert: true,
                new: true
            }
        );
    }

    // Publish the persisted ball to connected fans
    broadcastBallToMatch(id, ball);

    // Generate AI commentary without blocking the live feed.
    setImmediate(async () => {
      const commentary = await generateBallCommentary(ball);

      if (!commentary) {
          return;
      }

      broadcastCommentaryToMatch(id, ball, commentary);
    });

  // Evaluate predictions when the sixth legal delivery
// of the current over is recorded.
if (isLegalDelivery && ballInOver === 6) {
    await evaluateOverPredictions(
        id,
        innings,
        over
    );
}

  // 10. Return response
  return res.status(201).json({
    success: true,
    message: "Ball recorded successfully",
    data: ball,
  });
});

export const getMatchBalls = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const since = Number(req.query.since || 0);

  const match = await Match.findOne({ matchId: id });

  if (!match) {
    throw new ApiError(404, "Match not found");
  }

  const balls = await Ball.find({
    matchId: id,
    seq: { $gt: since },
  })
    .sort({ seq: 1 })
    .lean();

  return res.status(200).json({
    success: true,
    count: balls.length,
    data: balls,
  });
});

export const getMatchScoreboard = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // 1. Find match
  const match = await Match.findOne({ matchId: id });

  if (!match) {
    throw new ApiError(404, "Match not found");
  }

  // 2. Retrieve all deliveries for this match
  const balls = await Ball.find({ matchId: id }).sort({ seq: 1 }).lean();

  // 3. Calculate scoreboard
  const scoreboard = calculateMatchScoreboard(balls);

  return res.status(200).json({
    success: true,
    match: {
      matchId: match.matchId,
      teamA: match.teamA,
      teamB: match.teamB,
      status: match.status,
      format: match.format,
    },
    data: scoreboard,
  });
});

export const getMatchScorecard = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // 1. Find match
  const match = await Match.findOne({ matchId: id });

  if (!match) {
    throw new ApiError(404, "Match not found");
  }

  // 2. Retrieve all deliveries for this match
  const balls = await Ball.find({ matchId: id }).sort({ seq: 1 }).lean();

  // 3. Calculate detailed scorecard (batting + bowling per innings)
  const scorecard = calculateMatchScorecard(balls);

  return res.status(200).json({
    success: true,
    match: {
      matchId: match.matchId,
      teamA: match.teamA,
      teamB: match.teamB,
      status: match.status,
      format: match.format,
      totalOvers: match.totalOvers,
    },
    data: scorecard,
  });
});
