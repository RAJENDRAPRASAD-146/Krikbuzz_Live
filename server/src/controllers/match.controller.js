import { Match } from "../models/match.model.js";
import { calculateMatchResult } from "../services/match-result.service.js";
import { handleSimulationStatusChange } from "../services/simulation.service.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// @desc    Create a new match
// @route   POST /api/matches
// @access  Admin

export const createMatch = asyncHandler(async (req, res) => {
  const {
    matchId,
    teamA,
    teamB,
    matchTitle,
    seriesName,
    matchNumber,
    format,
    scheduledStartTime,
    timeZone,
    venue,
    totalOvers,
  } = req.body;

  // Check whether the match already exists
  const existingMatch = await Match.findOne({ matchId });

  if (existingMatch) {
    throw new ApiError(409, "Match already exists");
  }

  // Create match
  const match = await Match.create({
    matchId,
    teamA,
    teamB,
    matchTitle,
    seriesName,
    matchNumber,
    format,
    scheduledStartTime,
    timeZone,
    venue,
    totalOvers,
    createdBy: req.user._id,
  });

  return res.status(201).json({
    success: true,
    message: "Match created successfully",
    data: match,
  });
});

// @desc    Get all matches
// @route   GET /api/matches
// @access  Fan / Admin
export const getAllMatches = asyncHandler(async (req, res) => {
  const matches = await Match.find().sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: matches.length,
    data: matches,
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
    matchId: id.trim(),
  });

  if (!match) {
    throw new ApiError(404, "Match not found");
  }

  return res.status(200).json({
    success: true,
    data: match,
  });
});

export const updateMatchStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, reason, expectedResumeAt } = req.body;

  const match = await Match.findOne({ matchId: id });

  if (!match) {
    throw new ApiError(404, "Match not found");
  }

  const allowedTransitions = {
    upcoming: ["live", "abandoned"],
    live: ["interrupted", "completed", "abandoned"],
    interrupted: ["live", "completed", "abandoned"],
    completed: [],
    abandoned: [],
  };

  const currentStatus = match.status;

  const previousStatus = match.status;

  if (!allowedTransitions[currentStatus].includes(status)) {
    throw new ApiError(
      400,
      `Cannot change match status from ${currentStatus} to ${status}`,
    );
  }

  // Match starts
if (currentStatus === "upcoming" && status === "live") {
    if (!match.toss.winner || !match.toss.decision) {
        throw new ApiError(
            400,
            "Toss winner and decision must be configured before starting the match"
        );
    }

    const firstBattingTeam =
        match.toss.decision === "bat"
            ? match.toss.winner
            : match.toss.winner === "teamA"
              ? "teamB"
              : "teamA";

    const secondBattingTeam =
        firstBattingTeam === "teamA" ? "teamB" : "teamA";

    match.battingOrder = {
        firstInnings: firstBattingTeam,
        secondInnings: secondBattingTeam
    };

    match.currentInnings = 1;
    match.actualStartTime = new Date();
}

  // Match is interrupted
  if (status === "interrupted") {
    match.interruptions.push({
      reason,
      expectedResumeAt: expectedResumeAt || null,
      startedAt: new Date(),
      managedBy: req.user._id,
    });
  }

  // Match resumes
  if (currentStatus === "interrupted" && status === "live") {
    const latestInterruption =
      match.interruptions[match.interruptions.length - 1];

    if (latestInterruption && !latestInterruption.resumedAt) {
      latestInterruption.resumedAt = new Date();
    }
  }

  // Match finishes
  if (status === "completed" || status === "abandoned") {
    match.actualEndTime = new Date();
  }

  match.status = status;

  await match.save();

  if (status === "abandoned") {
    await calculateMatchResult(id);
  }
  handleSimulationStatusChange({
    matchId: match.matchId,
    previousStatus,
    newStatus: match.status
  })

  return res.status(200).json({
    success: true,
    message: `Match status updated to ${status}`,
    data: match,
  });
});
