
import { ApiError } from "../utils/ApiError.js";

// Store timestamps for each authenticated user.
const userMessageTimestamps = new Map();

const WINDOW_MS = 10 * 1000;
const MAX_MESSAGES = 5;

let requestCount = 0;

export const chatRateLimit = (req, res, next) => {
    const userId = req.user._id.toString();
    const currentTime = Date.now();

    // Get the user's previous message timestamps.
    const timestamps = userMessageTimestamps.get(userId) || [];

    // Keep only timestamps within the last 10 seconds.
    const recentTimestamps = timestamps.filter(
        timestamp => currentTime - timestamp < WINDOW_MS
    );

    // Reject if the user has already sent 5 messages.
    if (recentTimestamps.length >= MAX_MESSAGES) {
        const retryAfter = Math.ceil(
            (recentTimestamps[0] + WINDOW_MS - currentTime) / 1000
        );

        res.set("Retry-After", String(retryAfter));

        return next(
            new ApiError(
                429,
                "Too many chat messages. Please try again later."
            )
        );
    }

    // Record this message attempt.
    recentTimestamps.push(currentTime);

    userMessageTimestamps.set(userId, recentTimestamps);

    // Periodically remove inactive users to prevent memory growth.
    requestCount++;

    if (requestCount % 1000 === 0) {
        for (const [id, userTimestamps] of userMessageTimestamps) {
            const activeTimestamps = userTimestamps.filter(
                timestamp => currentTime - timestamp < WINDOW_MS
            );

            if (activeTimestamps.length === 0) {
                userMessageTimestamps.delete(id);
            } else {
                userMessageTimestamps.set(id, activeTimestamps);
            }
        }
    }

    return next();
};
