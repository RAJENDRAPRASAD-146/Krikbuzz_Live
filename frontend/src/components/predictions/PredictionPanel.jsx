import { useState } from "react";
import { Target, CheckCircle2 } from "lucide-react";
import { submitPrediction } from "../../api/prediction.api";
import { getApiErrorMessage } from "../../api/apiError";

const buckets = ["0-5", "6-10", "11+"];

function PredictionPanel({ matchId, matchStatus, currentOver, currentInnings }) {
    const [innings, setInnings] = useState("1");
    const [over, setOver] = useState("0");
    const [bucket, setBucket] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    // An over is locked as soon as its first delivery is bowled, so
    // predictions for the current in-progress over (and any completed
    // over) cannot be submitted any more.
    const selectedOverNumber = Number(over);
    const selectedInnings = Number(innings);
    const isCurrentOver =
        currentOver > 0 &&
        selectedInnings === currentInnings &&
        selectedOverNumber === currentOver;
    const isPastOver = currentOver > 0 && selectedOverNumber < currentOver;
    const isOverLocked = isCurrentOver || isPastOver;
    const lockMessage = isPastOver
        ? "This over has already been completed and its predictions are locked."
        : "The current over is locked. Pick a future over to predict.";

    const handleSubmit = async (event) => {
        event.preventDefault();

        setSuccess("");
        setError("");

        if (!bucket) {
            setError("Please select a prediction bucket.");
            return;
        }

        if (isOverLocked) {
            setError(lockMessage);
            return;
        }

        try {
            setLoading(true);

            const response = await submitPrediction(matchId, {
                innings: Number(innings),
                over: Number(over),
                bucket
            });

            setSuccess(
                response.message || "Prediction submitted successfully!"
            );

            setBucket("");
        } catch (err) {
            setError(getApiErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="mt-6 rounded-2xl border border-slate-800 bg-brand-card p-5 md:p-7">
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-brand-gold/10 p-3">
                    <Target className="text-brand-gold" size={22} />
                </div>

                <div>
                    <h2 className="text-lg font-bold text-white">
                        Over Predictions
                    </h2>
                    <p className="text-sm text-slate-400">
                        Predict the total runs scored in an over.
                    </p>
                </div>
            </div>

            {matchStatus !== "live" ? (
                <p className="mt-6 rounded-xl bg-slate-900 p-4 text-sm text-slate-400">
                    Predictions are available only during live matches.
                </p>
            ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-6">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-2 block text-sm text-slate-400">
                                Innings
                            </label>

                            <select
                                value={innings}
                                onChange={(event) => setInnings(event.target.value)}
                                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-brand-blue"
                            >
                                <option value="1">First Innings</option>
                                <option value="2">Second Innings</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm text-slate-400">
                                Over number
                            </label>

                            <input
                                type="number"
                                min="0"
                                max="49"
                                value={over}
                                onChange={(event) => setOver(event.target.value)}
                                required
                                className={`w-full rounded-xl border px-4 py-3 text-white outline-none transition focus:border-brand-blue ${isOverLocked ? "border-red-500/40 bg-red-500/5" : "border-slate-700 bg-slate-900"}`}
                            />

                            {isOverLocked && (
                                <p className="mt-1 text-xs text-red-400">
                                    {lockMessage}
                                </p>
                            )}
                        </div>
                    </div>

                    <div>
                        <p className="mb-3 text-sm font-medium text-slate-300">
                            Select your predicted runs
                        </p>

                        <div className="grid grid-cols-3 gap-3">
                            {buckets.map((item) => (
                                <button
                                    key={item}
                                    type="button"
                                    onClick={() => setBucket(item)}
                                    className={`rounded-xl border px-3 py-4 text-center font-bold transition ${
                                        bucket === item
                                            ? "border-brand-gold bg-brand-gold/10 text-brand-gold"
                                            : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
                                    }`}
                                >
                                    {item}
                                    <span className="mt-1 block text-xs font-normal text-slate-500">
                                        Runs
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {error && (
                        <p role="alert" className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                            {error}
                        </p>
                    )}

                    {success && (
                        <p role="status" className="flex items-center gap-2 rounded-lg bg-green-500/10 p-3 text-sm text-green-400">
                            <CheckCircle2 size={17} />
                            {success}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading || !bucket || isOverLocked}
                        className="w-full rounded-xl bg-brand-gold px-5 py-3 font-bold text-slate-950 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isOverLocked
                            ? "Over Locked"
                            : loading
                                ? "Submitting..."
                                : "Submit Prediction"}
                    </button>

                    <p className="text-xs leading-5 text-slate-500">
                        One prediction per user per over. Predictions lock
                        automatically when the over starts, so you cannot
                        submit a prediction once the over is in progress.</p>
                </form>
            )}
        </section>
    );
}

export default PredictionPanel;