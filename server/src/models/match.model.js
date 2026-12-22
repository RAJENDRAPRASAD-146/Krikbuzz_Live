
import mongoose from "mongoose";

const interruptionSchema = new mongoose.Schema(
    {
        reason: {
            type: String,
            required: true,
            trim: true
        },

        startedAt: {
            type: Date,
            required: true,
            default: Date.now
        },

        expectedResumeAt: {
            type: Date,
            default: null
        },

        resumedAt: {
            type: Date,
            default: null
        },

        managedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        _id: true
    }
);

const matchSchema = new mongoose.Schema(
    {
        // Unique application-level match identifier
        matchId: {
            type: String,
            required: [true, "Match ID is required"],
            unique: true,
            trim: true,
            minlength: 1
        },

        // Match teams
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

        // Match information
        matchTitle: {
            type: String,
            trim: true,
            default: ""
        },

        seriesName: {
            type: String,
            trim: true,
            default: ""
        },

        matchNumber: {
            type: String,
            trim: true,
            default: ""
        },

        format: {
            type: String,
            enum: {
                values: ["T10", "T20", "ODI", "TEST"],
                message: "Invalid match format"
            },
            required: true
        },

        // Scheduled match timing
        scheduledStartTime: {
            type: Date,
            required: [true, "Scheduled start time is required"]
        },

        timeZone: {
            type: String,
            default: "Asia/Kolkata",
            trim: true
        },

        actualStartTime: {
            type: Date,
            default: null
        },

        actualEndTime: {
            type: Date,
            default: null
        },

        // Stadium and venue information
        venue: {
            name: {
                type: String,
                required: [true, "Venue name is required"],
                trim: true
            },

            city: {
                type: String,
                required: [true, "Venue city is required"],
                trim: true
            },

            country: {
                type: String,
                required: [true, "Venue country is required"],
                trim: true
            }
        },

        // Match lifecycle
        status: {
            type: String,
            enum: {
                values: [
                    "upcoming",
                    "live",
                    "interrupted",
                    "completed",
                    "abandoned"
                ],
                message: "Invalid match status"
            },
            default: "upcoming",
            required: true
        },

        // Innings and overs
        currentInnings: {
            type: Number,
            default: 0,
            min: 0,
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
        },

        // Toss information
        toss: {
            winner: {
                type: String,
                enum: ["teamA", "teamB", null],
                default: null
            },

            decision: {
                type: String,
                enum: ["bat", "bowl", null],
                default: null
            }
        },
        lastBallSeq: {
                type: Number,
                default: 0,
                min: 0
        },

        // Interruption management
        interruptions: {
            type: [interruptionSchema],
            default: []
        },

        // Admin who created the match
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Efficient match listing
matchSchema.index({ status: 1, scheduledStartTime: 1 });



export const Match = mongoose.model("Match", matchSchema);
