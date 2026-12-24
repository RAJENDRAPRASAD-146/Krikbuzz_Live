import { Match } from "../models/match.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

import {
    startSimulation,
    pauseSimulation,
    stopSimulation
} from "../services/simulation.service.js";

import { generateDelivery } from "../services/simulation-generator.service.js";

import {
    persistSimulatedDelivery
} from "../services/simulation-delivery.service.js";


export const startMatchSimulation = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const match = await Match.findOne({ matchId: id });

    if (!match) {
        throw new ApiError(404, "Match not found");
    }

    if (match.status !== "live") {
        throw new ApiError(409, "Only live matches can be simulated");
    }

    const simulationState = {
        innings: match.currentInnings,
        over: 0,
        ballInOver: 1,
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
                simulationState.over++;
                simulationState.ballInOver = 1;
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