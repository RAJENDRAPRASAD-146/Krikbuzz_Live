
import mongoose from "mongoose";

import { Ball } from "../models/ball.model.js";
import { Match } from "../models/match.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { calculateMatchScoreboard } from "../services/scoreboard.service.js";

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
        wicket
    } = req.body;

    // 1. Find match
    const match = await Match.findOne({ matchId: id });

    if (!match) {
        throw new ApiError(404, "Match not found");
    }

    // 2. Only live matches can receive deliveries
    if (match.status !== "live") {
        throw new ApiError(
            400,
            "Cannot add a ball unless the match is live"
        );
    }

    // 3. Check innings
    if (innings < 1 || innings > 2) {
        throw new ApiError(400, "Invalid innings");
    }

    // 4. Check runs consistency
    if (runs.total !== runs.batter + runs.extras) {
        throw new ApiError(
            400,
            "Total runs must equal batter runs plus extras"
        );
    }

    // 5. Validate delivery legality against extras
    const illegalExtras = ["wide", "no-ball"];

    if (
        extras?.type &&
        illegalExtras.includes(extras.type) &&
        isLegalDelivery
    ) {
        throw new ApiError(
            400,
            "Wide and no-ball deliveries cannot be legal deliveries"
        );
    }

    // 6. Generate next sequence number
    // This basic implementation will be made atomic later.
    const lastBall = await Ball.findOne({ matchId: id })
        .sort({ seq: -1 })
        .select("seq");

    const nextSeq = lastBall ? lastBall.seq + 1 : 1;

    // 7. Persist delivery
    const ball = await Ball.create({
        match: match._id,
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
        wicket
    });

    return res.status(201).json({
        success: true,
        message: "Ball recorded successfully",
        data: ball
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
        seq: { $gt: since }
    })
        .sort({ seq: 1 })
        .lean();

    return res.status(200).json({
        success: true,
        count: balls.length,
        data: balls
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
    const balls = await Ball.find({ matchId: id })
        .sort({ seq: 1 })
        .lean();

    // 3. Calculate scoreboard
    const scoreboard = calculateMatchScoreboard(balls);

    return res.status(200).json({
        success: true,
        match: {
            matchId: match.matchId,
            teamA: match.teamA,
            teamB: match.teamB,
            status: match.status,
            format: match.format
        },
        data: scoreboard
    });
});
