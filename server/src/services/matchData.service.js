
import { Ball } from "../models/ball.model.js";
import { Match } from "../models/match.model.js";
import {
    calculateMatchScoreboard
} from "./scoreboard.service.js";

export const getMatchDataForAI = async (matchId) => {
    const match = await Match.findOne({ matchId })
        .select("matchId status lastBallSeq")
        .lean();

    if (!match) {
        return null;
    }

    // Retrieve every stored delivery in sequence order.
    const balls = await Ball.find({ matchId })
        .sort({ seq: 1 })
        .lean();

    const scoreboard = calculateMatchScoreboard(balls);

    const batterStats = new Map();
    const bowlerStats = new Map();
    const overStats = new Map();

    const wickets = [];
    const extrasBreakdown = {
        wide: 0,
        "no-ball": 0,
        bye: 0,
        "leg-bye": 0,
        penalty: 0
    };

    for (const ball of balls) {
        const innings = ball.innings;

        // -----------------------------
        // Batter statistics
        // -----------------------------

        const batterKey = `${innings}-${ball.batter}`;

        if (!batterStats.has(batterKey)) {
            batterStats.set(batterKey, {
                innings,
                batter: ball.batter,
                runs: 0,
                ballsFaced: 0,
                fours: 0,
                sixes: 0
            });
        }

        const batter = batterStats.get(batterKey);

        batter.runs += ball.runs.batter;

        // Wides do not count as balls faced.
        if (ball.extras?.type !== "wide") {
            batter.ballsFaced++;
        }

        if (ball.runs.batter === 4) {
            batter.fours++;
        }

        if (ball.runs.batter === 6) {
            batter.sixes++;
        }

        // -----------------------------
        // Bowler statistics
        // -----------------------------

        const bowlerKey = `${innings}-${ball.bowler}`;

        if (!bowlerStats.has(bowlerKey)) {
            bowlerStats.set(bowlerKey, {
                innings,
                bowler: ball.bowler,
                runsConceded: 0,
                legalBalls: 0,
                wicketsRecorded: 0
            });
        }

        const bowler = bowlerStats.get(bowlerKey);

        // Byes, leg-byes and penalty runs are not
        // charged to the bowler.
        const extrasType = ball.extras?.type;

        const excludedExtras = [
            "bye",
            "leg-bye",
            "penalty"
        ];

        const runsChargedToBowler =
            ball.runs.total -
            (
                excludedExtras.includes(extrasType)
                    ? ball.runs.extras
                    : 0
            );

        bowler.runsConceded += runsChargedToBowler;

        if (ball.isLegalDelivery) {
            bowler.legalBalls++;
        }

        if (ball.isWicket) {
            bowler.wicketsRecorded++;
        }

        // -----------------------------
        // Over statistics
        // -----------------------------

        const overKey = `${innings}-${ball.over}`;

        if (!overStats.has(overKey)) {
            overStats.set(overKey, {
                innings,
                over: ball.over,
                runs: 0,
                wickets: 0,
                legalBalls: 0,
                deliveries: []
            });
        }

        const over = overStats.get(overKey);

        over.runs += ball.runs.total;

        if (ball.isWicket) {
            over.wickets++;
        }

        if (ball.isLegalDelivery) {
            over.legalBalls++;
        }

        over.deliveries.push({
            seq: ball.seq,
            ballInOver: ball.ballInOver,
            batter: ball.batter,
            bowler: ball.bowler,
            batterRuns: ball.runs.batter,
            extras: ball.runs.extras,
            totalRuns: ball.runs.total,
            extrasType: ball.extras?.type ?? null,
            isLegalDelivery: ball.isLegalDelivery,
            isWicket: ball.isWicket,
            wicket: ball.isWicket ? ball.wicket : null
        });

        // -----------------------------
        // Wicket details
        // -----------------------------

        if (ball.isWicket) {
            wickets.push({
                innings,
                over: ball.over,
                ballInOver: ball.ballInOver,
                seq: ball.seq,
                playerOut: ball.wicket?.playerOut ?? null,
                dismissalType: ball.wicket?.kind ?? null,
                batter: ball.batter,
                bowler: ball.bowler
            });
        }

        // -----------------------------
        // Extras breakdown
        // -----------------------------

        if (extrasType && extrasBreakdown[extrasType] !== undefined) {
            extrasBreakdown[extrasType] += ball.runs.extras;
        }
    }

    const batters = Array.from(batterStats.values());
    const bowlers = Array.from(bowlerStats.values());
    const overs = Array.from(overStats.values());

    // Sort statistics for easier question answering.
    batters.sort((a, b) => b.runs - a.runs);

    bowlers.sort(
        (a, b) =>
            b.wicketsRecorded - a.wicketsRecorded ||
            a.runsConceded - b.runsConceded
    );

    overs.sort(
        (a, b) =>
            a.innings - b.innings ||
            a.over - b.over
    );

    // Highest run scorer in each innings.
    const topScorers = [1, 2].map((innings) => {
        const inningsBatters = batters.filter(
            (batter) => batter.innings === innings
        );

        return {
            innings,
            topScorers: inningsBatters.length
                ? inningsBatters.filter(
                    (batter) =>
                        batter.runs === inningsBatters[0].runs
                )
                : []
        };
    });

    return {
        match: {
            matchId: match.matchId,
            status: match.status,
            lastBallSeq: match.lastBallSeq
        },

        scoreboard,

        battingStatistics: batters,

        bowlingStatistics: bowlers,

        topScorers,

        overSummaries: overs,

        wickets,

        extrasBreakdown,

        recentDeliveries: balls.slice(-12).map((ball) => ({
            seq: ball.seq,
            innings: ball.innings,
            over: ball.over,
            ballInOver: ball.ballInOver,
            batter: ball.batter,
            bowler: ball.bowler,
            runs: ball.runs,
            extras: ball.extras,
            isLegalDelivery: ball.isLegalDelivery,
            isWicket: ball.isWicket,
            wicket: ball.wicket
        })),

        // Complete history, not just recent deliveries.
        allDeliveries: balls.map((ball) => ({
            seq: ball.seq,
            innings: ball.innings,
            over: ball.over,
            ballInOver: ball.ballInOver,
            batter: ball.batter,
            bowler: ball.bowler,
            runs: ball.runs,
            extras: ball.extras,
            isLegalDelivery: ball.isLegalDelivery,
            isWicket: ball.isWicket,
            wicket: ball.wicket,
            timestamp: ball.timestamp
        })),

        totalStoredBalls: balls.length
    };
};
