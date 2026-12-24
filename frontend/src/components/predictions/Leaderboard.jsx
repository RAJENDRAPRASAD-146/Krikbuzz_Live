import { useEffect, useState } from "react";
import { Trophy, Medal, RefreshCw } from "lucide-react";

import { getMatchLeaderboard } from "../../api/prediction.api";
import { getApiErrorMessage } from "../../api/apiError";

function Leaderboard({ matchId, refreshKey = 0 }) {
    const [players, setPlayers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [manualRefresh, setManualRefresh] = useState(0);

    useEffect(() => {
        let cancelled = false;

        const fetchLeaderboard = async () => {
            try {
                setRefreshing(true);
                setError("");

                const response = await getMatchLeaderboard(matchId);

                if (!cancelled) {
                    setPlayers(response.data || []);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(getApiErrorMessage(err));
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                    setRefreshing(false);
                }
            }
        };

        fetchLeaderboard();

        return () => {
            cancelled = true;
        };
    }, [matchId, refreshKey, manualRefresh]);

    const getRankStyle = (rank) => {
        if (rank === 1) return "text-brand-gold";
        if (rank === 2) return "text-slate-300";
        if (rank === 3) return "text-orange-400";
        return "text-slate-400";
    };

    return (
        <section className="mt-6 rounded-2xl border border-slate-800 bg-brand-card p-5 md:p-7">
            <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-brand-gold/10 p-3">
                        <Trophy className="text-brand-gold" size={22} />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-white">
                            Match Leaderboard
                        </h2>
                        <p className="text-sm text-slate-400">
                            Top prediction performers
                        </p>
                    </div>
                </div>

                <button
                    onClick={() => {
                        // Refresh through the parent refresh key or remount.
                        wsetManualRefresh((value) => value + 1) ;
                    }}
                    className="rounded-lg border border-slate-700 p-2 text-slate-400 hover:text-white"
                    aria-label="Refresh leaderboard"
                    title="Refresh leaderboard"
                >
                    <RefreshCw size={17} />
                </button>
            </div>

            {loading && (
                <p className="py-8 text-center text-slate-400">
                    Loading leaderboard...
                </p>
            )}

            {!loading && error && (
                <p role="alert" className="rounded-lg bg-red-500/10 p-4 text-sm text-red-400">
                    {error}
                </p>
            )}

            {!loading && !error && players.length === 0 && (
                <div className="py-10 text-center">
                    <Trophy className="mx-auto text-slate-600" size={35} />
                    <p className="mt-3 font-semibold text-white">
                        No rankings yet
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                        Rankings appear after predictions are evaluated.
                    </p>
                </div>
            )}

            {!loading && !error && players.length > 0 && (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-130 text-left">
                        <thead>
                            <tr className="border-b border-slate-700 text-xs uppercase tracking-wider text-slate-500">
                                <th className="px-3 py-3">Rank</th>
                                <th className="px-3 py-3">Player</th>
                                <th className="px-3 py-3">Exact</th>
                                <th className="px-3 py-3">Evaluated</th>
                                <th className="px-3 py-3 text-right">Points</th>
                            </tr>
                        </thead>

                        <tbody>
                            {players.map((player) => (
                                <tr
                                    key={player.userId}
                                    className="border-b border-slate-800 last:border-0"
                                >
                                    <td className={`px-3 py-4 font-bold ${getRankStyle(player.rank)}`}>
                                        <span className="flex items-center gap-2">
                                            {player.rank <= 3 && <Medal size={17} />}
                                            #{player.rank}
                                        </span>
                                    </td>

                                    <td className="px-3 py-4 font-semibold text-white">
                                        {player.name}
                                    </td>

                                    <td className="px-3 py-4 text-slate-300">
                                        {player.exactPredictions}
                                    </td>

                                    <td className="px-3 py-4 text-slate-300">
                                        {player.evaluatedPredictions}
                                    </td>

                                    <td className="px-3 py-4 text-right font-bold text-brand-gold">
                                        {player.totalPoints}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}

export default Leaderboard;