
import { Match } from "../models/match.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// @desc    Create a new match
// @route   POST /api/matches
// @access  Admin
export const createMatch = asyncHandler(async (req, res) => {
    const { matchId, teamA, teamB, totalOvers } = req.body;

    // 1. Validate required fields
    if (
        !matchId ||
        typeof matchId !== "string" ||
        !matchId.trim()
    ) {
        throw new ApiError(400, "Valid match ID is required");
    }

    if (
        !teamA ||
        typeof teamA !== "string" ||
        !teamA.trim()
    ) {
        throw new ApiError(400, "Valid Team A name is required");
    }

    if (
        !teamB ||
        typeof teamB !== "string" ||
        !teamB.trim()
    ) {
        throw new ApiError(400, "Valid Team B name is required");
    }

    if (
        !Number.isInteger(totalOvers) ||
        totalOvers <= 0
    ) {
        throw new ApiError(
            400,
            "Total overs must be a positive integer"
        );
    }

    // 2. Prevent the same team from playing against itself
    if (teamA.trim().toLowerCase() === teamB.trim().toLowerCase()) {
        throw new ApiError(
            400,
            "Team A and Team B cannot be the same"
        );
    }

    // 3. Create match
    // Status and currentInnings use schema defaults.
    let match;

    try {
        match = await Match.create({
            matchId: matchId.trim(),
            teamA: teamA.trim(),
            teamB: teamB.trim(),
            totalOvers
        });
    } catch (error) {
        // Handle duplicate matchId
        if (error.code === 11000) {
            throw new ApiError(
                409,
                "A match with this ID already exists"
            );
        }

        throw error;
    }

    // 4. Send response
    return res.status(201).json({
        success: true,
        message: "Match created successfully",
        data: match
    });
});


// @desc    Get all matches
// @route   GET /api/matches
// @access  Fan / Admin
export const getAllMatches = asyncHandler(async (req, res) => {
    const matches = await Match.find()
        .sort({ createdAt: -1 });

    return res.status(200).json({
        success: true,
        count: matches.length,
        data: matches
    });
});


// @desc    Get match by matchId
// @route   GET /api/matches/:id
// @access  Fan / Admin
export const getMatchById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!id || !id.trim()) {
        throw new ApiError(400, "Match ID is required");
    }

    // Here :id refers to the custom matchId field,
    // for example: /api/matches/demo
    const match = await Match.findOne({
        matchId: id.trim()
    });

    if (!match) {
        throw new ApiError(404, "Match not found");
    }

    return res.status(200).json({
        success: true,
        data: match
    });
});
