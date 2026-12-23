
import { Chat } from "../models/chat.model.js";
import { Match } from "../models/match.model.js";
import { moderateChatMessage } from "../services/moderation.service.js";

import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const sendChatMessage = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { text } = req.body;

    // 1. Find match
    const match = await Match.findOne({
        matchId: id
    });

    if (!match) {
        throw new ApiError(404, "Match not found");
    }

    // AI moderation
    const moderationResult = await moderateChatMessage(text);

    if (!moderationResult.approved) {
        throw new ApiError(
            422,
            "Your message was rejected by chat moderation"
        );
    }
    // 2. Create chat message
    const chatMessage = await Chat.create({
        match: match._id,
        matchId: id,
        user: req.user._id,
        message: text
    });

    // 3. Populate sender information
    const populatedMessage = await Chat.findById(chatMessage._id)
        .populate("user", "name");

    // Broadcast approved and saved message to match subscribers.
    broadcastChatToMatch(id, populatedMessage);

    return res.status(201).json({
        success: true,
        message: "Chat message sent successfully",
        data: populatedMessage
    });
});

