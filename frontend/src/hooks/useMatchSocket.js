import { useEffect, useRef, useState } from "react";
import { MatchWebSocketClient } from "../services/websocket-client.service";

export function useMatchSocket({
    matchId,
    enabled = true,
    since = 0,
    onBall,
    onCommentary,
    onChat,
    onLeaderboard,
    onResult,
    onWicket
}) {
    const [connectionStatus, setConnectionStatus] =
        useState("disconnected");

    // Keep the latest callbacks without reconnecting the socket.
    const callbacksRef = useRef({});

    useEffect(() => {
    callbacksRef.current = {
        onBall,
        onCommentary,
        onChat,
        onLeaderboard,
        onResult,
        onWicket,
    };
    }, [
        onBall,
        onCommentary,
        onChat,
        onLeaderboard,
        onResult,
        onWicket,
    ]);

    useEffect(() => {
        if (!enabled || !matchId) return;

        const client = new MatchWebSocketClient({
            matchId,
            lastReceivedSeq: since,

            onBall: (event) =>
                callbacksRef.current.onBall?.(event),

            onCommentary: (event) =>
                callbacksRef.current.onCommentary?.(event),

            onChat: (event) =>
                callbacksRef.current.onChat?.(event),

            onLeaderboard: (event) =>
                callbacksRef.current.onLeaderboard?.(event),

            onWicket: (event) =>
                callbacksRef.current.onWicket?.(event),

            onStatus: (status) =>
                setConnectionStatus(status),

            onGap: (gap) => {
                console.warn("Ball sequence gap:", gap);
                callbacksRef.current.onGap?.(gap);
            },
            onResult: (result) =>
                callbacksRef.current.onResult?.(result)
            });

        

        client.connect();

        return () => {
            client.disconnect();
        };

        // `since` is the initial sequence for this connection.
        // Subsequent ball events update the client's own sequence.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [matchId, enabled]);

    return { connectionStatus };
}