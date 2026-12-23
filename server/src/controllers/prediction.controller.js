import { Match } from "../models/match.model.js";
import { Ball } from "../models/ball.model.js";
import { Prediction } from "../models/prediction.model.js";

import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Over } from "../models/over.model.js";
import { User } from "../models/user.model.js";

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
    throw new ApiError(400, "Predictions are allowed only for live matches");
  }

  // 3. Atomically reserve a prediction before the over is locked
  let overState;

  try {
    overState = await Over.findOneAndUpdate(
      {
        matchId: id,
        innings,
        over,
        isLocked: false,
      },
      {
        $inc: {
          predictionCount: 1,
        },
      },
      {
        new: true,
      },
    );

    // If no over-state exists, create an unlocked one.
    if (!overState) {
      try {
        overState = await Over.create({
          matchId: id,
          innings,
          over,
          isLocked: false,
          predictionCount: 1,
        });
      } catch (error) {
        // Another request may have created or locked it.
        if (error.code !== 11000) {
          throw error;
        }

        overState = await Over.findOneAndUpdate(
          {
            matchId: id,
            innings,
            over,
            isLocked: false,
          },
          {
            $inc: {
              predictionCount: 1,
            },
          },
          {
            new: true,
          },
        );
      }
    }
  } catch (error) {
    throw error;
  }

  if (!overState) {
    throw new ApiError(400, "Predictions are locked for this over");
  }

  // 4. Check whether the user has already predicted
  const existingPrediction = await Prediction.findOne({
    matchId: id,
    user: userId,
    innings,
    over,
  });

  if (existingPrediction) {
    throw new ApiError(
      409,
      "You have already submitted a prediction for this over",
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
      bucket,
    });
  } catch (error) {
    // Protect against simultaneous duplicate requests
    if (error.code === 11000) {
      throw new ApiError(
        409,
        "You have already submitted a prediction for this over",
      );
    }

    throw error;
  }

  // 6. Return response
  return res.status(201).json({
    success: true,
    message: "Prediction submitted successfully",
    data: prediction,
  });
});


export const getMatchLeaderboard = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const match = await Match.findOne({ matchId: id });

    if (!match) {
        throw new ApiError(404, "Match not found");
    }

    const leaderboard = await Prediction.aggregate([
        {
            $match: {
                matchId: id,
                status: "evaluated"
            }
        },
        {
            $group: {
                _id: "$user",

                totalPoints: {
                    $sum: "$points"
                },

                exactPredictions: {
                    $sum: {
                        $cond: [
                            { $eq: ["$points", 10] },
                            1,
                            0
                        ]
                    }
                },

                evaluatedPredictions: {
                    $sum: 1
                }
            }
        },
        {
            $lookup: {
                from: User.collection.name,
                localField: "_id",
                foreignField: "_id",
                as: "user"
            }
        },
        {
            $unwind: "$user"
        },
        {
            $project: {
                _id: 0,
                userId: "$_id",
                name: "$user.name",
                totalPoints: 1,
                exactPredictions: 1,
                evaluatedPredictions: 1
            }
        },
        {
            $sort: {
                totalPoints: -1,
                exactPredictions: -1,
                name: 1
            }
        }
    ]);

    const rankedLeaderboard = leaderboard.map((entry, index) => ({
        rank: index + 1,
        ...entry
    }));

    return res.status(200).json({
        success: true,
        message: "Leaderboard fetched successfully",
        data: rankedLeaderboard
    });
});

