function InningsScore({ title, teamName, innings }) {
    return (
        <div className="rounded-2xl border border-slate-700/70 bg-brand-card p-5 md:p-6">
            <p className="text-sm font-medium text-slate-400">
                {title}
            </p>

            <h3 className="mt-3 text-lg font-bold text-white">
                {teamName}
            </h3>

            <div className="mt-3 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold tracking-tight text-white">
                    {innings?.runs ?? 0}/{innings?.wickets ?? 0}
                </span>

                <span className="text-sm text-slate-400">
                    ({innings?.overs ?? "0.0"} ov)
                </span>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 border-t border-slate-700 pt-4">
                <div>
                    <p className="text-xs text-slate-500">Run Rate</p>
                    <p className="mt-1 font-bold text-brand-gold">
                        {innings?.runRate ?? 0}
                    </p>
                </div>

                <div>
                    <p className="text-xs text-slate-500">Extras</p>
                    <p className="mt-1 font-bold text-white">
                        {innings?.extras ?? 0}
                    </p>
                </div>

                <div>
                    <p className="text-xs text-slate-500">Legal Balls</p>
                    <p className="mt-1 font-bold text-white">
                        {innings?.legalBalls ?? 0}
                    </p>
                </div>
            </div>
        </div>
    );
}

function Scoreboard({ scoreboard, match }) {
    if (!scoreboard || !match) return null;

    return (
        <section className="mt-6">
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-white md:text-xl">
                    Live Score
                </h2>

                <span className="text-xs text-slate-500">
                    {match.format} · {match.totalOvers} Overs
                </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <InningsScore
                    title="First Innings"
                    teamName={match.teamA}
                    innings={scoreboard.innings1}
                />

                <InningsScore
                    title="Second Innings"
                    teamName={match.teamB}
                    innings={scoreboard.innings2}
                />
            </div>
        </section>
    );
}

export default Scoreboard;