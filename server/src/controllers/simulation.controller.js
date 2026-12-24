import { Match } from "../models/match.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

import {
    startSimulation,
    restartSimulation,
    pauseSimulation,
    stopSimulation
} from "../services/simulation.service.js";

import { generateDelivery } from "../services/simulation-generator.service.js";

import {
    persistSimulatedDelivery
} from "../services/simulation-delivery.service.js";
import { evaluateOverPredictions } from "../services/prediction.service.js";
import { Ball } from "../models/ball.model.js";


export const startMatchSimulation = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const match = await Match.findOne({ matchId: id });

    if (!match) {
        throw new ApiError(404, "Match not found");
    }

    if (match.status !== "live") {
        throw new ApiError(409, "Only live matches can be simulated");
    }

    const existingBalls = await Ball.find({
    matchId: id,
    innings: match.currentInnings
}).select("isLegalDelivery").lean();

const legalBalls = existingBalls.filter(
    (ball) => ball.isLegalDelivery
).length;

const simulationState = {
    innings: match.currentInnings,
    over: Math.floor(legalBalls / 6),
    ballInOver: (legalBalls % 6) + 1,
    batter: "Batter 1",
    bowler: "Bowler 1"
};

    const started = startSimulation(id, async () => {
        const currentMatch = await Match.findOne({ matchId: id });

        if (!currentMatch) {
            stopSimulation(id);
            return;
        }

        if (currentMatch.status === "interrupted") {
            pauseSimulation(id);
            return;
        }

        if (currentMatch.status !== "live") {
            stopSimulation(id);
            return;
        }

        const delivery = generateDelivery(simulationState);

        await persistSimulatedDelivery({
            matchId: id,
            innings: simulationState.innings,
            delivery
        });

        if (delivery.isLegalDelivery) {
    simulationState.ballInOver++;

    if (simulationState.ballInOver > 6) {
    await evaluateOverPredictions(
        id,
        simulationState.innings,
        simulationState.over
    );

    simulationState.over++;
    simulationState.ballInOver = 1;

    if (
        currentMatch.format !== "TEST" &&
        simulationState.over >= currentMatch.totalOvers
    ) {
        pauseSimulation(id);
        console.log(
            `Innings ${simulationState.innings} completed. Waiting for Admin.`
        );
        return;
    }
}
    }
    });

    if (!started) {
        throw new ApiError(409, "Simulation is already running");
    }

    res.status(200).json({
        success: true,
        message: "Match simulation started successfully",
        data: {
            matchId: id,
            status: "running"
        }
    });
});

export const startNextInningsSimulation = asyncHandler(
    async (req, res) => {
        const { id } = req.params;

        const match = await Match.findOne({ matchId: id });

        if (!match) {
            throw new ApiError(404, "Match not found");
        }

        if (match.status !== "live") {
            throw new ApiError(409, "Match must be live");
        }

        if (match.format === "TEST") {
            throw new ApiError(
                400,
                "Test innings advancement requires manual innings-completion handling"
            );
        }

        if (match.currentInnings !== 1) {
            throw new ApiError(
                409,
                "Next innings is not available"
            );
        }

        const legalBalls = await Ball.countDocuments({
            matchId: id,
            innings: 1,
            isLegalDelivery: true
        });

        if (legalBalls < match.totalOvers * 6) {
            throw new ApiError(
                409,
                "Previous innings is not completed"
            );
        }

        const updatedMatch = await Match.findOneAndUpdate(
            {
                matchId: id,
                status: "live",
                currentInnings: 1
            },
            {
                $set: { currentInnings: 2 }
            },
            { new: true }
        );

        if (!updatedMatch) {
            throw new ApiError(
                409,
                "Unable to start the next innings"
            );
        }

        const simulationState = {
            innings: 2,
            over: 0,
            ballInOver: 1,
            batter: "Batter 1",
            bowler: "Bowler 1"
        };

        const runDelivery = async () => {
            const currentMatch = await Match.findOne({
                matchId: id
            });

            if (!currentMatch || currentMatch.status !== "live") {
                stopSimulation(id);
                return;
            }

            const delivery = generateDelivery(simulationState);

            await persistSimulatedDelivery({
                matchId: id,
                innings: 2,
                delivery
            });

            if (delivery.isLegalDelivery) {
                simulationState.ballInOver++;

                if (simulationState.ballInOver > 6) {
                    await evaluateOverPredictions(
                        id,
                        2,
                        simulationState.over
                    );

                    simulationState.over++;
                    simulationState.ballInOver = 1;

                    if (
                        simulationState.over >= currentMatch.totalOvers
                    ) {
                        pauseSimulation(id);
                    }
                }
            }
        };

        const resumed = restartSimulation(id, runDelivery);

        if (!resumed) {
            throw new ApiError(
                409,
                "No paused simulation found for this match"
            );
        }

        res.status(200).json({
            success: true,
            message: "Second innings simulation started",
            data: {
                matchId: id,
                currentInnings: 2,
                status: "running"
            }
        });
    }
);