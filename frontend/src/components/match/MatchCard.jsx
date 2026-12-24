import { Link } from "react-router-dom";
import { MapPin, CalendarDays, ChevronRight } from "lucide-react";

function MatchCard({ match }) {
    const statusStyles = {
        live: "bg-green-500/10 text-green-400",
        upcoming: "bg-blue-500/10 text-blue-400",
        interrupted: "bg-yellow-500/10 text-yellow-400",
        completed: "bg-slate-500/10 text-slate-400",
        abandoned: "bg-red-500/10 text-red-400"
    };

    return (
        <div className="rounded-2xl border border-slate-800 bg-brand-card p-5 transition hover:border-brand-blue/60">

            <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    {match.seriesName || match.format}
                </span>

                <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${
                        statusStyles[match.status] ||
                        "bg-slate-500/10 text-slate-400"
                    }`}
                >
                    {match.status}
                </span>
            </div>

            <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3">

                <div>
                    <h3 className="text-lg font-bold text-white">
                        {match.teamA || "TBD"}
                    </h3>
                </div>

                <span className="text-sm font-bold text-brand-gold">
                    VS
                </span>

                <div className="text-right">
                    <h3 className="text-lg font-bold text-white">
                        {match.teamB || "TBD"}
                    </h3>
                </div>

            </div>

            <div className="mt-6 space-y-3 border-t border-slate-700 pt-4">

                <div className="flex items-center gap-2 text-sm text-slate-400">
                    <MapPin size={16} />
                    {match.venue?.city || "TBD"}, {match.venue?.country || ""}
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-400">
                    <CalendarDays size={16} />
                    {match.scheduledStartTime
                        ? new Date(match.scheduledStartTime).toLocaleString()
                        : "TBD"}
                </div>

                <div className="flex items-center justify-between pt-2">

                    <span className="text-xs text-slate-500">
                        {match.format || "—"} · {match.totalOvers ?? "—"} Overs
                    </span>

                    <Link
                        to={`/matches/${match.matchId}`}
                        className="flex items-center gap-1 rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                        View Match
                        <ChevronRight size={16} />
                    </Link>

                </div>
            </div>
        </div>
    );
}

export default MatchCard;