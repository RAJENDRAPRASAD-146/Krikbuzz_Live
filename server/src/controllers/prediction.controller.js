
import { Match } from "../models/match.model.js";
import { Ball } from "../models/ball.model.js";
import { Prediction } from "../models/prediction.model.js";

import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createPrediction = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { innings, over, bucket } = req.body;

    const userId = req.user._id;

    // 1. Find the match
    const match = await Match.findOne({ matchId: id });

    if (!match) {
        throw new ApiError(404, "Match not found");
    }

    // 2. Predictions are allowed only for live matches
    if (match.status !== "live") {
        throw new ApiError(
            400,
            "Predictions are allowed only for live matches"
        );
    }

    // 3. Check whether the requested over has already started
    const overStarted = await Ball.exists({
        matchId: id,
        innings,
        over
    });

    if (overStarted) {
        throw new ApiError(
            400,
            "Predictions are locked because this over has already started"
        );
    }

    // 4. Check whether the user has already predicted
    const existingPrediction = await Prediction.findOne({
        matchId: id,
        user: userId,
        innings,
        over
    });

    if (existingPrediction) {
        throw new ApiError(
            409,
            "You have already submitted a prediction for this over"
        );
    }

    // 5. Create prediction
    let prediction;

    try {
        prediction = await Prediction.create({
            match: match._id,
            matchId: id,
            user: userId,
            innings,
            over,
            bucket
        });
    } catch (error) {
        // Protect against simultaneous duplicate requests
        if (error.code === 11000) {
            throw new ApiError(
                409,
                "You have already submitted a prediction for this over"
            );
        }

        throw error;
    }

    // 6. Return response
    return res.status(201).json({
        success: true,
        message: "Prediction submitted successfully",
        data: prediction
    });
});
