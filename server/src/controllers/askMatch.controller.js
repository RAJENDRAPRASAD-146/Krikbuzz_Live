
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";

import {
    getMatchDataForAI
} from "../services/matchData.service.js";

import {
    generateMatchAnswer
} from "../services/askMatch.service.js";

export const askMatch = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { question } = req.body;

    // 1. Retrieve current match data.
    const matchData = await getMatchDataForAI(id);

    if (!matchData) {
        throw new ApiError(404, "Match not found");
    }

    // 2. Generate an answer using only stored match data.
    let answer;

    try {
        answer = await generateMatchAnswer(question, matchData);
    } catch (error) {
        console.error("Ask the Match error:", error.message);

        throw new ApiError(
            503,
            "Match assistant is temporarily unavailable"
        );
    }

    // 3. Return the answer.
    return res.status(200).json({
        success: true,
        message: "Match answer generated successfully",
        data: {
            matchId: id,
            question,
            answer
        }
    });
});
