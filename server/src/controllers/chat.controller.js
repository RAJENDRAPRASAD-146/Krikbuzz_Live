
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


export const getChatHistory = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const limit = Number(req.query.limit) || 20;
    const { before } = req.query;

    const match = await Match.findOne({
        matchId: id
    });

    if (!match) {
        throw new ApiError(404, "Match not found");
    }

    const filter = {
        matchId: id
    };

    // Fetch messages older than the cursor message.
    if (before) {
    const cursorMessage = await Chat.findOne({
        _id: before,
        matchId: id
    }).select("_id createdAt");

    if (!cursorMessage) {
        throw new ApiError(400, "Invalid chat cursor");
    }

    filter.$or = [
        {
            createdAt: {
                $lt: cursorMessage.createdAt
            }
        },
        {
            createdAt: cursorMessage.createdAt,
            _id: {
                $lt: cursorMessage._id
            }
        }
    ];
}

    const messages = await Chat.find(filter)
        .populate("user", "name")
        .sort({
            createdAt: -1,
            _id: -1
        })
        .limit(limit + 1)
        .lean();

    const hasMore = messages.length > limit;

    if (hasMore) {
        messages.pop();
    }

    return res.status(200).json({
        success: true,
        message: "Chat history fetched successfully",
        data: {
            messages,
            pagination: {
                limit,
                hasMore,
                nextCursor: hasMore
                    ? messages[messages.length - 1]._id
                    : null
            }
        }
    });
});


