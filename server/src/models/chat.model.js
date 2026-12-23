
import mongoose from "mongoose";

const chatSchema = new mongoose.Schema(
    {
        match: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Match",
            required: true
        },

        matchId: {
            type: String,
            required: true,
            trim: true
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        message: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500
        },

        moderation: {
            status: {
                type: String,
                enum: ["approved", "rejected"],
                default: "approved"
            },
            reason: {
                type: String,
                default: null
            }
        }
    },
    {
        timestamps: true
    }
);

chatSchema.index({ matchId: 1, createdAt: -1 });

chatSchema.index({ matchId: 1, user: 1, createdAt: -1 });

export const Chat = mongoose.model("Chat", chatSchema);
