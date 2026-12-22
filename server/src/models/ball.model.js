
import mongoose from "mongoose";

const ballSchema = new mongoose.Schema(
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

        // Unique, increasing delivery sequence per match
        seq: {
            type: Number,
            required: true,
            min: 1
        },

        innings: {
            type: Number,
            required: true,
            enum: [1, 2]
        },

        // Zero-based over index: 0 means first over
        over: {
            type: Number,
            required: true,
            min: 0
        },

        // Delivery number within the over
        ballInOver: {
            type: Number,
            required: true,
            min: 1
        },

        batter: {
            type: String,
            required: true,
            trim: true
        },

        bowler: {
            type: String,
            required: true,
            trim: true
        },

        runs: {
            batter: {
                type: Number,
                default: 0,
                min: 0
            },

            extras: {
                type: Number,
                default: 0,
                min: 0
            },

            total: {
                type: Number,
                required: true,
                min: 0
            }
        },

        extras: {
            type: {
                type: String,
                enum: ["wide", "no-ball", "bye", "leg-bye", "penalty", null],
                default: null
            },
            runs: {
                type: Number,
                default: 0,
                min: 0
            }
        },

        isLegalDelivery: {
            type: Boolean,
            required: true
        },

        isWicket: {
            type: Boolean,
            default: false
        },

        wicket: {
            playerOut: {
                type: String,
                default: null
            },
            kind: {
                type: String,
                default: null
            }
        },

        timestamp: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

// A delivery sequence must be unique within a match.
ballSchema.index(
    { matchId: 1, seq: 1 },
    { unique: true }
);

// Efficient retrieval of innings deliveries in order.
ballSchema.index(
    { matchId: 1, innings: 1, seq: 1 }
);

export const Ball = mongoose.model("Ball", ballSchema);
