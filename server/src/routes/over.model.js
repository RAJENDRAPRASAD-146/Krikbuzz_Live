
import mongoose from "mongoose";

const overSchema = new mongoose.Schema(
    {
        matchId: {
            type: String,
            required: true,
            trim: true
        },

        innings: {
            type: Number,
            required: true,
            enum: [1, 2]
        },

        over: {
            type: Number,
            required: true,
            min: 0
        },

        isLocked: {
            type: Boolean,
            default: false
        },

        predictionCount: {
            type: Number,
            default: 0,
            min: 0
        },

        startedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// One over-state document per match, innings and over
overSchema.index(
    {
        matchId: 1,
        innings: 1,
        over: 1
    },
    {
        unique: true
    }
);

export const Over = mongoose.model("Over", overSchema);
