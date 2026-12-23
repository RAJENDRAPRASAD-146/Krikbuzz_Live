
export class MatchWebSocketClient {
    constructor(matchId, lastReceivedSeq = 0, onBall, onGap) {
        this.matchId = matchId;
        this.lastReceivedSeq = lastReceivedSeq;

        this.onBall = onBall;
        this.onGap = onGap;

        this.socket = null;
        this.pendingEvents = new Map();

        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 10;

        this.reconnectTimer = null;
        this.intentionalClose = false;
    }

    connect() {
        this.intentionalClose = false;

        const url =
            `ws://localhost:3000/ws?matchId=${encodeURIComponent(this.matchId)}` +
            `&since=${this.lastReceivedSeq}`;

        this.socket = new WebSocket(url);

        this.socket.onopen = () => {
            console.log("WebSocket connected");
            this.reconnectAttempts = 0;
        };

        this.socket.onmessage = (message) => {
            const event = JSON.parse(message.data);

            if (event.type === "ball") {
                this.handleBallEvent(event);
            }
        };

        this.socket.onclose = () => {
            console.log("WebSocket disconnected");

            if (!this.intentionalClose) {
                this.scheduleReconnect();
            }
        };

        this.socket.onerror = (error) => {
            console.error("WebSocket error:", error);
        };
    }

    handleBallEvent(event) {
        const expectedSeq = this.lastReceivedSeq + 1;

        // Ignore already processed events
        if (event.seq <= this.lastReceivedSeq) {
            return;
        }

        // Buffer out-of-order events
        if (event.seq > expectedSeq) {
            this.pendingEvents.set(event.seq, event);

            if (this.onGap) {
                this.onGap({
                    expected: expectedSeq,
                    received: event.seq
                });
            }

            return;
        }

        // Process the expected event
        this.processBall(event);

        // Process any consecutive buffered events
        while (this.pendingEvents.has(this.lastReceivedSeq + 1)) {
            const nextEvent = this.pendingEvents.get(
                this.lastReceivedSeq + 1
            );

            this.pendingEvents.delete(nextEvent.seq);

            this.processBall(nextEvent);
        }
    }

    processBall(event) {
        this.lastReceivedSeq = event.seq;

        if (this.onBall) {
            this.onBall(event);
        }
    }

    scheduleReconnect() {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            console.error("Maximum reconnect attempts reached");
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
