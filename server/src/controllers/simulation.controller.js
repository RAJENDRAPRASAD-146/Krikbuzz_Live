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
import { calculateMatchResult } from "../services/match-result.service.js";


export const startMatchSimulation = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const match = await Match.findOne({ matchId: id });

    if (!match) {
        throw new ApiError(404, "Match not found");
    }

    if (match.status !== "live") {
        throw new ApiError(409, "Only live matches can be simulated");
    }

    if (![1, 2].includes(match.currentInnings)) {
        throw new ApiError(
            409,
            "Match innings must be initialized to 1 or 2 before simulation"
        );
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
        striker: "Batter 1",
        nonStriker: "Batter 2",
        nextBatterIndex: 3,
        bowler: "Bowler 1",
        bowlerIndex: 1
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

        const delivery = generateDelivery({
            ...simulationState,
            batter: simulationState.striker,
            bowler: simulationState.bowler
        });

        await persistSimulatedDelivery({
            matchId: id,
            innings: simulationState.innings,
            delivery
        });

        // Strike rotation: swap ends on odd runs off the bat.
        if (
            delivery.isLegalDelivery &&
            delivery.runs.batter % 2 === 1
        ) {
            const temp = simulationState.striker;
            simulationState.striker = simulationState.nonStriker;
            simulationState.nonStriker = temp;
        }

        // New batter comes in at the striker's end when a wicket falls.
        if (delivery.isWicket) {
            const dismissed = delivery.wicket.playerOut || simulationState.striker;

            if (dismissed === simulationState.striker) {
                simulationState.striker = `Batter ${simulationState.nextBatterIndex}`;
                simulationState.nextBatterIndex += 1;
            } else if (dismissed === simulationState.nonStriker) {
                simulationState.nonStriker = `Batter ${simulationState.nextBatterIndex}`;
                simulationState.nextBatterIndex += 1;
            }
        }

        if (simulationState.innings === 1) {
    const wickets = await Ball.countDocuments({
        matchId: id,
        innings: 1,
        isWicket: true
    });

    if (wickets >= 10) {
        await evaluateOverPredictions(
            id,
            1,
            simulationState.over
        );

        pauseSimulation(id);

        console.log(
            "First innings ended all out. Waiting for Admin."
        );

        return;
    }
}

        if (delivery.isLegalDelivery) {
    simulationState.ballInOver++;

    if (simulationState.ballInOver > 6) {
        // End of over: batters swap ends and the bowler changes.
        const temp = simulationState.striker;
        simulationState.striker = simulationState.nonStriker;
        simulationState.nonStriker = temp;

        // Over is complete: change the bowler for the next over.
        simulationState.bowlerIndex =
            simulationState.bowlerIndex === 1 ? 2 : 1;

        simulationState.bowler = `Bowler ${simulationState.bowlerIndex}`;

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

        if (match.currentInnings !== 1) {
            throw new ApiError(
                409,
                "Next innings is not available"
            );
        }

        const [legalBalls, wickets] = await Promise.all([
    Ball.countDocuments({
        matchId: id,
        innings: 1,
        isLegalDelivery: true
    }),
    Ball.countDocuments({
        matchId: id,
        innings: 1,
        isWicket: true
    })
]);

const inningsCompleted =
    legalBalls >= match.totalOvers * 6 || wickets >= 10;

if (!inningsCompleted) {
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
            striker: "Batter 1",
            nonStriker: "Batter 2",
            nextBatterIndex: 3,
            bowler: "Bowler 1",
            bowlerIndex: 1
        };

        const runDelivery = async () => {
            const currentMatch = await Match.findOne({
                matchId: id
            });

            if (!currentMatch || currentMatch.status !== "live") {
                stopSimulation(id);
                return;
            }

            const delivery = generateDelivery({
                ...simulationState,
                batter: simulationState.striker,
                bowler: simulationState.bowler
            });

            await persistSimulatedDelivery({
                matchId: id,
                innings: 2,
                delivery
            });

            // Strike rotation: swap ends on odd runs off the bat.
            if (
                delivery.isLegalDelivery &&
                delivery.runs.batter % 2 === 1
            ) {
                const temp = simulationState.striker;
                simulationState.striker = simulationState.nonStriker;
                simulationState.nonStriker = temp;
            }

            // New batter comes in at the striker's end when a wicket falls.
            if (delivery.isWicket) {
                const dismissed = delivery.wicket.playerOut || simulationState.striker;

                if (dismissed === simulationState.striker) {
                    simulationState.striker = `Batter ${simulationState.nextBatterIndex}`;
                    simulationState.nextBatterIndex += 1;
                } else if (dismissed === simulationState.nonStriker) {
                    simulationState.nonStriker = `Batter ${simulationState.nextBatterIndex}`;
                    simulationState.nextBatterIndex += 1;
                }
            }

            const inningsScores = await Ball.aggregate([
    {
        $match: {
            matchId: id,
            innings: { $in: [1, 2] }
        }
    },
    {
        $group: {
            _id: "$innings",
            runs: { $sum: "$runs.total" },
            wickets: {
                $sum: { $cond: ["$isWicket", 1, 0] }
            }
        }
    }
]);

const firstInnings = inningsScores.find(
    (score) => score._id === 1
);

const secondInnings = inningsScores.find(
    (score) => score._id === 2
);

const target = (firstInnings?.runs || 0) + 1;
const chaseCompleted =
    (secondInnings?.runs || 0) >= target ||
    (secondInnings?.wickets || 0) >= 10;

if (chaseCompleted) {
    await evaluateOverPredictions(
        id,
        2,
        simulationState.over
    );

    await calculateMatchResult(id);

    stopSimulation(id);
    return;
}

            if (delivery.isLegalDelivery) {
                simulationState.ballInOver++;

                if (simulationState.ballInOver > 6) {
                    // End of over: batters swap ends and the bowler changes.
                    const temp = simulationState.striker;
                    simulationState.striker = simulationState.nonStriker;
                    simulationState.nonStriker = temp;

                    simulationState.bowlerIndex =
                        simulationState.bowlerIndex === 1 ? 2 : 1;

                    simulationState.bowler = `Bowler ${simulationState.bowlerIndex}`;

                    await evaluateOverPredictions(
                        id,
                        2,
                        simulationState.over
                    );

                    simulationState.over++;
                    simulationState.ballInOver = 1;

                    if (simulationState.over >= currentMatch.totalOvers) {
    const inningsScores = await Ball.aggregate([
        {
            $match: {
                matchId: id,
                innings: { $in: [1, 2] }
            }
        },
        {
            $group: {
                _id: "$innings",
                totalRuns: { $sum: "$runs.total" }
            }
        }
    ]);

    const firstInningsRuns =
        inningsScores.find((score) => score._id === 1)?.totalRuns || 0;

    const secondInningsRuns =
        inningsScores.find((score) => score._id === 2)?.totalRuns || 0;

    await Match.findOneAndUpdate(
        { matchId: id, status: "live", currentInnings: 2 },
        {
            $set: {
                status: "completed",
                actualEndTime: new Date()
            }
        }
    );

    stopSimulation(id);

    console.log(
        `Match ${id} completed. Score: ${firstInningsRuns}/${secondInningsRuns}`
    );
}
                }
            }
        };

       const resumed = restartSimulation(id, runDelivery);

if (!resumed) {
    await Match.findOneAndUpdate(
        {
            matchId: id,
            status: "live",
            currentInnings: 2
        },
        {
            $set: { currentInnings: 1 }
        }
    );

    throw new ApiError(
        409,
        "No paused simulation found. Innings update rolled back."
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