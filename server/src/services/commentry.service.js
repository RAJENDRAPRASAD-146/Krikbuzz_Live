
import OpenAI from "openai";

let openaiClient;

const getOpenAIClient = () => {
    if (!process.env.OPENAI_API_KEY) {
        throw new Error("OpenAI API key is not configured");
    }

    if (!openaiClient) {
        openaiClient = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY
        });
    }

    return openaiClient;
};

export const generateBallCommentary = async (ball) => {
    try {
        const openai = getOpenAIClient();

        // Only use information stored in this ball document.
        const ballData = {
            innings: ball.innings,
            over: ball.over,
            ballInOver: ball.ballInOver,
            batter: ball.batter,
            bowler: ball.bowler,
            batterRuns: ball.runs.batter,
            extras: ball.runs.extras,
            totalRuns: ball.runs.total,
            extrasType: ball.extras?.type ?? null,
            isLegalDelivery: ball.isLegalDelivery,
            isWicket: ball.isWicket,
            wicket: ball.isWicket ? ball.wicket : null
        };

        const response = await openai.chat.completions.create({
            model: "gpt-4.1-mini",
            messages: [
                {
                    role: "system",
                    content: `
You are a professional cricket commentator.

Generate exactly ONE short sentence of cricket commentary
based ONLY on the supplied ball data.

Strict rules:
1. Never invent player statistics or match information.
2. Never assume the match situation or previous events.
3. Mention only facts supported by the supplied data.
4. Correctly distinguish batter runs, extras and total runs.
5. If a wicket occurred, mention the dismissal only if its
   details are supplied.
6. Do not invent the type of dismissal.
7. Return commentary only, without headings or explanations.
8. Keep the commentary concise and natural.
                    `
                },
                {
                    role: "user",
                    content: JSON.stringify(ballData)
                }
            ],
            temperature: 0.3,
            max_tokens: 80
        });

        const commentary = response.choices[0]?.message?.content?.trim();

        if (!commentary) {
            throw new Error("Empty commentary response from OpenAI");
        }

        return commentary;

    } catch (error) {
        console.error("AI commentary generation failed:", error.message);
        return null;
    }
};
