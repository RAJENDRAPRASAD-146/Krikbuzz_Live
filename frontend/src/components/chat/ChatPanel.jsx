
import { useEffect, useState } from "react";
import { Send, MessageCircle, Loader2 } from "lucide-react";

import { sendChatMessage, getChatHistory } from "../../api/chat.api";
import { useAuth } from "../../hooks/useAuth";

const ChatPanel = ({ matchId, incomingMessage}) => {
    const { user } = useAuth();

    const [messages, setMessages] = useState([]);
    const [text, setText] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    // Fetch initial chat history
    useEffect(() => {
        const fetchMessages = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getChatHistory(matchId, {
                    limit: 20
                });

                // Backend returns newest first.
                // Reverse it for chronological display.
                setMessages(
                    [...response.data.messages].reverse()
                );
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Failed to load chat messages."
                );
            } finally {
                setLoading(false);
            }
        };

        if (matchId) {
            fetchMessages();
        }
    }, [matchId]);

    // Receive messages from WebSocket
useEffect(() => {
    if (!incomingMessage) return;

    // Ignore messages belonging to another match
    if (incomingMessage.matchId !== matchId) return;

    const newMessage = incomingMessage.data;

    if (!newMessage?._id) return;

    setMessages((previousMessages) => {
        // Prevent duplicate messages
        const alreadyExists = previousMessages.some(
            (message) => message._id === newMessage._id
        );

        if (alreadyExists) return previousMessages;

        return [...previousMessages, newMessage];
    });
}, [incomingMessage, matchId]);

    // Send a message
    const handleSendMessage = async (e) => {
        e.preventDefault();

        const trimmedText = text.trim();

        if (!trimmedText || sending) return;

        try {
            setSending(true);
            setError("");

            const response = await sendChatMessage(
                matchId,
                trimmedText
            );

            const newMessage = response.data;

            setMessages((previousMessages) => {
                const alreadyExists = previousMessages.some(
                    (message) => message._id === newMessage._id
                );

                if (alreadyExists) return previousMessages;

                return [...previousMessages, newMessage];
            });

            setText("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to send your message."
            );
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="flex h-150 flex-col overflow-hidden rounded-2xl border border-slate-800 bg-brand-card">

            {/* Header */}
            <div className="flex items-center gap-3 border-b border-slate-800 p-4">
                <div className="rounded-xl bg-blue-500/10 p-2">
                    <MessageCircle className="h-5 w-5 text-blue-400" />
                </div>

                <div>
                    <h3 className="font-semibold text-white">
                        Fan Chat
                    </h3>
                    <p className="text-xs text-slate-400">
                        Chat with other cricket fans
                    </p>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-4 overflow-y-auto p-4">

                {loading && (
                    <div className="flex h-full items-center justify-center">
                        <Loader2 className="h-6 w-6 animate-spin text-blue-400" />
                    </div>
                )}

                {!loading && messages.length === 0 && (
                    <div className="flex h-full flex-col items-center justify-center text-center">
                        <MessageCircle className="mb-3 h-10 w-10 text-slate-600" />

                        <p className="font-medium text-slate-300">
                            No messages yet
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                            Start the conversation!
                        </p>
                    </div>
                )}

                {!loading && messages.map((message) => {
                    const isOwnMessage =
                        message.user?._id === user?._id;

                    return (
                        <div
                            key={message._id}
                            className={`flex ${
                                isOwnMessage
                                    ? "justify-end"
                                    : "justify-start"
                            }`}
                        >
                            <div
                                className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                                    isOwnMessage
                                        ? "rounded-br-sm bg-blue-600 text-white"
                                        : "rounded-bl-sm bg-slate-800 text-slate-100"
                                }`}
                            >
                                <p className="mb-1 text-xs font-semibold opacity-80">
                                    {isOwnMessage
                                        ? "You"
                                        : message.user?.name || "Fan"}
                                </p>

                                <p className="wrap-break-word text-sm">
                                    {message.message}
                                </p>

                                <p className="mt-2 text-right text-[10px] opacity-60">
                                    {new Date(
                                        message.createdAt
                                    ).toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit"
                                    })}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Error */}
            {error && (
                <div className="mx-4 mb-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">
                    {error}
                </div>
            )}

            {/* Message input */}
            <form
                onSubmit={handleSendMessage}
                className="border-t border-slate-800 p-4"
            >
                <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 p-2">

                    <input
                        type="text"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Share your thoughts..."
                        maxLength={500}
                        disabled={sending}
                        className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-slate-500"
                    />

                    <button
                        type="submit"
                        disabled={!text.trim() || sending}
                        className="rounded-lg bg-yellow-400 p-3 text-slate-950 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        {sending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Send className="h-4 w-4" />
                        )}
                    </button>
                </div>

                <div className="mt-2 text-right text-xs text-slate-500">
                    {text.length}/500 characters
                </div>
            </form>
        </div>
    );
};

export default ChatPanel;
