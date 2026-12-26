import OpenAI from "openai";
import { ApiError } from "../utils/ApiError.js";

let groqClient;

const getGroqClient = () => {
    if (!process.env.GROQ_API_KEY) {
        throw new ApiError(503, "Chat moderation is not configured");
    }

    if (!groqClient) {
        groqClient = new OpenAI({
            apiKey: process.env.GROQ_API_KEY,
            baseURL: "https://api.groq.com/openai/v1",
        });
    }

    return groqClient;
};

export const moderateChatMessage = async (message) => {
    try {
        const groq = getGroqClient();

        const response = await groq.chat.completions.create({
            model: "llama-3.1-8b-instant",
            messages: [
                {
                    role: "system",
                    content: `You are a chat moderation classifier. Given a user message, decide whether it is safe to post in a live cricket chat. Reject messages containing hate speech, harassment, threats, sexual content, spam, or abusive language. Respond with a single JSON object only, no markdown: {"approved": true|false, "reason": "short reason or null"}.`,
                },
                {
                    role: "user",
                    content: message,
                },
            ],
            temperature: 0,
            max_tokens: 80,
            response_format: { type: "json_object" },
        });

        const raw = response.choices[0]?.message?.content?.trim();

        if (!raw) {
            throw new Error("Empty moderation response");
        }

        let parsed;
        try {
            parsed = JSON.parse(raw);
        } catch {
            throw new Error("Invalid moderation response");
        }

        const approved = parsed.approved !== false;

        return {
            approved,
            reason: approved
                ? null
                : parsed.reason || "Potentially harmful content",
        };
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }

        console.error("Groq moderation failed:", error.message);

        // Fail closed: never save an unmoderated message.
        throw new ApiError(503, "Chat moderation is temporarily unavailable");
    }
};
