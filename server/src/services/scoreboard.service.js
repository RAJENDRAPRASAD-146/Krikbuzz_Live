
export const calculateInningsScoreboard = (balls, innings) => {
    const inningsBalls = balls.filter(
        (ball) => ball.innings === innings
    );

    let totalRuns = 0;
    let wickets = 0;
    let legalBalls = 0;
    let totalExtras = 0;

    for (const ball of inningsBalls) {
        totalRuns += ball.runs.total;

        if (ball.isWicket) {
            wickets++;
        }

        if (ball.isLegalDelivery) {
            legalBalls++;
        }

        totalExtras += ball.runs.extras;
    }

    // Convert legal deliveries into cricket overs.
    const completedOvers = Math.floor(legalBalls / 6);
    const remainingBalls = legalBalls % 6;

    const overs = `${completedOvers}.${remainingBalls}`;

    // Run rate = Total runs / Overs completed.
    const runRate =
        legalBalls > 0
            ? Number((totalRuns / (legalBalls / 6)).toFixed(2))
            : 0;

    return {
        innings,
        runs: totalRuns,
        wickets,
        overs,
        legalBalls,
        extras: totalExtras,
        runRate
    };
};

export const calculateMatchScoreboard = (balls) => {
    return {
        innings1: calculateInningsScoreboard(balls, 1),
        innings2: calculateInningsScoreboard(balls, 2)
    };
};
