const random = (min, max) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

export const generateDelivery = ({
    batter,
    bowler,
    over,
    ballInOver
}) => {
    const outcomes = [
        { runs: 0, probability: 30 },
        { runs: 1, probability: 30 },
        { runs: 2, probability: 10 },
        { runs: 3, probability: 2 },
        { runs: 4, probability: 15 },
        { runs: 6, probability: 8 },
        { wicket: true, probability: 5 }
    ];

    const total = outcomes.reduce(
        (sum, outcome) => sum + outcome.probability,
        0
    );

    let selection = random(1, total);

    const outcome = outcomes.find((item) => {
        selection -= item.probability;
        return selection <= 0;
    });

    const isWide = !outcome.wicket && Math.random() < 0.025;
    const isNoBall = !outcome.wicket && !isWide && Math.random() < 0.02;

    const extrasType = isWide ? "wide" : isNoBall ? "no-ball" : null;
    const extrasRuns = isWide || isNoBall ? 1 : 0;

    const batterRuns = outcome.wicket ? 0 : outcome.runs;

    const isLegalDelivery = !isWide && !isNoBall;

    const totalRuns = batterRuns + extrasRuns;

    return {
        over,
        ballInOver,
        batter,
        bowler,

        runs: {
            batter: batterRuns,
            extras: extrasRuns,
            total: totalRuns
        },

        extras: {
            type: extrasType,
            runs: extrasRuns
        },

        isLegalDelivery,
        isWicket: Boolean(outcome.wicket),

        wicket: outcome.wicket
            ? {
                playerOut: batter,
                kind: "bowled"
            }
            : {
                playerOut: null,
                kind: null
            }
    };
};