
import { WebSocketServer, WebSocket } from "ws";

let wss;

// Store connected clients by match ID
const matchSubscriptions = new Map();

export const initializeWebSocketServer = (httpServer) => {
    wss = new WebSocketServer({
        server: httpServer,
        path: "/ws"
    });

    wss.on("connection", (socket, request) => {
        const url = new URL(
            request.url,
            `http://${request.headers.host}`
        );

        const matchId = url.searchParams.get("matchId");
        const since = url.searchParams.get("since") ?? "0";

        // Validate match ID
        if (!matchId || !matchId.trim()) {
            socket.close(1008, "Match ID is required");
            return;
        }

        // Validate sequence number
        if (!/^\d+$/.test(since)) {
            socket.close(1008, "Invalid sequence number");
            return;
        }

        const lastReceivedSeq = Number(since);

        if (!Number.isSafeInteger(lastReceivedSeq)) {
            socket.close(1008, "Invalid sequence number");
            return;
        }

        // Create subscription set if it doesn't exist
        if (!matchSubscriptions.has(matchId)) {
            matchSubscriptions.set(matchId, new Set());
        }

        // Subscribe client to match
        matchSubscriptions.get(matchId).add(socket);

        // Store subscription details on socket
        socket.matchId = matchId;
        socket.lastReceivedSeq = lastReceivedSeq;

        console.log(
            `Client subscribed to match ${matchId}, since ${lastReceivedSeq}`
        );

        socket.send(JSON.stringify({
            type: "connected",
            matchId,
            since: lastReceivedSeq
        }));

        // Remove client when disconnected
        socket.on("close", () => {
            const subscribers = matchSubscriptions.get(matchId);

            if (subscribers) {
                subscribers.delete(socket);

                if (subscribers.size === 0) {
                    matchSubscriptions.delete(matchId);
                }
            }

            console.log(`Client disconnected from match ${matchId}`);
        });

        socket.on("error", (error) => {
            console.error("WebSocket error:", error.message);
        });
    });

    console.log("WebSocket server initialized on /ws");

    return wss;
};

export const getWebSocketServer = () => {
    if (!wss) {
        throw new Error("WebSocket server has not been initialized");
    }

    return wss;
};

// Get subscribers for a particular match
export const getMatchSubscribers = (matchId) => {
    return matchSubscriptions.get(matchId) ?? new Set();
};


export const broadcastBallToMatch = (matchId, ball) => {
    const subscribers = matchSubscriptions.get(matchId);

    if (!subscribers || subscribers.size === 0) {
        return;
    }

    const ballEvent = {
        type: "ball",
        seq: ball.seq,
        innings: ball.innings,
        over: ball.over,
        ball: ball.ballInOver,
        runs: ball.runs.batter,
        totalRuns: ball.runs.total,
        wicket: ball.isWicket
    };

    const message = JSON.stringify(ballEvent);

    for (const socket of subscribers) {
        if (socket.readyState === WebSocket.OPEN) {
            socket.send(message);
        }
    }
};

