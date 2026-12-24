import { useEffect, useState } from "react";
import { getAllMatches } from "../api/match.api";
import { getApiErrorMessage } from "../api/apiError";
import Navbar from "../components/layout/Navbar";
import MatchCard from "../components/match/MatchCard";

function Home() {
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchMatches = async () => {
            try {
                const response = await getAllMatches();

                setMatches(response.data || []);
            } catch (error) {
                setError(getApiErrorMessage(error));
            } finally {
                setLoading(false);
            }
        };

        fetchMatches();
    }, []);

    const liveMatches = matches.filter(
        (match) => match.status === "live"
    );

    const otherMatches = matches.filter(
        (match) => match.status !== "live"
    );

    return (
        <div className="min-h-screen bg-brand-navy">

            <Navbar />

            <main className="mx-auto max-w-7xl px-4 py-10">

                <div className="mb-10">
                    <p className="text-sm font-semibold uppercase tracking-widest text-brand-blue">
                        Welcome to Krikbuzz Live
                    </p>

                    <h1 className="mt-3 text-3xl font-extrabold text-white md:text-4xl">
                        Cricket, Live and
                        <span className="text-brand-gold"> Unfiltered.</span>
                    </h1>

                    <p className="mt-3 max-w-2xl text-slate-400">
                        Follow live scores, ball-by-ball commentary,
                        predictions and match discussions.
                    </p>
                </div>

                {loading && (
                    <div className="py-20 text-center text-slate-400">
                        Loading matches...
                    </div>
                )}

                {!loading && error && (
                    <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-red-400">
                        {error}
                    </div>
                )}

                {!loading && !error && matches.length === 0 && (
                    <div className="rounded-2xl border border-slate-800 bg-brand-card p-10 text-center">
                        <h2 className="text-xl font-bold text-white">
                            No matches available
                        </h2>

                        <p className="mt-2 text-slate-400">
                            Matches will appear here once they are created.
                        </p>
                    </div>
                )}

                {!loading && !error && matches.length > 0 && (
                    <>

                        {liveMatches.length > 0 && (
                            <section className="mb-12">

                                <div className="mb-5 flex items-center gap-3">
                                    <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-green-500" />

                                    <h2 className="text-xl font-bold text-white">
                                        Live Matches
                                    </h2>

                                    <span className="text-sm text-slate-500">
                                        ({liveMatches.length})
                                    </span>
                                </div>

                                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                                    {liveMatches.map((match) => (
                                        <MatchCard
                                            key={match._id}
                                            match={match}
                                        />
                                    ))}
                                </div>

                            </section>
                        )}

                        {otherMatches.length > 0 && (
                            <section>

                                <h2 className="mb-5 text-xl font-bold text-white">
                                    Other Matches
                                </h2>

                                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                                    {otherMatches.map((match) => (
                                        <MatchCard
                                            key={match._id}
                                            match={match}
                                        />
                                    ))}
                                </div>

                            </section>
                        )}

                    </>
                )}

            </main>
        </div>
    );
}

export default Home;