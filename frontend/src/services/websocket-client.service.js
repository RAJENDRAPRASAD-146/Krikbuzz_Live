export class MatchWebSocketClient {
    constructor({
        matchId,
        lastReceivedSeq = 0,
        onBall,
        onCommentary,
        onChat,
        onLeaderboard,
        onWicket,
        onStatus,
        onGap,
        onResult
    }) {
        this.matchId = matchId;
        this.lastReceivedSeq = lastReceivedSeq;

        this.onBall = onBall;
        this.onCommentary = onCommentary;
        this.onChat = onChat;
        this.onLeaderboard = onLeaderboard;
        this.onWicket = onWicket;
        this.onStatus = onStatus;
        this.onGap = onGap;
        this.onResult = onResult;

        this.socket = null;
        this.pendingEvents = new Map();

        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 10;
        this.reconnectTimer = null;

        this.intentionalClose = false;
    }

    
    connect() {
        if (
            this.socket &&
            (this.socket.readyState === WebSocket.OPEN ||
            this.socket.readyState === WebSocket.CONNECTING)
        ) { 
            return;
        }
        if (this.intentionalClose) return;

        this.onStatus?.("connecting");
        
        const baseUrl = import.meta.env.VITE_WS_BASE_URL;

        if (!baseUrl) {
            this.onStatus?.("error");
            return;
        }

        const url =
            `${baseUrl}?matchId=${encodeURIComponent(this.matchId)}` +
            `&since=${this.lastReceivedSeq}`;

        this.socket = new WebSocket(url);

        this.socket.onopen = () => {
            this.reconnectAttempts = 0;
            this.onStatus?.("connected");
            console.log("WebSocket connected:", this.matchId);
        };

        this.socket.onmessage = (message) => {
            try {
                const event = JSON.parse(message.data);

                switch (event.type) {
                    case "connected":
                        this.onStatus?.("connected");
                        break;

                    case "ball":
                        this.handleBallEvent(event);
                        break;

                    case "wicket":
                        this.onWicket?.(event);
                        break;

                    case "commentary":
                        this.onCommentary?.(event);
                        break;

                    case "chat":
                        this.onChat?.(event);
                        break;

                    case "leaderboard":
                        this.onLeaderboard?.(event);
                        break;
                    case "match_result":
                        this.onResult?.(event.data);
                        break;
                    default:
                        console.warn("Unknown WebSocket event:", event.type);
                }
            } catch (error) {
                console.error("Invalid WebSocket message:", error);
            }
        };

        this.socket.onclose = () => {
            this.onStatus?.("disconnected");

            if (!this.intentionalClose) {
                this.scheduleReconnect();
            }
        };

        this.socket.onerror = (error) => {
            console.error("WebSocket error:", error);
            this.onStatus?.("error");
        };
    }

    handleBallEvent(event) {
        const expectedSeq = this.lastReceivedSeq + 1;

        if (event.seq <= this.lastReceivedSeq) return;

        if (event.seq > expectedSeq) {
            this.pendingEvents.set(event.seq, event);

            this.onGap?.({
                expected: expectedSeq,
                received: event.seq
            });

            return;
        }

        this.processBall(event);

        while (
            this.pendingEvents.has(this.lastReceivedSeq + 1)
        ) {
            const nextEvent = this.pendingEvents.get(
                this.lastReceivedSeq + 1
            );

            this.pendingEvents.delete(nextEvent.seq);
            this.processBall(nextEvent);
        }
    }

    processBall(event) {
        this.lastReceivedSeq = event.seq;
        this.onBall?.(event);
    }

    scheduleReconnect() {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            console.error("Maximum reconnect attempts reached");
            this.onStatus?.("failed");
            return;
        }

        const delay = Math.min(
            1000 * 2 ** this.reconnectAttempts,
            30000
        );

        this.reconnectAttempts++;

        this.reconnectTimer = setTimeout(() => {
            this.connect();
        }, delay);
    }

    disconnect() {
        this.intentionalClose = true;

        clearTimeout(this.reconnectTimer);

        if (this.socket) {
            this.socket.close();
        }
    }
}