
import mongoose from "mongoose";

const matchSchema = new mongoose.Schema(
    {
        matchId: {
            type: String,
            required: [true, "Match ID is required"],
            unique: true,
            trim: true,
            minlength: 1
        },

        teamA: {
            type: String,
            required: [true, "Team A is required"],
            trim: true
        },

        teamB: {
            type: String,
            required: [true, "Team B is required"],
            trim: true
        },

        status: {
            type: String,
            enum: {
                values: ["upcoming", "live", "completed"],
                message: "Invalid match status"
            },
            default: "upcoming",
            required: true
        },

        currentInnings: {
            type: Number,
            default: 0,
            min: [0, "Current innings cannot be negative"],
            validate: {
                validator: Number.isInteger,
                message: "Current innings must be an integer"
            }
        },

        totalOvers: {
            type: Number,
            required: [true, "Total overs is required"],
            min: [1, "Total overs must be at least 1"],
            validate: {
                validator: Number.isInteger,
                message: "Total overs must be an integer"
            }
        }
    },
    {
        timestamps: true
    }
);

// Index for efficient match listing by status
matchSchema.index({ status: 1, createdAt: -1 });

export const Match = mongoose.model("Match", matchSchema);
