import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useMatchSocket } from "../hooks/useMatchSocket";
import ChatPanel from "../components/chat/ChatPanel";
import AskMatch from "../components/ai/AskMatch";
import AICommentary from "../components/ai/AiCommentary";


import {
    ArrowLeft,
    MapPin,
    CalendarDays,
    Activity,
    MessageCircle,
    Trophy,
    Target,
    Sparkles
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Scoreboard from "../components/scoreboard/Scoreboard";
import Scorecard from "../components/scoreboard/Scorecard";
import BallByBall from "../components/match/BallByBall";

import {
    getMatchById,
    getMatchScoreboard,
    getMatchBalls,
    getMatchScorecard
} from "../api/match.api";

import { getApiErrorMessage } from "../api/apiError";

import PredictionPanel from "../components/predictions/PredictionPanel";
import Leaderboard from "../components/predictions/Leaderboard";

function MatchDetails() {
    const { matchId } = useParams();

    const [match, setMatch] = useState(null);
    const [scoreboard, setScoreboard] = useState(null);
    const [scorecard, setScorecard] = useState(null);
    const [balls, setBalls] = useState([]);
    const [activeTab, setActiveTab] = useState("score");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const lastSeqRef = useRef(0);

    const refreshInProgressRef = useRef(false);
    const refreshQueuedRef = useRef(false);

    const [connectionStatus, setConnectionStatus] =
        useState("disconnected");

    const [commentary, setCommentary] = useState([]);
    const [leaderboardRefreshKey, setLeaderboardRefreshKey] = useState(0);
    const [incomingChatMessage, setIncomingChatMessage] = useState(null);
    const [matchResult, setMatchResult] = useState(null);
    const [notificationPermission, setNotificationPermission] =
        useState("default");

    const handleLeaderboardEvent = () => {
        setLeaderboardRefreshKey((previous) => previous + 1);
    };

    const handleBallEvent = (event) => {
    if (!event?.seq) return;

    if (event.seq <= lastSeqRef.current) return;

    refreshLiveData();
    };

const handleCommentaryEvent = (event) => {
    setCommentary((previous) => {
        const exists = previous.some(
            (item) => item.seq === event.seq
        );

        if (exists) return previous;

        return [event, ...previous].slice(0, 20);
    });
};
    const handleChatEvent = (event) => {
        setIncomingChatMessage(event);
    };

    const requestNotificationPermission = async () => {
        if (!("Notification" in window)) {
            setNotificationPermission("unsupported");
            return;
        }

        if (Notification.permission === "granted") {
            setNotificationPermission("granted");
            return;
        }

        if (Notification.permission === "denied") {
            setNotificationPermission("denied");
            return;
        }

        const permission = await Notification.requestPermission();

        setNotificationPermission(permission);
    };

    const handleWicket = (event) => {
        const { batter, bowler, wicketNumber, kind, playerOut, innings, over, ball } =
            event || {};

        // Show a browser push notification when a wicket falls.
        if (
            notificationPermission === "granted" &&
            "Notification" in window
        ) {
            new Notification(`Wicket! ${wicketNumber}nd wicket`, {
                body: `${playerOut || batter} is out (${kind}) b ${bowler} — Innings ${innings}, Over ${over}.${ball}`,
                icon: "/favicon.svg",
                tag: `wicket-${event.seq}`,
                renotify: true
            });
        }
    };

    const { connectionStatus: socketStatus } = useMatchSocket({
        matchId,
        enabled: Boolean(match),
        since: lastSeqRef.current,
        onBall: handleBallEvent,
        onCommentary: handleCommentaryEvent,
        onChat: handleChatEvent,
        onLeaderboard: handleLeaderboardEvent,
        onResult: (result) => setMatchResult(result),
        onWicket: handleWicket
    });

    useEffect(() => {
        let cancelled = false;

        const fetchMatchDetails = async () => {
            try {
                setLoading(true);
                setError("");

                const [
                    matchResponse,
                    scoreboardResponse,
                    ballsResponse,
                    scorecardResponse
                ] = await Promise.all([
                    getMatchById(matchId),
                    getMatchScoreboard(matchId),
                    getMatchBalls(matchId),
                    getMatchScorecard(matchId)
                ]);

                if (cancelled) return;

                setMatch(matchResponse.data);
                setMatchResult(matchResponse.data.result || null);
                setScoreboard(scoreboardResponse.data);
                setScorecard(scorecardResponse.data);
                const initialBalls = ballsResponse.data || [];

                lastSeqRef.current = initialBalls.reduce(
                    (latest, ball) => Math.max(latest, ball.seq),
                    0
                );

                setBalls(initialBalls);

            } catch (err) {
                if (!cancelled) {
                    setError(getApiErrorMessage(err));
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchMatchDetails();

        // Request browser notification permission so wicket alerts can fire.
        requestNotificationPermission();

        return () => {
            cancelled = true;
        };
    }, [matchId]);

    const latestBall = balls.length
        ? balls[balls.length - 1]
        : null;

    const currentOverBalls = latestBall
        ? balls.filter(
            (ball) =>
                ball.innings === latestBall.innings &&
                ball.over === latestBall.over
        )
        : [];

    // Over the live ball belongs to, 1-indexed (0 before any ball).
    const currentInnings =
        latestBall?.innings ?? match?.currentInnings ?? 1;
    const currentOver = latestBall ? latestBall.over + 1 : 0;

  const tabs = [
    { id: "score", label: "Live Score", icon: Activity },
    { id: "commentary", label: "Commentary", icon: MessageCircle },
    { id: "chat", label: "Fan Chat", icon: MessageCircle },
    { id: "ask", label: "Ask AI", icon: Sparkles },
    { id: "predictions", label: "Predictions", icon: Target },
    { id: "leaderboard", label: "Leaderboard", icon: Trophy }
];

    const refreshLiveData = async () => {
    if (refreshInProgressRef.current) {
        refreshQueuedRef.current = true;
        return;
    }

    refreshInProgressRef.current = true;

    try {
        do {
            refreshQueuedRef.current = false;

            const [ballsResponse, scoreboardResponse, scorecardResponse] =
                await Promise.all([
                    getMatchBalls(matchId, lastSeqRef.current),
                    getMatchScoreboard(matchId),
                    getMatchScorecard(matchId)
                ]);

            const newBalls = ballsResponse.data || [];

            if (newBalls.length > 0) {
                lastSeqRef.current = newBalls.reduce(
                    (latest, ball) => Math.max(latest, ball.seq),
                    lastSeqRef.current
                );

                setBalls((previousBalls) => {
                    const ballMap = new Map(
                        previousBalls.map((ball) => [
                            ball.seq,
                            ball
                        ])
                    );

                    newBalls.forEach((ball) => {
                        ballMap.set(ball.seq, ball);
                    });

                    return Array.from(ballMap.values()).sort(
                        (a, b) => a.seq - b.seq
                    );
                });
            }

            setScoreboard(scoreboardResponse.data);
            setScorecard(scorecardResponse.data);

        } while (refreshQueuedRef.current);

    } catch (error) {
        console.error("Live match refresh failed:", error);
    } finally {
        refreshInProgressRef.current = false;
    }
};

    // Polling fallback: when the WebSocket socket is disconnected, catch up
    // using REST GET /api/matches/:id/balls?since=<lastSeq> so every ball
    // after the last known sequence is still delivered to the UI.
    const isLiveMatch = Boolean(match) && match.status === "live";

    useEffect(() => {
        if (!isLiveMatch) return;
        if (connectionStatus === "connected") return;

        let cancelled = false;

        const pollBalls = async () => {
            try {
                const ballsResponse = await getMatchBalls(
                    matchId,
                    lastSeqRef.current
                );

                if (cancelled) return;

                const newBalls = ballsResponse.data || [];

                if (newBalls.length > 0) {
                    lastSeqRef.current = newBalls.reduce(
                        (latest, ball) => Math.max(latest, ball.seq),
                        lastSeqRef.current
                    );

                    setBalls((previousBalls) => {
                        const ballMap = new Map(
                            previousBalls.map((ball) => [
                                ball.seq,
                                ball
                            ])
                        );

                        newBalls.forEach((ball) => {
                            ballMap.set(ball.seq, ball);
                        });

                        return Array.from(ballMap.values()).sort(
                            (a, b) => a.seq - b.seq
                        );
                    });
                }
            } catch (error) {
                console.error("Polling balls failed:", error);
            }
        };

        pollBalls();

        const interval = setInterval(pollBalls, 5000);

        return () => {
            cancelled = true;
            clearInterval(interval);
        };
    }, [isLiveMatch, connectionStatus, matchId]);

    return (
        <div className="min-h-screen bg-brand-navy text-white">
            <Navbar />

            <main className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8">

                <Link
                    to="/"
                    className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
                >
                    <ArrowLeft size={17} />
                    Back to Matches
                </Link>

                {loading && (
                    <div className="flex min-h-72 items-center justify-center">
                        <p className="animate-pulse text-slate-400">
                            Loading match centre...
                        </p>
                    </div>
                )}

                {!loading && error && (
                    <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-red-400">
                        {error}
                    </div>
                )}

                {!loading && !error && match && (
                    <>
                        {/* Match heading */}
                        <section className="rounded-2xl border border-slate-800 bg-linear-to-br from-[#14243d] to-[#0d1729] p-5 md:p-8">

                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm font-medium text-slate-400">
                                        {match.seriesName || match.matchTitle || "Cricket Match"}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                        {match.matchNumber || match.format}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2 text-xs">
    <span
        className={`h-2 w-2 rounded-full ${
            socketStatus === "connected"
                ? "bg-green-400"
                : socketStatus === "connecting"
                    ? "animate-pulse bg-yellow-400"
                    : "bg-red-400"
        }`}
    />

    <span className="text-slate-400">
        {socketStatus === "connected"
            ? "Live connection"
            : socketStatus === "connecting"
                ? "Connecting..."
                : socketStatus === "failed"
                    ? "Connection failed"
                    : "Reconnecting..."}
    </span>

    {match.status === "live" && (
        <button
            onClick={requestNotificationPermission}
            disabled={notificationPermission === "granted"}
            className={`rounded-lg px-2 py-1 text-xs transition ${
                notificationPermission === "granted"
                    ? "bg-green-500/20 text-green-400 border-green-500/30"
                    : "border-slate-600 text-slate-400 hover:bg-slate-700 hover:text-white"
            }`}
        >
            {notificationPermission === "granted"
                ? "Notifications On"
                : "Enable Wicket Alerts"}
        </button>
    )}
</div>

                                <span className={`rounded-full px-3 py-1.5 text-xs font-bold uppercase ${
                                    match.status === "live"
                                        ? "bg-green-500/15 text-green-400"
                                        : "bg-slate-700 text-slate-300"
                                }`}>
                                    {match.status === "live" && (
                                        <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-green-400" />
                                    )}
                                    {match.status}
                                </span>

                            </div>

                            {/* Teams */}
                            <div className="mt-8 grid grid-cols-[1fr_auto_1fr] items-center gap-3 md:gap-8">

                                <div className="text-center">
                                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-600 bg-slate-800 text-xl font-extrabold text-brand-gold md:h-20 md:w-20">
                                        {match.teamA.slice(0, 2).toUpperCase()}
                                    </div>

                                    <h2 className="mt-3 text-lg font-bold md:text-2xl">
                                        {match.teamA}
                                    </h2>
                                </div>

                                <span className="text-sm font-bold text-brand-gold">
                                    VS
                                </span>

                                <div className="text-center">
                                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-600 bg-slate-800 text-xl font-extrabold text-brand-gold md:h-20 md:w-20">
                                        {match.teamB.slice(0, 2).toUpperCase()}
                                    </div>

                                    <h2 className="mt-3 text-lg font-bold md:text-2xl">
                                        {match.teamB}
                                    </h2>
                                </div>

                            </div>

                            {/* Match metadata */}
                            <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 border-t border-slate-700 pt-5 text-xs text-slate-400 md:text-sm">

                                <span className="flex items-center gap-2">
                                    <MapPin size={15} />
                                    {match.venue.name}, {match.venue.city}
                                </span>

                                <span className="flex items-center gap-2">
                                    <CalendarDays size={15} />
                                    {new Date(match.scheduledStartTime).toLocaleString()}
                                </span>

                                <span>{match.format}</span>

                            </div>
                        </section>

                        {/* Navigation tabs */}
                        <div className="mt-7 flex overflow-x-auto border-b border-slate-800">
                            {tabs.map((tab) => {
                                const Icon = tab.icon;
                                const active = activeTab === tab.id;

                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-4 text-sm font-semibold transition ${
                                            active
                                                ? "border-brand-blue text-white"
                                                : "border-transparent text-slate-500 hover:text-slate-200"
                                        }`}
                                    >
                                        <Icon size={16} />
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Tab content */}
                        {activeTab === "score" && (
                            <>
                                <Scoreboard
                                    scoreboard={scoreboard}
                                    match={match}
                                />
                                <Scorecard
                                    scorecard={scorecard}
                                    match={match}
                                />
                                {matchResult && match.status === "completed" && (
    <section className="mt-4 rounded-2xl border border-yellow-500/30 bg-linear-to-br from-yellow-500/10 to-brand-card p-5">
        <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-400" />

            <h3 className="font-bold text-yellow-400">
                Match Completed
            </h3>
        </div>

        <p className="mt-3 text-xl font-bold text-white">
            {matchResult.summary || "Match completed"}
        </p>

        {matchResult.type && matchResult.margin !== null && (
            <p className="mt-2 text-sm text-slate-400">
                Result: {matchResult.type} · Margin: {matchResult.margin}
            </p>
        )}
    </section>
)}
                                <section className="mt-6 rounded-2xl border border-slate-800 bg-brand-card p-5">
                                    <div className="mb-5 flex items-center justify-between">
                                        <h2 className="font-bold text-white">
                                            Current Over
                                        </h2>

                                        <span className="text-sm text-slate-400">
                                            {latestBall
                                                ? `Over ${latestBall.over + 1}`
                                                : "No deliveries yet"}
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap gap-3">
                                        {currentOverBalls.map((ball) => (
                                            <span
                                                key={ball._id}
                                                className={`flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-bold ${
                                                    ball.isWicket
                                                        ? "bg-red-500 text-white"
                                                        : ball.runs.total === 6
                                                            ? "bg-brand-gold text-slate-950"
                                                            : ball.runs.total === 4
                                                                ? "bg-blue-500 text-white"
                                                                : "bg-slate-800 text-slate-200"
                                                }`}
                                            >
                                                {ball.isWicket
                                                    ? "W"
                                                    : ball.runs.total}
                                            </span>
                                        ))}
                                    </div>
                                </section>

                                <section className="mt-6 rounded-2xl border border-slate-800 bg-brand-card p-5">
    <AICommentary
    commentary={commentary}
    connectionStatus={connectionStatus}
    />

    {commentary.length === 0 ? (
        <p className="text-sm text-slate-500">
            Waiting for AI commentary...
        </p>
    ) : (
        <div className="space-y-3">
            {commentary.map((item) => (
                <div
                    key={`${item.seq}-${item.createdAt}`}
                    className="rounded-xl bg-slate-900 p-4"
                >
                    <p className="text-xs text-brand-blue">
                        Innings {item.innings} · Over {item.over}.{item.ball}
                    </p>

                    <p className="mt-2 text-sm text-slate-200">
                        {item.commentary}
                    </p>
                </div>
            ))}
        </div>
    )}
</section>

                                <BallByBall balls={balls} />
                            </>
                        )}

                        {activeTab === "commentary" && (
                            <div className="space-y-6">
                                <AICommentary
                                    commentary={commentary}
                                    connectionStatus={connectionStatus}
                                />

                                <BallByBall balls={balls} />
                            </div>
                        )}

                        {activeTab === "predictions" && (
                            <PredictionPanel
                                matchId={matchId}
                                matchStatus={match.status}
                                currentOver={currentOver}
                                currentInnings={currentInnings}
                            />
                        )}

                        {activeTab === "leaderboard" && (
                            <Leaderboard
                                matchId={matchId}
                                refreshKey={leaderboardRefreshKey}
                            />
                        )}

                        {activeTab === "chat" && (
                            <ChatPanel
                                matchId={matchId}
                                incomingMessage={incomingChatMessage}
                            />
                        )}

                        {activeTab === "ask" && (
                            <AskMatch matchId={matchId} />
                        )}
                    </>
                )}
            </main>
        </div>
    );
}

export default MatchDetails;