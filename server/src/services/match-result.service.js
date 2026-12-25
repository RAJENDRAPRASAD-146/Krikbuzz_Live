import { Match } from "../models/match.model.js";
import { Ball } from "../models/ball.model.js";
import { broadcastMatchResultToMatch } from "./websocket.service.js";

export const calculateMatchResult = async (matchId) => {
    const match = await Match.findOne({ matchId });

    if (!match) {
        throw new Error("Match not found");
    }

    if (match.status === "abandoned") {
        broadcastMatchResultToMatch(matchId, result);
    return {
        winner: null,
        type: "no-result",
        margin: 0,
        summary: "Match abandoned — no result"
    };
}

    const scores = await Ball.aggregate([
        {
            $match: {
                matchId,
                innings: { $in: [1, 2] }
            }
        },
        {
            $group: {
                _id: "$innings",
                runs: { $sum: "$runs.total" },
                wickets: {
                    $sum: { $cond: ["$isWicket", 1, 0] }
                }
            }
        }
    ]);

    const firstInnings = scores.find(
        (score) => score._id === 1
    );

    const secondInnings = scores.find(
        (score) => score._id === 2
    );

    const firstRuns = firstInnings?.runs || 0;
    const secondRuns = secondInnings?.runs || 0;

    const firstBattingTeam = match.battingOrder.firstInnings;
const secondBattingTeam = match.battingOrder.secondInnings;

if (!firstBattingTeam || !secondBattingTeam) {
    throw new Error("Match batting order is not configured");
}



let result;

if (firstRuns === secondRuns) {
    result = {
        winner: null,
        type: "tie",
        margin: 0,
        summary: "Match tied"
    };
} else if (firstRuns > secondRuns) {
    const runMargin = firstRuns - secondRuns;

    result = {
        winner: firstBattingTeam,
        type: "runs",
        margin: runMargin,
        summary: `${match[firstBattingTeam]} won by ${runMargin} runs`
    };
} else {
    const wicketsRemaining = 10 - (secondInnings?.wickets || 0);

    result = {
        winner: secondBattingTeam,
        type: "wickets",
        margin: wicketsRemaining,
        summary: `${match[secondBattingTeam]} won by ${wicketsRemaining} wickets`
    };
}

    match.result = result;
match.status = "completed";
match.actualEndTime = new Date();

await match.save();

broadcastMatchResultToMatch(matchId, result);

return result;
};