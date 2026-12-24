import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Activity,
    CalendarDays,
    CheckCircle2,
    Clock,
    AlertCircle,
    RefreshCw,
    LayoutDashboard,
    ArrowLeft
} from "lucide-react";

import axiosInstance from "../../api/axios";
import { startMatchSimulation, startNextInningsSimulation } from "../../api/simulation.api";

function AdminDashboard() {
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingMatchId, setUpdatingMatchId] = useState(null);
    const [actionError, setActionError] = useState("");
    const [simulationLoadingId, setSimulationLoadingId] = useState(null);
    const [simulationMessage, setSimulationMessage] = useState("");
    const [simulationError, setSimulationError] = useState("");



    const handleStartSimulation = async (match) => {
    try {
        setSimulationLoadingId(match.matchId);
        setSimulationMessage("");
        setSimulationError("");

        const response = await startMatchSimulation(match.matchId);

        setSimulationMessage(
            response.message || "Simulation started successfully."
        );
    } catch (error) {
        setSimulationError(
            error.response?.data?.message ||
            "Unable to start simulation."
        );
    } finally {
        setSimulationLoadingId(null);
    }
    };

    const fetchMatches = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axiosInstance.get("/matches");

            setMatches(response.data.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load matches."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMatches();
    }, []);

    const stats = [
        {
            label: "Total Matches",
            value: matches.length,
            icon: Activity,
            color: "text-blue-400",
            bg: "bg-blue-500/10"
        },
        {
            label: "Live Matches",
            value: matches.filter((m) => m.status === "live").length,
            icon: CheckCircle2,
            color: "text-green-400",
            bg: "bg-green-500/10"
        },
        {
            label: "Upcoming",
            value: matches.filter((m) => m.status === "upcoming").length,
            icon: CalendarDays,
            color: "text-yellow-400",
            bg: "bg-yellow-500/10"
        },
        {
            label: "Completed",
            value: matches.filter((m) => m.status === "completed").length,
            icon: Clock,
            color: "text-purple-400",
            bg: "bg-purple-500/10"
        }
    ];

    const statusStyles = {
        upcoming: "bg-yellow-500/10 text-yellow-400",
        live: "bg-green-500/10 text-green-400",
        interrupted: "bg-orange-500/10 text-orange-400",
        completed: "bg-blue-500/10 text-blue-400",
        abandoned: "bg-red-500/10 text-red-400"
    };

    const allowedTransitions = {
        upcoming: ["live", "abandoned"],
        live: ["interrupted", "completed", "abandoned"],
        interrupted: ["live", "completed", "abandoned"],
        completed: [],
        abandoned: []
    };

    const handleStatusChange = async (match, newStatus) => {
    try {
        setUpdatingMatchId(match.matchId);
        setActionError("");

        await axiosInstance.patch(
            `/matches/${match.matchId}/status`,
            { status: newStatus }
        );

        await fetchMatches();
    } catch (err) {
        setActionError(
            err.response?.data?.message ||
            "Failed to update match status."
        );
    } finally {
        setUpdatingMatchId(null);
    }
    };

    const handleStartNextInnings = async (match) => {
    try {
        setSimulationLoadingId(match.matchId);
        setSimulationMessage("");
        setSimulationError("");

        const response = await startNextInningsSimulation(match.matchId);

        setSimulationMessage(response.message);
        await fetchMatches();
    } catch (error) {
        setSimulationError(
            error.response?.data?.message ||
            "Unable to start next innings."
        );
    } finally {
        setSimulationLoadingId(null);
    }
    };
    return (
        <div className="min-h-screen bg-brand-navy text-white">
            {/* Header */}
            <header className="border-b border-slate-800 bg-brand-card">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
                    <div className="flex items-center gap-3">
                        <Link
                            to="/"
                            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                        >
                            <ArrowLeft size={20} />
                        </Link>

                        <div className="flex items-center gap-2">
                            <LayoutDashboard className="text-brand-gold" />

                            <h1 className="text-lg font-bold">
                                Admin Dashboard
                            </h1>
                        </div>
                    </div>

                    <button
                        onClick={fetchMatches}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 text-sm text-slate-200 transition hover:bg-slate-700 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 py-8">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold">
                        Dashboard Overview
                    </h2>

                    <p className="mt-2 text-sm text-slate-400">
                        Monitor and manage cricket matches on Krikbuzz Live.
                    </p>
                </div>

                {/* Statistics */}
                <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {stats.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.label}
                                className="rounded-2xl border border-slate-800 bg-brand-card p-5"
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-sm text-slate-400">
                                        {stat.label}
                                    </p>

                                    <div className={`rounded-xl p-3 ${stat.bg}`}>
                                        <Icon className={`h-5 w-5 ${stat.color}`} />
                                    </div>
                                </div>

                                <p className="mt-4 text-3xl font-bold">
                                    {stat.value}
                                </p>
                            </div>
                        );
                    })}
                </div>

                {actionError && (
                        <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                        {actionError}
                    </div>
                )}

                {/* Match Management */}
                <section className="rounded-2xl border border-slate-800 bg-brand-card">
                    <div className="border-b border-slate-800 p-5">
                        <h3 className="text-lg font-bold">
                            Match Overview
                        </h3>

                        <p className="mt-1 text-sm text-slate-400">
                            All matches registered in the system.
                        </p>
                    </div>

                    {loading ? (
                        <div className="py-16 text-center text-slate-400">
                            Loading matches...
                        </div>
                    ) : error ? (
                        <div className="flex flex-col items-center gap-3 py-12 text-center">
                            <AlertCircle className="h-8 w-8 text-red-400" />

                            <p className="text-sm text-red-400">
                                {error}
                            </p>

                            <button
                                onClick={fetchMatches}
                                className="rounded-lg bg-slate-800 px-4 py-2 text-sm hover:bg-slate-700"
                            >
                                Try Again
                            </button>
                        </div>
                    ) : matches.length === 0 ? (
                        <div className="py-16 text-center">
                            <CalendarDays className="mx-auto mb-3 h-10 w-10 text-slate-600" />

                            <p className="font-medium text-slate-300">
                                No matches found
                            </p>

                            <p className="mt-1 text-sm text-slate-500">
                                Matches will appear here when created.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            {simulationMessage && (
    <p className="mb-3 text-sm text-green-400">
        {simulationMessage}
    </p>
)}

{simulationError && (
    <p className="mb-3 text-sm text-red-400">
        {simulationError}
    </p>
)}
                            <table className="w-full min-w-162.5 text-left">
                                <thead className="bg-slate-900/70 text-xs uppercase text-slate-500">
                                    <tr>
                                        <th className="px-5 py-4">Match</th>
                                        <th className="px-5 py-4">Format</th>
                                        <th className="px-5 py-4">Venue</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-800">
                                    {matches.map((match) => (
                                        <tr
                                            key={match._id}
                                            className="transition hover:bg-slate-800/30"
                                        >
                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-white">
                                                    {match.teamA} vs {match.teamB}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-500">
                                                    {match.matchTitle || match.matchId}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-slate-300">
                                                {match.format}
                                            </td>

                                            <td className="px-5 py-4 text-sm text-slate-300">
                                                {match.venue?.city || "Not available"}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                                                        statusStyles[match.status] ||
                                                        "bg-slate-700 text-slate-300"
                                                    }`}
                                                >
                                                    {match.status}
                                                </span>
                                            </td>
                                           <td className="px-5 py-4">
    <div className="flex flex-wrap gap-2">
        {allowedTransitions[match.status]?.map((status) => (
            <button
                key={status}
                disabled={updatingMatchId === match.matchId}
                onClick={() => handleStatusChange(match, status)}
                className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold capitalize text-slate-200 transition hover:border-brand-blue hover:bg-blue-500/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
                {updatingMatchId === match.matchId
                    ? "Updating..."
                    : status}
            </button>
        ))}

        {match.status === "live" && (
            <button
                onClick={() => handleStartSimulation(match)}
                disabled={simulationLoadingId === match.matchId}
                className="rounded-lg bg-yellow-500 px-3 py-2 text-xs font-semibold text-black disabled:opacity-50"
            >
                {simulationLoadingId === match.matchId
                    ? "Starting..."
                    : "Start Simulation"}
            </button>
        )}

        {match.status === "live" && match.currentInnings === 1 && (
    <button
        onClick={() => handleStartNextInnings(match)}
        disabled={simulationLoadingId === match.matchId}
        className="rounded-lg bg-blue-500 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
    >
        {simulationLoadingId === match.matchId
            ? "Starting..."
            : "Start 2nd Innings"}
    </button>
    )}
    </div>
</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default AdminDashboard;