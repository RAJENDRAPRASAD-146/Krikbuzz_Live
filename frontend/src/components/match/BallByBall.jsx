import { CircleDot, Trophy } from "lucide-react";

function BallByBall({ balls }) {
    const recentBalls = [...balls].reverse();

    const getBallLabel = (ball) => {
        if (ball.isWicket) return "W";

        if (ball.extras?.type === "wide") {
            return `${ball.runs.total} WD`;
        }

        if (ball.extras?.type === "no-ball") {
            return `${ball.runs.total} NB`;
        }

        if (ball.extras?.type) {
            return `${ball.runs.total} ${ball.extras.type}`;
        }

        return ball.runs.total;
    };

    const getBallStyle = (ball) => {
        if (ball.isWicket) {
            return "bg-red-500/15 text-red-400 border-red-500/30";
        }

        if (ball.runs.total === 4) {
            return "bg-blue-500/15 text-blue-400 border-blue-500/30";
        }

        if (ball.runs.total === 6) {
            return "bg-brand-gold/15 text-brand-gold border-brand-gold/30";
        }

        return "bg-slate-800 text-slate-300 border-slate-700";
    };

    return (
        <section className="mt-8 rounded-2xl border border-slate-800 bg-brand-card p-5">

            <div className="mb-5 flex items-center gap-2">
                <CircleDot className="text-brand-blue" size={20} />

                <h2 className="text-xl font-bold text-white">
                    Ball-by-Ball Commentary
                </h2>
            </div>

            {recentBalls.length === 0 ? (
                <p className="py-8 text-center text-slate-500">
                    No deliveries recorded yet.
                </p>
            ) : (
                <div className="max-h-[300px] overflow-y-auto pr-2 space-y-5">
                    {recentBalls.map((ball) => (
                        <div
                            key={ball._id}
                            className="flex items-start gap-4 border-b border-slate-800 pb-4 last:border-0"
                        >
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-slate-900">
                                <span className="text-sm font-bold text-white">
                                    {ball.over}.{ball.ballInOver}
                                </span>
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-semibold text-white">
                                        {ball.batter}
                                    </span>

                                    <span className="text-xs text-slate-500">
                                        vs {ball.bowler}
                                    </span>
                                </div>

                                <p className="mt-1 text-sm text-slate-400">
                                    {ball.isWicket
                                        ? `${ball.wicket?.playerOut || ball.batter} is out!`
                                        : `${ball.bowler} to ${ball.batter}`}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                    Innings {ball.innings} · Sequence #{ball.seq}
                                </p>
                            </div>

                            <span
                                className={`flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-sm font-bold ${getBallStyle(ball)}`}
                            >
                                {getBallLabel(ball)}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}

export default BallByBall;