import { WebSocketServer, WebSocket } from "ws";
import { Ball } from "../models/ball.model.js";

let wss;

const matchSubscriptions = new Map();

// Count wickets fallen in an innings up to (and including) a given seq,
// to derive the wicket number (1st wicket, 2nd wicket, ...).
const getWicketNumber = async (matchId, innings, seq) => {
  const count = await Ball.countDocuments({
    matchId,
    innings,
    isWicket: true,
    seq: { $lte: seq }
  });

  return count;
};

// Convert database ball into the WebSocket event format
const createBallEvent = (ball) => ({
  type: "ball",
  seq: ball.seq,
  innings: ball.innings,
  over: ball.over,
  ball: ball.ballInOver,
  runs: ball.runs.batter,
  totalRuns: ball.runs.total,
  wicket: ball.isWicket,
});

// Send one event to a connected client
const sendBallEvent = (socket, event) => {
  if (socket.readyState !== WebSocket.OPEN) {
    return false;
  }

  socket.send(JSON.stringify(event));

  socket.syncState.lastSentSeq = event.seq;

  return true;
};

// Replay stored balls and drain buffered live events

const processReplay = async (socket) => {
    const state = socket.syncState;

    if (!state || socket.readyState !== WebSocket.OPEN) {
        return;
    }

    if (state.processing) {
        state.replayRequested = true;
        return;
    }

    state.processing = true;

    try {
        // Fetch persisted balls that this client has not received
        const storedBalls = await Ball.find({
            matchId: socket.matchId,
            seq: {
                $gt: state.lastSentSeq,
            },
        })
            .sort({ seq: 1 })
            .lean();

        // Merge database events into the live-event buffer
        for (const ball of storedBalls) {
            const event = createBallEvent(ball);

            if (event.seq > state.lastSentSeq) {
                state.buffer.set(event.seq, event);
            }
        }

        // Send only consecutive events
        while (socket.readyState === WebSocket.OPEN) {
            const expectedSeq = state.lastSentSeq + 1;
            const nextEvent = state.buffer.get(expectedSeq);

            if (!nextEvent) {
                break;
            }

            const sent = sendBallEvent(socket, nextEvent);

            if (!sent) {
                break;
            }

            state.buffer.delete(expectedSeq);
        }

        state.syncing = state.buffer.size !== 0;

    } catch (error) {
        console.error("WebSocket replay failed:", error);

        if (socket.readyState === WebSocket.OPEN) {
            socket.close(1011, "Replay failed");
        }
    } finally {
        state.processing = false;

        if (
            state.replayRequested &&
            socket.readyState === WebSocket.OPEN
        ) {
            state.replayRequested = false;
            processReplay(socket);
        }
    }
};



export const initializeWebSocketServer = (httpServer) => {
  wss = new WebSocketServer({
    server: httpServer,
    path: "/ws",
  });

  wss.on("connection", (socket, request) => {
    const url = new URL(request.url, `http://${request.headers.host}`);

    const matchId = url.searchParams.get("matchId");
    const since = url.searchParams.get("since") ?? "0";

    if (!matchId || !matchId.trim()) {
      socket.close(1008, "Match ID is required");
      return;
    }

    if (!/^\d+$/.test(since)) {
      socket.close(1008, "Invalid sequence number");
      return;
    }

    const lastReceivedSeq = Number(since);

    if (!Number.isSafeInteger(lastReceivedSeq)) {
      socket.close(1008, "Invalid sequence number");
      return;
    }

    socket.matchId = matchId;

    // Initialize synchronization state
    socket.syncState = {
      lastSentSeq: lastReceivedSeq,
      buffer: new Map(),
      syncing: true,
      processing: false,
      replayRequested: false,
    };

    // Subscribe BEFORE starting replay
    if (!matchSubscriptions.has(matchId)) {
      matchSubscriptions.set(matchId, new Set());
    }

    matchSubscriptions.get(matchId).add(socket);

    socket.send(
      JSON.stringify({
        type: "connected",
        matchId,
        since: lastReceivedSeq,
      }),
    );

    // Start replay after subscription is established
    processReplay(socket);

    socket.on("close", () => {
      const subscribers = matchSubscriptions.get(matchId);

      if (subscribers) {
        subscribers.delete(socket);

        if (subscribers.size === 0) {
          matchSubscriptions.delete(matchId);
        }
      }

      console.log(`Client disconnected from ${matchId}`);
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

export const getMatchSubscribers = (matchId) => {
  return matchSubscriptions.get(matchId) ?? new Set();
};

// Broadcast a newly persisted ball
export const broadcastBallToMatch = async (matchId, ball) => {
  const subscribers = matchSubscriptions.get(matchId);

  if (!subscribers || subscribers.size === 0) {
    return;
  }

  const event = createBallEvent(ball);

  for (const socket of subscribers) {
    if (socket.readyState !== WebSocket.OPEN) {
      continue;
    }

    const state = socket.syncState;

    if (!state) {
      continue;
    }

    // Ignore duplicates or already delivered events
    if (event.seq <= state.lastSentSeq) {
      continue;
    }

    // Normal live delivery: expected next sequence
    if (!state.syncing && event.seq === state.lastSentSeq + 1) {
      sendBallEvent(socket, event);
      continue;
    }

    // Buffer events during replay or when a sequence gap occurs
    state.buffer.set(event.seq, event);
    state.syncing = true;

    // Recover missing events from MongoDB
    processReplay(socket);
  }

  // When a wicket falls, broadcast a dedicated wicket notification event
  // with batter, bowler and wicket number for push notifications.
  if (ball.isWicket && ball.wicket) {
    const wicketNumber = await getWicketNumber(
      matchId,
      ball.innings,
      ball.seq
    );

    const wicketEvent = {
      type: "wicket",
      matchId,
      seq: ball.seq,
      innings: ball.innings,
      over: ball.over,
      ball: ball.ballInOver,
      batter: ball.batter,
      bowler: ball.bowler,
      wicketNumber,
      kind: ball.wicket.kind || "out",
      playerOut: ball.wicket.playerOut || ball.batter
    };

    const message = JSON.stringify(wicketEvent);

    for (const socket of subscribers) {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(message);
      }
    }
  }
};

export const broadcastLeaderboardToMatch = (
    matchId,
    leaderboard
) => {
    const subscribers = matchSubscriptions.get(matchId);

    if (!subscribers || subscribers.size === 0) {
        return;
    }

    const event = {
        type: "leaderboard",
        matchId,
        data: leaderboard
    };

    for (const socket of subscribers) {
        if (socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify(event));
        }
    }
};


export const broadcastChatToMatch = (matchId, chatMessage) => {
    const subscribers = matchSubscriptions.get(matchId);

    if (!subscribers || subscribers.size === 0) {
        return;
    }

    const event = {
        type: "chat",
        matchId,
        data: {
            _id: chatMessage._id,
            message: chatMessage.message,
            user: chatMessage.user,
            createdAt: chatMessage.createdAt
        }
    };

    for (const socket of subscribers) {
        if (socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify(event));
        }
    }
};


export const broadcastCommentaryToMatch = (matchId, ball, commentary) => {
    const subscribers = matchSubscriptions.get(matchId);

    if (!subscribers || subscribers.size === 0) {
        return;
    }

    const event = {
        type: "commentary",
        matchId,
        seq: ball.seq,
        innings: ball.innings,
        over: ball.over,
        ball: ball.ballInOver,
        commentary,
        createdAt: new Date()
    };

    const message = JSON.stringify(event);

    for (const socket of subscribers) {
        if (socket.readyState === WebSocket.OPEN) {
            socket.send(message);
        }
    }
};

export const broadcastMatchResultToMatch = (matchId, result) => {
    const subscribers = matchSubscriptions.get(matchId);

    if (!subscribers || subscribers.size === 0) {
        return;
    }

    const event = {
        type: "match_result",
        matchId,
        data: result
    };

    const message = JSON.stringify(event);

    for (const socket of subscribers) {
        if (socket.readyState === WebSocket.OPEN) {
            socket.send(message);
        }
    }
};

