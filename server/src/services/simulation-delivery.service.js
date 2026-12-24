import { Match } from "../models/match.model.js";
import { Ball } from "../models/ball.model.js";

import { broadcastBallToMatch } from "./websocket.service.js";
import { generateBallCommentary } from "./commentary.service.js";
import { broadcastCommentaryToMatch } from "./websocket.service.js";

export const persistSimulatedDelivery = async ({
    matchId,
    innings,
    delivery
}) => {
    const match = await Match.findOneAndUpdate(
        {
            matchId,
            status: "live",
            currentInnings: innings
        },
        {
            $inc: { lastBallSeq: 1 }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!match) {
        throw new Error("Match is not available for simulation.");
    }

    const ball = await Ball.create({
        match: match._id,
        matchId,
        seq: match.lastBallSeq,
        innings,
        ...delivery
    });

    broadcastBallToMatch(matchId, ball);

    setImmediate(async () => {
        try {
            const commentary = await generateBallCommentary(ball);

            if (!commentary) return;

            broadcastCommentaryToMatch(
                matchId,
                ball,
                commentary
            );
        } catch (error) {
            console.error("AI commentary failed:", error.message);
        }
    });

    return ball;
};