
import { Ball } from "../models/ball.model.js";
import { Prediction } from "../models/prediction.model.js";
import { calculateMatchLeaderboard } from "./leaderboard.service.js";
import { broadcastLeaderboardToMatch } from "./websocket.service.js";

const getRunBucket = (runs) => {
    if (runs <= 5) return "0-5";
    if (runs <= 10) return "6-10";
    return "11+";
};

const getPredictionPoints = (predictedBucket, actualBucket) => {
    const buckets = ["0-5", "6-10", "11+"];

    if (predictedBucket === actualBucket) {
        return 10;
    }

    const predictedIndex = buckets.indexOf(predictedBucket);
    const actualIndex = buckets.indexOf(actualBucket);

    if (Math.abs(predictedIndex - actualIndex) === 1) {
        return 3;
    }

    return 0;
};


export const evaluateOverPredictions = async (
    matchId,
    innings,
    over
) => {
    const result = await Ball.aggregate([
        {
            $match: {
                matchId,
                innings,
                over
            }
        },
        {
            $group: {
                _id: null,
                totalRuns: {
                    $sum: "$runs.total"
                }
            }
        }
    ]);

    const actualRuns = result[0]?.totalRuns ?? 0;
    const actualBucket = getRunBucket(actualRuns);

    const predictions = await Prediction.find({
        matchId,
        innings,
        over,
        status: "pending"
    });

    const evaluatedAt = new Date();

    const operations = predictions.map((prediction) => ({
        updateOne: {
            filter: {
                _id: prediction._id,
                status: "pending"
            },
            update: {
                $set: {
                    actualRuns,
                    points: getPredictionPoints(
                        prediction.bucket,
                        actualBucket
                    ),
                    status: "evaluated",
                    evaluatedAt
                }
            }
        }
    }));

    if (operations.length > 0) {
        await Prediction.bulkWrite(operations);
    }

    if (operations.length > 0) {
        const leaderboard = await calculateMatchLeaderboard(matchId);

        broadcastLeaderboardToMatch(matchId, leaderboard);
    }

    return {
        actualRuns,
        actualBucket,
        evaluatedCount: operations.length
    };
};

