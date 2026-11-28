"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

type Mode = "summarize" | "explain" | "rewrite" | "quiz" | "freeform";

interface AiConfig {
  provider: string;
  model: string;
  demo: boolean;
}

interface HistoryEntry {
  id: string;
  mode: Mode;
  prompt: string;
  text: string;
  model: string;
  demo: boolean;
  maxTokens: number;
  createdAt: string;
}

const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: "summarize", label: "Summarize", hint: "3–6 concise key bullets" },
  { id: "explain", label: "Explain", hint: "Beginner-friendly + analogy" },
  { id: "rewrite", label: "Rewrite", hint: "Clearer, polished prose" },
  { id: "quiz", label: "Quiz", hint: "5 MCQs with answer key" },
  { id: "freeform", label: "Freeform", hint: "General helpful assistant" },
];

const API_BASE = (
  process.env.NEXT_PUBLIC_EXP9_API_URL || "http://localhost:4009"
).replace(/\/$/, "");

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2";

export function TextGenClient() {
  const [mode, setMode] = useState<Mode>("summarize");
  const [prompt, setPrompt] = useState("");
  const [maxTokens, setMaxTokens] = useState(400);
  const [config, setConfig] = useState<AiConfig>({
    provider: "gemini",
    model: "gemini-2.5-flash",
    demo: true,
  });

  const [resultText, setResultText] = useState("");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const loadConfig = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/generate/config`);
      if (!res.ok) return;
      const data = (await res.json()) as AiConfig;
      setConfig(data);
      setOffline(false);
    } catch {
      setOffline(true);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadConfig();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadConfig]);

  const handleGenerate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);
    setCopied(false);

    const trimmed = prompt.trim();
    if (trimmed.length < 4 || trimmed.length > 4000) {
      setErrorMsg("Prompt must be between 4 and 4000 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: trimmed, mode, maxTokens }),
      });

      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const detailMsg = body.details
          ? Object.values(body.details).join(" ")
          : body.error;
        throw new Error(detailMsg || `Request failed (${res.status})`);
      }

      setConfig({
        provider: body.provider || "gemini",
        model: body.model || config.model,
        demo: Boolean(body.demo),
      });
      setResultText(body.text || "");
      setOffline(false);

      const entry: HistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        mode,
        prompt: trimmed,
        text: body.text || "",
        model: body.model || config.model,
        demo: Boolean(body.demo),
        maxTokens,
        createdAt: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setHistory((prev) => [entry, ...prev]);
    } catch (err) {
      if (err instanceof TypeError) {
        setOffline(true);
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : "Text generation failed."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(resultText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setErrorMsg("Unable to copy to clipboard.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Experiment 9 · Google Gemini REST API
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              AI Text Studio
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 font-mono text-xs font-semibold text-indigo-800">
              {config.model}
            </span>
            {config.demo && (
              <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 font-mono text-xs font-semibold text-amber-800">
                demo mode
              </span>
            )}
          </div>
        </header>

        {offline && (
          <div
            role="alert"
            className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-semibold">Gemini API server is offline</p>
              <p className="mt-0.5 text-amber-800">
                Start the Express server with{" "}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
                  npm run server:exp9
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

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Prompt & Controls */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
            <div
              role="tablist"
              aria-label="Generation mode"
              className="mb-5 flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1.5"
            >
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === m.id}
                  onClick={() => setMode(m.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${FOCUS_RING} ${
                    mode === m.id
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="exp9-prompt"
                    className="text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Prompt ({MODES.find((m) => m.id === mode)?.hint})
                  </label>
                  <span className="font-mono text-xs text-slate-500">
                    {prompt.length} / 4000
                  </span>
                </div>
                <textarea
                  id="exp9-prompt"
                  rows={6}
                  maxLength={4000}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Paste notes, a topic to explain, or a draft to polish..."
                  className={`w-full resize-y rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 ${FOCUS_RING}`}
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label
                    htmlFor="exp9-max-tokens"
                    className="text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Max Output Tokens
                  </label>
                  <span className="font-mono text-xs font-semibold text-indigo-700">
                    {maxTokens}
                  </span>
                </div>
                <input
                  id="exp9-max-tokens"
                  type="range"
                  min={50}
                  max={800}
                  step={10}
                  value={maxTokens}
                  onChange={(e) => setMaxTokens(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
                >
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`inline-flex w-full items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 ${FOCUS_RING}`}
              >
                {loading ? "Generating..." : "Generate"}
              </button>
            </form>
          </section>

          {/* Result Panel */}
          <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900">Output</h2>
              <button
                type="button"
                disabled={!resultText}
                onClick={() => void handleCopy()}
                className={`rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 ${FOCUS_RING}`}
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>

            <div className="min-h-[220px] flex-1 whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800">
              {resultText ||
                "Generated text will appear here after you submit a prompt."}
            </div>
          </section>
        </div>

        {/* In-session History */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Session History</h2>
          {history.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">
              No generations yet in this session.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {history.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-indigo-100 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-indigo-800">
                        {item.mode}
                      </span>
                      <span className="font-mono text-xs text-slate-500">
                        {item.createdAt} · {item.model}
                        {item.demo ? " (demo)" : ""}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMode(item.mode);
                        setPrompt(item.prompt);
                        setMaxTokens(item.maxTokens);
                        setResultText(item.text);
                      }}
                      className={`text-xs font-semibold text-indigo-700 hover:text-indigo-900 ${FOCUS_RING}`}
                    >
                      Restore
                    </button>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs text-slate-600">
                    {item.prompt}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
