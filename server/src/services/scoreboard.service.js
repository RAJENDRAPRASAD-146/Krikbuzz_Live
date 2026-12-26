
const formatOvers = (balls) => {
  const completed = Math.floor(balls / 6);
  const remaining = balls % 6;

  if (remaining === 0) {
    return completed;
  }

  return Number(`${completed}.${remaining}`);
};

const calculateBattingStats = (inningsBalls) => {
  const batters = {};

  let cumulativeRuns = 0;
  const fallOfWickets = [];

  for (const ball of inningsBalls) {
    cumulativeRuns += ball.runs.total;

    const b = ball.batter;
    if (!batters[b]) {
      batters[b] = {
        name: b,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        dismissed: false,
        dismissal: null,
      };
    }

    const stats = batters[b];

    stats.runs += ball.runs.batter;

    if (ball.isLegalDelivery) {
      stats.balls += 1;
    }

    if (ball.runs.batter === 4) {
      stats.fours += 1;
    }

    if (ball.runs.batter === 6) {
      stats.sixes += 1;
    }

    if (
      ball.isWicket &&
      ball.wicket.playerOut === b &&
      !stats.dismissed
    ) {
      stats.dismissed = true;
      stats.dismissal = {
        kind: ball.wicket.kind || "out",
        bowler: ball.bowler,
        fielder: null,
      };

      fallOfWickets.push({
        wicket: fallOfWickets.length + 1,
        batter: b,
        over: ball.over,
        score: `${cumulativeRuns}/${fallOfWickets.length + 1}`,
      });
    }
  }

  const batting = Object.values(batters).map((s) => ({
    name: s.name,
    runs: s.runs,
    balls: s.balls,
    fours: s.fours,
    sixes: s.sixes,
    strikeRate:
      s.balls > 0
        ? Number(((s.runs / s.balls) * 100).toFixed(2))
        : 0,
    status: s.dismissed ? "out" : "not out",
    dismissal: s.dismissal,
  }));

  return { batting, fallOfWickets };
};

const calculateBowlingStats = (inningsBalls) => {
  const bowlers = {};
  const overRuns = {};

  for (const ball of inningsBalls) {
    const b = ball.bowler;
    if (!bowlers[b]) {
      bowlers[b] = {
        name: b,
        balls: 0,
        runs: 0,
        wickets: 0,
        wides: 0,
        noBalls: 0,
      };
    }

    const stats = bowlers[b];
    stats.balls += 1;

    // Runs that count against the bowler: batter runs + wide/no-ball extras.
    const againstBowler =
      ball.runs.batter +
      (ball.extras.type === "wide" || ball.extras.type === "no-ball"
        ? ball.runs.extras
        : 0);

    stats.runs += againstBowler;

    if (ball.extras.type === "wide") {
      stats.wides += 1;
    }

    if (ball.extras.type === "no-ball") {
      stats.noBalls += 1;
    }

    if (ball.isWicket && ball.bowler === b) {
      stats.wickets += 1;
    }

    const overKey = `${b}-${ball.innings}-${ball.over}`;
    if (!overRuns[overKey]) {
      overRuns[overKey] = 0;
    }
    overRuns[overKey] += ball.runs.total;
  }

  const bowling = Object.values(bowlers).map((s) => {
    const overs = formatOvers(s.balls);

    let maidens = 0;
    for (const [key, runs] of Object.entries(overRuns)) {
      const [bowlerName] = key.split("-");
      if (bowlerName === s.name && runs === 0) {
        maidens += 1;
      }
    }

    const economy =
      s.balls > 0 ? Number((s.runs / (s.balls / 6)).toFixed(2)) : 0;

    return {
      name: s.name,
      overs,
      maidens,
      runs: s.runs,
      wickets: s.wickets,
      wides: s.wides,
      noBalls: s.noBalls,
      economy,
    };
  });

  return bowling;
};

export const calculateInningsDetail = (inningsBalls, innings) => {
  let totalRuns = 0;
  let wickets = 0;
  let legalBalls = 0;
  let totalExtras = 0;
  let wides = 0;
  let noBalls = 0;
  let byes = 0;
  let legByes = 0;

  for (const ball of inningsBalls) {
    totalRuns += ball.runs.total;

    if (ball.isWicket) {
      wickets += 1;
    }

    if (ball.isLegalDelivery) {
      legalBalls += 1;
    }

    totalExtras += ball.runs.extras;

    if (ball.extras.type === "wide") {
      wides += 1;
    } else if (ball.extras.type === "no-ball") {
      noBalls += 1;
    } else if (ball.extras.type === "bye") {
      byes += 1;
    } else if (ball.extras.type === "leg-bye") {
      legByes += 1;
    }
  }

  const completedOvers = Math.floor(legalBalls / 6);
  const remainingBalls = legalBalls % 6;
  const overs = formatOvers(legalBalls);

  const runRate =
    legalBalls > 0 ? Number((totalRuns / (legalBalls / 6)).toFixed(2)) : 0;

  const { batting, fallOfWickets } = calculateBattingStats(inningsBalls);
  const bowling = calculateBowlingStats(inningsBalls);

  return {
    innings,
    runs: totalRuns,
    wickets,
    overs,
    legalBalls,
    extras: totalExtras,
    runRate,
    wides,
    noBalls,
    byes,
    legByes,
    batting,
    bowling,
    fallOfWickets,
  };
};

export const calculateMatchScorecard = (balls) => {
  const innings1Balls = balls.filter((ball) => ball.innings === 1);
  const innings2Balls = balls.filter((ball) => ball.innings === 2);

  return {
    innings1: innings1Balls.length
      ? calculateInningsDetail(innings1Balls, 1)
      : null,
    innings2: innings2Balls.length
      ? calculateInningsDetail(innings2Balls, 2)
      : null,
  };
};

export const calculateInningsScoreboard = (balls, innings) => {
  const inningsBalls = balls.filter((ball) => ball.innings === innings);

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

  const completedOvers = Math.floor(legalBalls / 6);
  const remainingBalls = legalBalls % 6;

  const overs = `${completedOvers}.${remainingBalls}`;

  const runRate =
    legalBalls > 0 ? Number((totalRuns / (legalBalls / 6)).toFixed(2)) : 0;

  return {
    innings,
    runs: totalRuns,
    wickets,
    overs,
    legalBalls,
    extras: totalExtras,
    runRate,
  };
};

export const calculateMatchScoreboard = (balls) => {
  return {
    innings1: calculateInningsScoreboard(balls, 1),
    innings2: calculateInningsScoreboard(balls, 2),
  };
};
