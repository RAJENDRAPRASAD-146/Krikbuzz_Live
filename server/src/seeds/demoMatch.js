
import { Match } from "../models/match.model.js";

export const seedDemoMatch = async () => {
    try {
        const demoMatch = await Match.findOneAndUpdate(
            { matchId: "demo" },

            {
                // Keep the demo match live.
                $set: {
                    status: "live"
                },

                // Ensure the first innings is initialized.
                $max: {
                    currentInnings: 1
                },

                // Insert these fields only if the match is new.
                $setOnInsert: {
                    matchId: "demo",
                    teamA: "India",
                    teamB: "Australia",
                    totalOvers: 20
                }
            },

            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        console.log("Demo match is ready:", demoMatch.matchId);

        return demoMatch;
    } catch (error) {
        console.error("Failed to initialize demo match:", error);
        throw error;
    }
};
