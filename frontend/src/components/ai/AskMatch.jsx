
import { useState, useRef, useEffect } from "react";
import { Bot, Send, User, Loader2, Sparkles, Volume2, Pause, Play, X } from "lucide-react";

import { askMatchQuestion } from "../../api/ai.api";

const AskMatch = ({ matchId }) => {
    const [question, setQuestion] = useState("");
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Voice state
    const [speakingMessageId, setSpeakingMessageId] = useState(null);
    const [voicePaused, setVoicePaused] = useState(false);
    const utteranceRef = useRef(null);
    const synthRef = useRef(null);

    useEffect(() => {
        synthRef.current = window.speechSynthesis;

        return () => {
            if (synthRef.current) {
                synthRef.current.cancel();
            }
        };
    }, []);

    const speak = (text, messageId) => {
        if (!window.speechSynthesis) {
            setError("Voice synthesis is not supported in this browser.");
            return;
        }

        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1;
        utterance.pitch = 1;
        utterance.volume = 1;

        utterance.onstart = () => {
            setSpeakingMessageId(messageId);
            setVoicePaused(false);
        };

        utterance.onend = () => {
            if (speakingMessageId === messageId) {
                setSpeakingMessageId(null);
                setVoicePaused(false);
            }
        };

        utterance.onerror = () => {
            if (speakingMessageId === messageId) {
                setSpeakingMessageId(null);
                setVoicePaused(false);
            }
        };

        utteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
    };

    const pauseVoice = () => {
        if (window.speechSynthesis && window.speechSynthesis.speaking) {
            window.speechSynthesis.pause();
            setVoicePaused(true);
        }
    };

    const resumeVoice = () => {
        if (window.speechSynthesis && window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
            setVoicePaused(false);
        }
    };

    const stopVoice = () => {
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
            setSpeakingMessageId(null);
            setVoicePaused(false);
        }
    };

    const isSpeaking = (messageId) => speakingMessageId === messageId;

    const handleAskQuestion = async (e) => {
        e.preventDefault();

        const trimmedQuestion = question.trim();

        if (trimmedQuestion.length < 3 || loading) {
            return;
        }

        if (trimmedQuestion.length > 300) {
            setError("Question cannot exceed 300 characters.");
            return;
        }

        const userMessage = {
            id: Date.now(),
            role: "user",
            content: trimmedQuestion
        };

        setMessages((previous) => [...previous, userMessage]);
        setQuestion("");
        setLoading(true);
        setError("");

        try {
            const response = await askMatchQuestion(
                matchId,
                trimmedQuestion
            );

            const aiMessage = {
                id: Date.now() + 1,
                role: "assistant",
                content: response.data.answer
            };

            setMessages((previous) => [
                ...previous,
                aiMessage
            ]);

            // Auto-speak the AI answer
            speak(response.data.answer, aiMessage.id);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to get an answer. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-150 flex-col overflow-hidden rounded-2xl border border-slate-800 bg-brand-card">

            {/* Header */}
            <div className="flex items-center gap-3 border-b border-slate-800 p-5">
                <div className="rounded-xl bg-blue-500/10 p-3">
                    <Sparkles className="h-6 w-6 text-blue-400" />
                </div>

                <div>
                    <h2 className="font-bold text-white">
                        Ask the Match
                    </h2>

                    <p className="text-xs text-slate-400">
                        Your AI-powered cricket assistant
                    </p>
                </div>
            </div>

            {/* Conversation */}
            <div className="flex-1 space-y-5 overflow-y-auto p-5">

                {messages.length === 0 && (
                    <div className="flex h-full flex-col items-center justify-center text-center">

                        <Bot className="mb-4 h-14 w-14 text-blue-400" />

                        <h3 className="text-lg font-semibold text-white">
                            Ask anything about this match
                        </h3>

                        <p className="mt-2 max-w-sm text-sm text-slate-400">
                            Get match insights, player statistics,
                            scores and delivery information.
                        </p>

                        <div className="mt-6 flex flex-wrap justify-center gap-2">
                            {[
                                "Who scored the most runs?",
                                "How many wickets have fallen?",
                                "What is the current run rate?"
                            ].map((suggestion) => (
                                <button
                                    key={suggestion}
                                    type="button"
                                    onClick={() => setQuestion(suggestion)}
                                    className="rounded-full border border-slate-700 px-3 py-2 text-xs text-slate-300 transition hover:border-blue-500 hover:text-white"
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {messages.map((message) => (
                    <div
                        key={message.id}
                        className={`flex gap-3 ${
                            message.role === "user"
                                ? "justify-end"
                                : "justify-start"
                        }`}
                    >
                        {message.role === "assistant" && (
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/10">
                                <Bot className="h-5 w-5 text-blue-400" />
                            </div>
                        )}

                        <div
                            className={`max-w-[85%] rounded-2xl p-4 ${
                                message.role === "user"
                                    ? "bg-blue-600 text-white"
                                    : "bg-slate-800 text-slate-200"
                            }`}
                        >
                            <div className="mb-2 flex items-center gap-2 text-xs font-semibold opacity-70">
                                {message.role === "user" ? (
                                    <>
                                        <User size={14} />
                                        You
                                    </>
                                ) : (
                                    <>
                                        <Bot size={14} />
                                        AI Assistant
                                    </>
                                )}
                            </div>

                            <p className="whitespace-pre-wrap text-sm leading-relaxed">
                                {message.content}
                            </p>

                            {message.role === "assistant" && (
                                <div className="mt-3 flex items-center gap-2">
                                    {isSpeaking(message.id) ? (
                                        voicePaused ? (
                                            <button
                                                onClick={resumeVoice}
                                                className="flex items-center gap-1 rounded-lg bg-amber-500/20 px-2 py-1.5 text-xs text-amber-400 hover:bg-amber-500/30"
                                            >
                                                <Play size={14} />
                                                Resume
                                            </button>
                                        ) : (
                                            <button
                                                onClick={pauseVoice}
                                                className="flex items-center gap-1 rounded-lg bg-amber-500/20 px-2 py-1.5 text-xs text-amber-400 hover:bg-amber-500/30"
                                            >
                                                <Pause size={14} />
                                                Pause
                                            </button>
                                        )
                                    ) : (
                                        <button
                                            onClick={() => speak(message.content, message.id)}
                                            className="flex items-center gap-1 rounded-lg border border-slate-600 px-2 py-1.5 text-xs text-slate-300 hover:bg-slate-700 hover:text-white"
                                        >
                                            <Volume2 size={14} />
                                            Speak
                                        </button>
                                    )}

                                    <button
                                        onClick={stopVoice}
                                        className="flex items-center gap-1 rounded-lg border border-red-500/30 px-2 py-1.5 text-xs text-red-400 hover:bg-red-500/10"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            )}
                        </div>

                        {message.role === "user" && (
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-700">
                                <User className="h-5 w-5 text-slate-300" />
                            </div>
                        )}
                    </div>
                ))}

                {loading && (
                    <div className="flex items-center gap-3 text-sm text-slate-400">
                        <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
                        Analyzing match data...
                    </div>
                )}
            </div>

            {/* Error */}
            {error && (
                <div className="mx-5 mb-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                    {error}
                </div>
            )}

            {/* Input */}
            <form
                onSubmit={handleAskQuestion}
                className="border-t border-slate-800 p-4"
            >
                <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 p-2">

                    <input
                        type="text"
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="Ask about this match..."
                        maxLength={300}
                        disabled={loading}
                        className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500"
                    />

                    <button
                        type="submit"
                        disabled={loading || question.trim().length < 3}
                        className="rounded-lg bg-brand-gold p-3 text-slate-950 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        {loading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Send className="h-4 w-4" />
                        )}
                    </button>
                </div>

                <p className="mt-2 text-right text-xs text-slate-500">
                    {question.length}/300 characters
                </p>
            </form>
        </div>
    );
};

export default AskMatch;
