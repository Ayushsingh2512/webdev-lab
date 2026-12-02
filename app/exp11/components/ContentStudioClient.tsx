"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { apiUrl } from "@/lib/apiBase";

type ContentType = "blog" | "email" | "instagram" | "x" | "linkedin";
type Tone = "professional" | "casual" | "friendly" | "witty" | "persuasive";
type Length = "short" | "medium" | "long";

interface AiConfig {
  provider: string;
  model: string;
  demo: boolean;
}

interface GeneratedItem {
  id: string;
  type: ContentType;
  tone: Tone;
  length: Length;
  topic: string;
  keyPoints: string;
  text: string;
  model: string;
  demo: boolean;
  charCount: number;
}

const CONTENT_TYPES: { id: ContentType; label: string; desc: string }[] = [
  { id: "blog", label: "Blog Post", desc: "SEO title + H2 sections (.md)" },
  { id: "email", label: "Email", desc: "Subject, greeting & sign-off" },
  { id: "instagram", label: "Instagram", desc: "Hook, body & 8–12 hashtags" },
  { id: "x", label: "X Thread", desc: "4–8 numbered posts (<= 280 chars)" },
  { id: "linkedin", label: "LinkedIn", desc: "Hook, bullets & takeaway" },
];

const TONES: Tone[] = [
  "professional",
  "casual",
  "friendly",
  "witty",
  "persuasive",
];

const LENGTHS: { id: Length; label: string }[] = [
  { id: "short", label: "Short (~120w)" },
  { id: "medium", label: "Medium (~300w)" },
  { id: "long", label: "Long (~600w)" },
];

const EXAMPLE_TOPICS = [
  "Why RAG evaluation matters before deploying LLM apps",
  "Announcing our spring cohort for Algorithms & Systems",
  "5 habits that make code reviews faster and kinder",
];

const DEFAULT_API_BASE = apiUrl(11);

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2";

export interface ContentStudioProps {
  apiBase?: string;
  authToken?: string | null;
  onUnauthorized?: () => void;
}

export function ContentStudioClient({
  apiBase,
  authToken,
  onUnauthorized,
}: ContentStudioProps = {}) {
  const API_BASE = (apiBase || DEFAULT_API_BASE).replace(/\/$/, "");
  const [type, setType] = useState<ContentType>("blog");
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState<Tone>("professional");
  const [length, setLength] = useState<Length>("medium");
  const [keyPoints, setKeyPoints] = useState("");

  const [config, setConfig] = useState<AiConfig>({
    provider: "gemini",
    model: "gemini-2.5-flash",
    demo: true,
  });
  const [current, setCurrent] = useState<GeneratedItem | null>(null);
  const [history, setHistory] = useState<GeneratedItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const nextIdRef = useRef(0);

  const loadConfig = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/content/config`, {
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
      });
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as AiConfig;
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

  const handleGenerate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);
    setCopied(false);

    const cleanTopic = topic.trim();
    if (cleanTopic.length < 3 || cleanTopic.length > 1000) {
      setErrorMsg("Topic must be between 3 and 1000 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/content`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          type,
          topic: cleanTopic,
          tone,
          length,
          keyPoints: keyPoints.trim(),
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

      nextIdRef.current += 1;
      const item: GeneratedItem = {
        id: `c-${nextIdRef.current}`,
        type: body.type || type,
        tone: body.tone || tone,
        length: body.length || length,
        topic: cleanTopic,
        keyPoints: keyPoints.trim(),
        text: body.text || "",
        model: body.model || config.model,
        demo: Boolean(body.demo),
        charCount: typeof body.charCount === "number" ? body.charCount : (body.text || "").length,
      };

      setConfig((prev) => ({
        ...prev,
        model: item.model,
        demo: item.demo,
      }));
      setCurrent(item);
      setHistory((prev) => [item, ...prev]);
      setOffline(false);
    } catch (err) {
      if (err instanceof TypeError) {
        setOffline(true);
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : "Content generation failed."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!current?.text) return;
    try {
      await navigator.clipboard.writeText(current.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setErrorMsg("Unable to copy to clipboard.");
    }
  };

  const handleDownload = () => {
    if (!current?.text) return;
    const ext = current.type === "blog" ? "md" : "txt";
    const blob = new Blob([current.text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `brightpath-${current.type}.${ext}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Experiment 11 · Multi-Format AI Content Studio
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Content Generator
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
              <p className="font-semibold">Content Studio API is offline</p>
              <p className="mt-0.5 text-amber-800">
                Start the Express server with{" "}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
                  npm run server:exp11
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

        {/* Format Type Cards */}
        <section aria-label="Content format" className="mb-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {CONTENT_TYPES.map((item) => {
              const selected = type === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setType(item.id)}
                  className={`rounded-2xl border p-4 text-left transition-colors ${FOCUS_RING} ${
                    selected
                      ? "border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="text-sm font-bold text-slate-900">
                    {item.label}
                  </div>
                  <div className="mt-1 text-xs text-slate-600">{item.desc}</div>
                </button>
              );
            })}
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Form Controls */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-6">
            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label
                    htmlFor="exp11-topic"
                    className="text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Topic *
                  </label>
                  <span className="font-mono text-xs text-slate-500">
                    {topic.length} / 1000
                  </span>
                </div>
                <input
                  id="exp11-topic"
                  type="text"
                  maxLength={1000}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="What should we write about?"
                  className={`w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm ${FOCUS_RING}`}
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {EXAMPLE_TOPICS.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => setTopic(ex)}
                      className={`rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-600 hover:border-indigo-300 hover:text-indigo-700 ${FOCUS_RING}`}
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="exp11-tone"
                    className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Tone
                  </label>
                  <select
                    id="exp11-tone"
                    value={tone}
                    onChange={(e) => setTone(e.target.value as Tone)}
                    className={`w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm capitalize ${FOCUS_RING}`}
                  >
                    {TONES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="exp11-length"
                    className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Length
                  </label>
                  <select
                    id="exp11-length"
                    value={length}
                    onChange={(e) => setLength(e.target.value as Length)}
                    className={`w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm ${FOCUS_RING}`}
                  >
                    {LENGTHS.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label
                    htmlFor="exp11-keypoints"
                    className="text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Key Points (optional)
                  </label>
                  <span className="font-mono text-xs text-slate-500">
                    {keyPoints.length} / 1000
                  </span>
                </div>
                <textarea
                  id="exp11-keypoints"
                  rows={4}
                  maxLength={1000}
                  value={keyPoints}
                  onChange={(e) => setKeyPoints(e.target.value)}
                  placeholder="Optional bullets, audience details, or CTA to include..."
                  className={`w-full resize-y rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm ${FOCUS_RING}`}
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
                className={`w-full rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 ${FOCUS_RING}`}
              >
                {loading ? "Generating..." : "Generate Content"}
              </button>
            </form>
          </section>

          {/* Result Panel */}
          <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">Result</h2>
                {current && (
                  <>
                    <span className="rounded-lg bg-indigo-100 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-indigo-800">
                      {current.type}
                    </span>
                    <span className="font-mono text-xs text-slate-500">
                      {current.charCount} chars
                    </span>
                  </>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!current?.text}
                  onClick={() => void handleCopy()}
                  className={`rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 ${FOCUS_RING}`}
                >
                  {copied ? "Copied!" : "Copy"}
                </button>
                <button
                  type="button"
                  disabled={!current?.text}
                  onClick={handleDownload}
                  className={`rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 ${FOCUS_RING}`}
                >
                  Download {current?.type === "blog" ? ".md" : ".txt"}
                </button>
              </div>
            </div>

            <div className="min-h-[300px] flex-1 whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800">
              {current?.text ||
                "Select a format, enter a topic, and click Generate Content."}
            </div>
          </section>
        </div>

        {/* In-session History */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Session History</h2>
          {history.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">
              No content generated yet in this session.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {history.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-indigo-100 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-indigo-800">
                        {item.type}
                      </span>
                      <span className="font-mono text-xs text-slate-500">
                        {item.tone} · {item.length} · {item.charCount} chars
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-slate-800">
                      {item.topic}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setCurrent(item)}
                    className={`shrink-0 text-xs font-semibold text-indigo-700 hover:text-indigo-900 ${FOCUS_RING}`}
                  >
                    View
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
