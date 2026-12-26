import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, ArrowLeft, AlertCircle, CheckCircle2 } from "lucide-react";
import { createMatch } from "../../api/match.api";
import { getApiErrorMessage } from "../../api/apiError";

const FORMAT_OVERS = {
    T10: 10,
    T20: 20,
    ODI: 50,
    TEST: null,
};

function CreateMatch() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        matchId: "",
        teamA: "",
        teamB: "",
        matchTitle: "",
        seriesName: "",
        matchNumber: "",
        format: "T20",
        scheduledStartTime: "",
        timeZone: "Asia/Kolkata",
        venue: {
            name: "",
            city: "",
            country: "",
        },
        totalOvers: 20,
    });

    const [errors, setErrors] = useState({});
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleVenueChange = (field, value) => {
        setFormData((previous) => ({
            ...previous,
            venue: {
                ...previous.venue,
                [field]: value,
            },
        }));
    };

    const handleFormatChange = (value) => {
        setFormData((previous) => ({
            ...previous,
            format: value,
            totalOvers: FORMAT_OVERS[value] ?? "",
        }));
    };

    const validate = () => {
        const nextErrors = {};

        if (!formData.matchId.trim()) {
            nextErrors.matchId = "Match ID is required";
        }

        if (!formData.teamA.trim()) {
            nextErrors.teamA = "Team A is required";
        }

        if (!formData.teamB.trim()) {
            nextErrors.teamB = "Team B is required";
        }

        if (
            formData.teamA.trim() &&
            formData.teamB.trim() &&
            formData.teamA.toLowerCase() === formData.teamB.toLowerCase()
        ) {
            nextErrors.teamB = "Team A and Team B cannot be the same";
        }

        if (!formData.format) {
            nextErrors.format = "Match format is required";
        }

        if (!formData.scheduledStartTime) {
            nextErrors.scheduledStartTime = "Scheduled start time is required";
        }

        if (!formData.venue.name.trim()) {
            nextErrors["venue.name"] = "Venue name is required";
        }

        if (!formData.venue.city.trim()) {
            nextErrors["venue.city"] = "Venue city is required";
        }

        if (!formData.venue.country.trim()) {
            nextErrors["venue.country"] = "Venue country is required";
        }

        if (!formData.totalOvers) {
            nextErrors.totalOvers = "Total overs is required";
        }

        setErrors(nextErrors);

        return Object.keys(nextErrors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess("");

        if (!validate()) {
            return;
        }

        setLoading(true);

        try {
            const response = await createMatch(formData);

            setSuccess(response.message || "Match created successfully.");

            setTimeout(() => {
                navigate(`/matches/${response.data.matchId}`);
            }, 1200);
        } catch (err) {
            setError(
                err.response
                    ? getApiErrorMessage(err)
                    : err.message || "Unable to create match."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-brand-navy text-white">
            <header className="border-b border-slate-800 bg-brand-card">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
                    <Link
                        to="/admin"
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                    >
                        <ArrowLeft size={20} />
                    </Link>

                    <div className="flex items-center gap-2">
                        <Plus className="text-brand-gold" size={24} />
                        <h1 className="text-lg font-bold">Create Match</h1>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-2xl px-4 py-10">
                {error && (
                    <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                        <AlertCircle className="mr-2 h-4 w-4" />
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-6 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-400">
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        {success}
                    </div>
                )}

                <div className="rounded-2xl border border-slate-800 bg-brand-card p-6 md:p-8">
                    <div className="mb-6">
                        <h2 className="text-xl font-bold text-white">
                            Match Details
                        </h2>
                        <p className="mt-1 text-sm text-slate-400">
                            Fill in the match information to create a new match.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <label
                                    htmlFor="matchId"
                                    className="text-sm font-medium text-slate-300"
                                >
                                    Match ID
                                </label>
                                <input
                                    id="matchId"
                                    name="matchId"
                                    type="text"
                                    placeholder="e.g. INDvsAUS_01"
                                    value={formData.matchId}
                                    onChange={handleChange}
                                    required
                                    className={`w-full rounded-xl border px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ${errors.matchId ? "border-red-500" : "border-slate-700 bg-slate-900"}`}
                                />
                                {errors.matchId && (
                                    <p className="text-xs text-red-400">
                                        {errors.matchId}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label
                                    htmlFor="format"
                                    className="text-sm font-medium text-slate-300"
                                >
                                    Format
                                </label>
                                <select
                                    id="format"
                                    name="format"
                                    value={formData.format}
                                    onChange={(event) =>
                                        handleFormatChange(event.target.value)
                                    }
                                    required
                                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                                >
                                    <option value="T10">T10 (10 overs)</option>
                                    <option value="T20">T20 (20 overs)</option>
                                    <option value="ODI">ODI (50 overs)</option>
                                    <option value="TEST">Test</option>
                                </select>
                                {errors.format && (
                                    <p className="text-xs text-red-400">
                                        {errors.format}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <label
                                    htmlFor="teamA"
                                    className="text-sm font-medium text-slate-300"
                                >
                                    Team A
                                </label>
                                <input
                                    id="teamA"
                                    name="teamA"
                                    type="text"
                                    placeholder="Team A"
                                    value={formData.teamA}
                                    onChange={handleChange}
                                    required
                                    className={`w-full rounded-xl border px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ${errors.teamA ? "border-red-500" : "border-slate-700 bg-slate-900"}`}
                                />
                                {errors.teamA && (
                                    <p className="text-xs text-red-400">
                                        {errors.teamA}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label
                                    htmlFor="teamB"
                                    className="text-sm font-medium text-slate-300"
                                >
                                    Team B
                                </label>
                                <input
                                    id="teamB"
                                    name="teamB"
                                    type="text"
                                    placeholder="Team B"
                                    value={formData.teamB}
                                    onChange={handleChange}
                                    required
                                    className={`w-full rounded-xl border px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ${errors.teamB ? "border-red-500" : "border-slate-700 bg-slate-900"}`}
                                />
                                {errors.teamB && (
                                    <p className="text-xs text-red-400">
                                        {errors.teamB}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label
                                htmlFor="matchTitle"
                                className="text-sm font-medium text-slate-300"
                            >
                                Match Title
                            </label>
                            <input
                                id="matchTitle"
                                name="matchTitle"
                                type="text"
                                placeholder="e.g. India vs Australia"
                                value={formData.matchTitle}
                                onChange={handleChange}
                                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                            />
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <label
                                    htmlFor="seriesName"
                                    className="text-sm font-medium text-slate-300"
                                >
                                    Series Name
                                </label>
                                <input
                                    id="seriesName"
                                    name="seriesName"
                                    type="text"
                                    placeholder="e.g. Border-Gavaskar Trophy"
                                    value={formData.seriesName}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                                />
                            </div>

                            <div className="space-y-2">
                                <label
                                    htmlFor="matchNumber"
                                    className="text-sm font-medium text-slate-300"
                                >
                                    Match Number
                                </label>
                                <input
                                    id="matchNumber"
                                    name="matchNumber"
                                    type="text"
                                    placeholder="e.g. 1st ODI"
                                    value={formData.matchNumber}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                                />
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <label
                                    htmlFor="scheduledStartTime"
                                    className="text-sm font-medium text-slate-300"
                                >
                                    Scheduled Start Time
                                </label>
                                <input
                                    id="scheduledStartTime"
                                    name="scheduledStartTime"
                                    type="datetime-local"
                                    value={formData.scheduledStartTime}
                                    onChange={handleChange}
                                    required
                                    className={`w-full rounded-xl border px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ${errors.scheduledStartTime ? "border-red-500" : "border-slate-700 bg-slate-900"}`}
                                />
                                {errors.scheduledStartTime && (
                                    <p className="text-xs text-red-400">
                                        {errors.scheduledStartTime}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label
                                    htmlFor="timeZone"
                                    className="text-sm font-medium text-slate-300"
                                >
                                    Time Zone
                                </label>
                                <input
                                    id="timeZone"
                                    name="timeZone"
                                    type="text"
                                    placeholder="Asia/Kolkata"
                                    value={formData.timeZone}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                                />
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <label
                                    htmlFor="totalOvers"
                                    className="text-sm font-medium text-slate-300"
                                >
                                    Total Overs
                                </label>
                                <input
                                    id="totalOvers"
                                    name="totalOvers"
                                    type="number"
                                    min="1"
                                    value={formData.totalOvers}
                                    onChange={handleChange}
                                    required
                                    className={`w-full rounded-xl border px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ${errors.totalOvers ? "border-red-500" : "border-slate-700 bg-slate-900"}`}
                                />
                                {errors.totalOvers && (
                                    <p className="text-xs text-red-400">
                                        {errors.totalOvers}
                                    </p>
                                )}
                                <p className="text-xs text-slate-500">
                                    T10: 10 · T20: 20 · ODI: 50
                                </p>
                            </div>
                        </div>

                        <fieldset className="border border-slate-700 rounded-2xl p-5">
                            <legend className="px-2 text-sm font-medium text-slate-300">
                                Venue
                            </legend>

                            <div className="mt-4 grid gap-4 md:grid-cols-3">
                                <div className="space-y-2">
                                    <label
                                        htmlFor="venue.name"
                                        className="text-sm font-medium text-slate-300"
                                    >
                                        Venue Name
                                    </label>
                                    <input
                                        id="venue.name"
                                        name="venue.name"
                                        type="text"
                                        placeholder="e.g. Wankhede Stadium"
                                        value={formData.venue.name}
                                        onChange={(event) =>
                                            handleVenueChange(
                                                "name",
                                                event.target.value
                                            )
                                        }
                                        required
                                        className={`w-full rounded-xl border px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ${errors["venue.name"] ? "border-red-500" : "border-slate-700 bg-slate-900"}`}
                                    />
                                    {errors["venue.name"] && (
                                        <p className="text-xs text-red-400">
                                            {errors["venue.name"]}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label
                                        htmlFor="venue.city"
                                        className="text-sm font-medium text-slate-300"
                                    >
                                        City
                                    </label>
                                    <input
                                        id="venue.city"
                                        name="venue.city"
                                        type="text"
                                        placeholder="e.g. Mumbai"
                                        value={formData.venue.city}
                                        onChange={(event) =>
                                            handleVenueChange(
                                                "city",
                                                event.target.value
                                            )
                                        }
                                        required
                                        className={`w-full rounded-xl border px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ${errors["venue.city"] ? "border-red-500" : "border-slate-700 bg-slate-900"}`}
                                    />
                                    {errors["venue.city"] && (
                                        <p className="text-xs text-red-400">
                                            {errors["venue.city"]}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label
                                        htmlFor="venue.country"
                                        className="text-sm font-medium text-slate-300"
                                    >
                                        Country
                                    </label>
                                    <input
                                        id="venue.country"
                                        name="venue.country"
                                        type="text"
                                        placeholder="e.g. India"
                                        value={formData.venue.country}
                                        onChange={(event) =>
                                            handleVenueChange(
                                                "country",
                                                event.target.value
                                            )
                                        }
                                        required
                                        className={`w-full rounded-xl border px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ${errors["venue.country"] ? "border-red-500" : "border-slate-700 bg-slate-900"}`}
                                    />
                                    {errors["venue.country"] && (
                                        <p className="text-xs text-red-400">
                                            {errors["venue.country"]}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </fieldset>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-xl bg-brand-blue py-4 font-bold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? "Creating Match..." : "Create Match"}
                        </button>
                    </form>
                </div>

                <p className="mt-6 text-center text-sm text-slate-500">
                    Already created a match?{" "}
                    <Link
                        to="/admin"
                        className="font-semibold text-brand-gold hover:underline"
                    >
                        Go to Admin Dashboard
                    </Link>
                </p>
            </main>
        </div>
    );
}

export default CreateMatch;
