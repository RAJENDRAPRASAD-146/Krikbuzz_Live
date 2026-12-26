import { Sparkles, Radio, MessageSquareText } from "lucide-react";

function AICommentary({ commentary = [], connectionStatus }) {
    return (
        <section className="rounded-2xl border border-slate-800 bg-brand-card p-5">
            {/* Header */}
            <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-brand-gold" />

                    <h2 className="font-bold text-white">
                        AI Commentary
                    </h2>
                </div>

                <div className="flex items-center gap-2">
                    <span
                        className={`h-2 w-2 rounded-full ${
                            connectionStatus === "connected"
                                ? "bg-green-500"
                                : "bg-slate-500"
                        }`}
                    />

                    <span className="text-xs text-slate-400">
                        {connectionStatus === "connected"
                            ? "Live"
                            : "Reconnecting..."}
                    </span>
                </div>
            </div>

            {/* Commentary */}
            {commentary.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                    <MessageSquareText className="mb-3 h-10 w-10 text-slate-600" />

                    <p className="font-medium text-slate-300">
                        Waiting for AI commentary
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                        Commentary will appear automatically after deliveries.
                    </p>
                </div>
            ) : (
                <div className="max-h-[340px] overflow-y-auto space-y-3 pr-2">
                    {commentary.map((item) => (
                        <article
                            key={`${item.seq}-${item.createdAt}`}
                            className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                        >
                            <div className="mb-2 flex items-center justify-between">
                                <span className="text-xs font-semibold text-brand-blue">
                                    Innings {item.innings}
                                </span>

                                <span className="text-xs text-slate-500">
                                    Over {item.over}.{item.ball}
                                </span>
                            </div>

                            <p className="text-sm leading-relaxed text-slate-200">
                                {item.commentary}
                            </p>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}

export default AICommentary;