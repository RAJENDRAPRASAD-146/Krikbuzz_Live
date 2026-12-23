
import mongoose from "mongoose";

const predictionSchema = new mongoose.Schema(
    {
        // Match reference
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

        // Fan who submitted the prediction
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Innings and over being predicted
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

        // Selected prediction bucket
        bucket: {
            type: String,
            required: true,
            enum: ["0-5", "6-10", "11+"]
        },

        // Actual result after the over finishes
        actualRuns: {
            type: Number,
            default: null,
            min: 0
        },

        // Points awarded
        points: {
            type: Number,
            default: 0,
            enum: [0, 3, 10]
        },

        // Prediction evaluation status
        status: {
            type: String,
            enum: ["pending", "evaluated"],
            default: "pending"
        },

        submittedAt: {
            type: Date,
            default: Date.now
        },

        evaluatedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// One prediction per fan per match, innings and over
predictionSchema.index(
    {
        matchId: 1,
        user: 1,
        innings: 1,
        over: 1
    },
    {
        unique: true
    }
);

// Useful for retrieving all predictions for an over
predictionSchema.index({
    matchId: 1,
    innings: 1,
    over: 1
});

// Useful for leaderboard queries
predictionSchema.index({
    matchId: 1,
    user: 1,
    points: -1
});

export const Prediction = mongoose.model(
    "Prediction",
    predictionSchema
);
