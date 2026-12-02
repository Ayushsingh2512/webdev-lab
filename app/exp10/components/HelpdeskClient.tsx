"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { apiUrl } from "@/lib/apiBase";

interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
}

interface ChatConfig {
  provider: string;
  model: string;
  demo: boolean;
}

const SUGGESTION_CHIPS = [
  "What courses do you offer?",
  "How much do your package tiers cost?",
  "How do admissions and diagnostics work?",
  "How can I contact an advisor?",
];

const INITIAL_GREETING: ChatMessage = {
  id: "welcome",
  role: "model",
  text: "Hi! I'm the BrightPath Academy virtual helpdesk assistant. Ask me about our courses, batch sizes, package tiers, or admissions.",
};

const DEFAULT_API_BASE = apiUrl(10);

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2";

export interface HelpdeskClientProps {
  apiBase?: string;
  authToken?: string | null;
  onUnauthorized?: () => void;
}

export function HelpdeskClient({
  apiBase,
  authToken,
  onUnauthorized,
}: HelpdeskClientProps = {}) {
  const API_BASE = (apiBase || DEFAULT_API_BASE).replace(/\/$/, "");
  // Keep sessionId strictly in React state (never localStorage)
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_GREETING]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [offline, setOffline] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [config, setConfig] = useState<ChatConfig>({
    provider: "gemini",
    model: "gemini-2.5-flash",
    demo: true,
  });

  const bottomRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(0);

  const loadConfig = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/chat/config`, {
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
      });
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as ChatConfig;
      setConfig(data);
      setOffline(false);
    } catch {
      setOffline(true);
    }
  }, [API_BASE, authToken, onUnauthorized]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadConfig();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadConfig]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const sendMessage = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || typing) return;

    setErrorMsg(null);
    setInput("");

    nextIdRef.current += 1;
    const userMsg: ChatMessage = {
      id: `u-${nextIdRef.current}`,
      role: "user",
      text: clean,
    };
    setMessages((prev) => [...prev, userMsg]);
    setTyping(true);

    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          message: clean,
          ...(sessionId ? { sessionId } : {}),
        }),
      });

      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }

      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const detailMsg = body.details
          ? Object.values(body.details).join(" ")
          : body.error;
        throw new Error(detailMsg || `Request failed (${res.status})`);
      }

      if (body.sessionId) {
        setSessionId(body.sessionId);
      }
      setConfig((prev) => ({
        ...prev,
        model: body.model || prev.model,
        demo: Boolean(body.demo),
      }));
      setOffline(false);

      nextIdRef.current += 1;
      const botMsg: ChatMessage = {
        id: `m-${nextIdRef.current}`,
        role: "model",
        text: body.reply || "I'm sorry, I couldn't generate a response.",
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      if (err instanceof TypeError) {
        setOffline(true);
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : "Failed to send message."
        );
      }
    } finally {
      setTyping(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const handleReset = async () => {
    setErrorMsg(null);
    const activeSession = sessionId;
    setSessionId(null);
    setMessages([INITIAL_GREETING]);

    if (activeSession) {
      try {
        await fetch(`${API_BASE}/api/chat/${activeSession}`, {
          method: "DELETE",
          headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
        });
      } catch {
        // Ignore network errors on reset
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto flex max-w-4xl flex-col px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-teal-700">
              Experiment 10 · Multi-Turn AI Helpdesk
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              BrightPath Academy Helpdesk
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 font-mono text-xs font-semibold text-teal-800">
              {config.model}
            </span>
            {config.demo && (
              <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 font-mono text-xs font-semibold text-amber-800">
                demo mode
              </span>
            )}
            <button
              type="button"
              onClick={() => void handleReset()}
              className={`rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 ${FOCUS_RING}`}
            >
              Reset conversation
            </button>
          </div>
        </header>

        {/* Demo mode notice */}
        {config.demo && !offline && (
          <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
            <strong>Demo Mode Active:</strong> <code>GEMINI_API_KEY</code> is
            not set on the server, so responses come from the built-in
            BrightPath FAQ responder.
          </div>
        )}

        {/* Offline Banner */}
        {offline && (
          <div
            role="alert"
            className="mb-4 flex flex-col justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-semibold">Helpdesk API is offline</p>
              <p className="mt-0.5 text-amber-800">
                Start the Express server with{" "}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
                  npm run server:exp10
                </code>{" "}
                and retry.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadConfig()}
              className={`shrink-0 rounded-xl bg-amber-900 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800 ${FOCUS_RING}`}
            >
              Retry
            </button>
          </div>
        )}

        {/* Chat Window */}
        <section
          aria-label="Helpdesk conversation"
          className="flex h-[480px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isUser
                        ? "bg-teal-700 text-white"
                        : "border border-slate-200 bg-slate-50 text-slate-800"
                    }`}
                  >
                    <p className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-wider opacity-75">
                      {isUser ? "You" : "BrightPath Assistant"}
                    </p>
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  </div>
                </div>
              );
            })}

            {typing && (
              <div className="flex justify-start" aria-live="polite">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
                  <span className="font-mono text-xs">
                    BrightPath Assistant is typing...
                  </span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Suggestion Chips */}
          <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-2.5">
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTION_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={typing}
                  onClick={() => void sendMessage(chip)}
                  className={`rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:border-teal-400 hover:bg-teal-50 disabled:opacity-50 ${FOCUS_RING}`}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-slate-200 bg-white p-3 sm:p-4"
          >
            {errorMsg && (
              <p
                role="alert"
                className="mb-2 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700"
              >
                {errorMsg}
              </p>
            )}
            <div className="flex gap-2">
              <label htmlFor="exp10-message" className="sr-only">
                Ask BrightPath Academy helpdesk
              </label>
              <input
                id="exp10-message"
                type="text"
                maxLength={2000}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about courses, fees, batches, or admissions..."
                className={`flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 ${FOCUS_RING}`}
              />
              <button
                type="submit"
                disabled={typing || !input.trim()}
                className={`shrink-0 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50 ${FOCUS_RING}`}
              >
                Send
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
