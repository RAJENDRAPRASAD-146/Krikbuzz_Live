
import OpenAI from "openai";
import { ApiError } from "../utils/ApiError.js";

let openaiClient;

const getOpenAIClient = () => {
    if (!process.env.OPENAI_API_KEY) {
        throw new ApiError(
            503,
            "Chat moderation is not configured"
        );
    }

    if (!openaiClient) {
        openaiClient = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY
        });
    }

    return openaiClient;
};

export const moderateChatMessage = async (message) => {
    try {
        const openai = getOpenAIClient();

        const response = await openai.moderations.create({
            model: "omni-moderation-latest",
            input: message
        });

        const result = response.results?.[0];

        if (!result) {
            throw new Error("Empty moderation response");
        }

        const flaggedCategories = Object.entries(
            result.categories ?? {}
        )
            .filter(([, flagged]) => flagged)
            .map(([category]) => category);

        return {
            approved: !result.flagged,
            reason: result.flagged
                ? flaggedCategories.join(", ") ||
                  "Potentially harmful content"
                : null
        };

    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }

        console.error("OpenAI moderation failed:", error.message);

        // Fail closed: never save an unmoderated message.
        throw new ApiError(
            503,
            "Chat moderation is temporarily unavailable"
        );
    }
};

