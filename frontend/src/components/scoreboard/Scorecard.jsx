
const formatDismissal = (dismissal) => {
    if (!dismissal) return "not out";

    const { kind, bowler } = dismissal || {};

    if (!kind) return "not out";

    if (kind === "run out") return "run out";

    if (kind === "caught") {
        return `c †b ${bowler}`;
    }

    if (kind === "bowled") {
        return `b ${bowler}`;
    }

    if (kind === "lbw") {
        return `lbw b ${bowler}`;
    }

    if (kind === "stumped") {
        return `st †b ${bowler}`;
    }

    if (kind === "hit wicket") {
        return `hit wicket b ${bowler}`;
    }

    return `${kind} b ${bowler}`;
};

function BattingTable({ title, teamName, innings }) {
    if (!innings || innings.batting.length === 0) return null;

    const totalRuns = innings.batting.reduce((sum, p) => sum + p.runs, 0);
    const totalBalls = innings.batting.reduce((sum, p) => sum + p.balls, 0);
    const totalFours = innings.batting.reduce((sum, p) => sum + p.fours, 0);
    const totalSixes = innings.batting.reduce((sum, p) => sum + p.sixes, 0);

    return (
        <section className="mt-6 rounded-2xl border border-slate-700/70 bg-brand-card">
            <div className="border-b border-slate-700/50 p-4">
                <h3 className="text-lg font-bold text-white">
                    {title}
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                    {teamName} · {innings.runs}/{innings.wickets} ({innings.overs} ov)
                </p>
            </div>

            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500">
                        <th className="px-5 py-3 font-semibold">Batter</th>
                        <th className="px-5 py-3 text-center">R</th>
                        <th className="px-5 py-3 text-center">B</th>
                        <th className="px-5 py-3 text-center">4s</th>
                        <th className="px-5 py-3 text-center">6s</th>
                        <th className="px-5 py-3 text-center">SR</th>
                        <th className="px-5 py-3 font-semibold">Dismissal</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                    {innings.batting.map((player) => (
                        <tr
                            key={player.name}
                            className="transition hover:bg-slate-800/30"
                        >
                            <td className="px-5 py-3 text-sm font-medium text-white">
                                {player.name}
                            </td>
                            <td className="px-5 py-3 text-center text-sm font-bold text-brand-gold">
                                {player.runs}
                            </td>
                            <td className="px-5 py-3 text-center text-sm text-slate-300">
                                {player.balls}
                            </td>
                            <td className="px-5 py-3 text-center text-sm text-slate-300">
                                {player.fours}
                            </td>
                            <td className="px-5 py-3 text-center text-sm text-slate-300">
                                {player.sixes}
                            </td>
                            <td className="px-5 py-3 text-center text-sm text-slate-300">
                                {player.strikeRate}
                            </td>
                            <td className="px-5 py-3 text-sm text-red-400">
                                {formatDismissal(player.dismissal)}
                            </td>
                        </tr>
                    ))}

                    <tr className="bg-slate-800/40 font-bold text-white">
                        <td className="px-5 py-3">Extras</td>
                        <td className="px-5 py-3 text-center text-brand-gold">
                            {innings.extras}
                        </td>
                        <td className="px-5 py-3 text-center" colSpan="2">
                            {innings.wides}W {innings.noBalls}NB
                        </td>
                        <td className="px-5 py-3 text-center" colSpan="2">
                            {innings.byes}B {innings.legByes}LB
                        </td>
                        <td className="px-5 py-3 text-right">
                            {totalRuns}
                        </td>
                    </tr>

                    <tr className="bg-slate-800/40 font-bold text-white">
                        <td className="px-5 py-3">Total</td>
                        <td className="px-5 py-3 text-center text-white">
                            {innings.runs}
                        </td>
                        <td className="px-5 py-3 text-center text-slate-300">
                            {totalBalls}
                        </td>
                        <td className="px-5 py-3 text-center text-slate-300">
                            {totalFours}
                        </td>
                        <td className="px-5 py-3 text-center text-slate-300">
                            {totalSixes}
                        </td>
                        <td className="px-5 py-3 text-center text-slate-300">
                            {innings.runRate}
                        </td>
                        <td className="px-5 py-3 text-right text-slate-400">
                            {innings.wickets} wkts
                        </td>
                    </tr>
                </tbody>
            </table>

            {innings.fallOfWickets.length > 0 && (
                <div className="mt-4 p-4 border border-slate-700/50 rounded-xl bg-slate-900/40">
                    <p className="mb-2 text-xs font-semibold text-slate-400 uppercase">
                        Fall of wickets
                    </p>
                    <div className="flex flex-wrap gap-4 text-sm text-slate-300">
                        {innings.fallOfWickets.map((fow) => (
                            <span key={fow.wicket}>
                                {fow.wicket}. {fow.batter} ({fow.score})
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
}

function BowlingTable({ title, innings }) {
    if (!innings || innings.bowling.length === 0) return null;

    return (
        <section className="mt-6 rounded-2xl border border-slate-700/70 bg-brand-card">
            <div className="border-b border-slate-700/50 p-4">
                <h3 className="text-lg font-bold text-white">
                    {title}
                </h3>
            </div>

            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500">
                        <th className="px-5 py-3 font-semibold">Bowler</th>
                        <th className="px-5 py-3 text-center">O</th>
                        <th className="px-5 py-3 text-center">M</th>
                        <th className="px-5 py-3 text-center">R</th>
                        <th className="px-5 py-3 text-center">W</th>
                        <th className="px-5 py-3 text-center">WD</th>
                        <th className="px-5 py-3 text-center">NB</th>
                        <th className="px-5 py-3 text-center">Econ</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                    {innings.bowling.map((bowler) => (
                        <tr
                            key={bowler.name}
                            className="transition hover:bg-slate-800/30"
                        >
                            <td className="px-5 py-3 text-sm font-medium text-white">
                                {bowler.name}
                            </td>
                            <td className="px-5 py-3 text-center text-sm text-slate-300">
                                {bowler.overs}
                            </td>
                            <td className="px-5 py-3 text-center text-sm text-slate-300">
                                {bowler.maidens}
                            </td>
                            <td className="px-5 py-3 text-center text-sm font-bold text-brand-gold">
                                {bowler.runs}
                            </td>
                            <td className="px-5 py-3 text-center text-sm text-red-400 font-bold">
                                {bowler.wickets}
                            </td>
                            <td className="px-5 py-3 text-center text-sm text-slate-300">
                                {bowler.wides}
                            </td>
                            <td className="px-5 py-3 text-center text-sm text-slate-300">
                                {bowler.noBalls}
                            </td>
                            <td className="px-5 py-3 text-center text-sm text-slate-300">
                                {bowler.economy}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </section>
    );
}

function InningsCard({ title, teamName, innings }) {
    if (!innings) return null;

    return (
        <section className="mt-6 rounded-2xl border border-slate-700/70 bg-brand-card p-5 md:p-6">
            <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                    <h3 className="text-lg font-bold text-white">
                        {title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                        {teamName}
                    </p>
                </div>

                <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-extrabold tracking-tight text-white">
                        {innings.runs}/{innings.wickets}
                    </span>
                    <span className="text-sm text-slate-400">
                        ({innings.overs} ov)
                    </span>
                    <span className="ml-3 rounded-xl bg-slate-800 px-3 py-1 text-xs text-slate-300">
                        RR {innings.runRate}
                    </span>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-700/50 p-4 bg-slate-900/30">
                    <p className="text-xs text-slate-500 mb-1">Extras</p>
                    <div className="flex gap-4 text-sm text-slate-300">
                        <span>Wides {innings.wides}</span>
                        <span>No-balls {innings.noBalls}</span>
                        <span>Byes {innings.byes}</span>
                        <span>Leg-byes {innings.legByes}</span>
                    </div>
                </div>

                <div className="rounded-xl border border-slate-700/50 p-4 bg-slate-900/30">
                    <p className="text-xs text-slate-500 mb-1">Legal balls</p>
                    <p className="text-lg font-bold text-white">
                        {innings.legalBalls}
                    </p>
                </div>
            </div>

            <BattingTable title="Batting" teamName={teamName} innings={innings} />
            <BowlingTable title="Bowling" innings={innings} />
        </section>
    );
}

function Scorecard({ scorecard, match }) {
    if (!scorecard || !match) return null;

    return (
        <section className="mt-6">
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-white md:text-xl">
                    Scorecard
                </h2>
                <span className="text-xs text-slate-500">
                    {match.format} · {match.totalOvers} Overs
                </span>
            </div>

            {scorecard.innings1 && (
                <InningsCard
                    title="1st Innings"
                    teamName={match.teamA}
                    innings={scorecard.innings1}
                />
            )}

            {scorecard.innings2 && (
                <InningsCard
                    title="2nd Innings"
                    teamName={match.teamB}
                    innings={scorecard.innings2}
                />
            )}
        </section>
    );
}

export default Scorecard;
