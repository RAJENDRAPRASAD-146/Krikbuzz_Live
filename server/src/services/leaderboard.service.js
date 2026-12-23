
import { Prediction } from "../models/prediction.model.js";
import { User } from "../models/user.model.js";

export const calculateMatchLeaderboard = async (matchId) => {
    const leaderboard = await Prediction.aggregate([
        {
            $match: {
                matchId,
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

    return leaderboard.map((entry, index) => ({
        rank: index + 1,
        ...entry
    }));
};
