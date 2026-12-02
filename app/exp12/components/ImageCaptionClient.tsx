/* eslint-disable @next/next/no-img-element */
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type KeyboardEvent,
} from "react";
import { apiUrl } from "@/lib/apiBase";

type CaptionMode = "caption" | "alttext" | "tags" | "detailed";

interface AiConfig {
  provider: string;
  model: string;
  demo: boolean;
}

interface HistoryEntry {
  id: string;
  mode: CaptionMode;
  thumbnailUrl: string;
  result: string | string[];
  model: string;
  demo: boolean;
}

const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_BYTES = 4 * 1024 * 1024; // 4 MB

const MODES: { id: CaptionMode; label: string; desc: string }[] = [
  { id: "caption", label: "Caption", desc: "One clear sentence" },
  { id: "alttext", label: "Alt Text", desc: "WCAG < 125 chars" },
  { id: "tags", label: "Tags", desc: "8–10 keyword chips" },
  { id: "detailed", label: "Detailed", desc: "3–4 sentence overview" },
];

const DEFAULT_API_BASE = apiUrl(12);

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2";

export interface ImageCaptionProps {
  apiBase?: string;
  authToken?: string | null;
  onUnauthorized?: () => void;
}

/**
 * Generates a small (~80px) thumbnail data URL so in-session history
 * never retains full-resolution uploaded images in memory.
 */
function createThumbnail(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const size = 80;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve("");
        return;
      }
      const scale = Math.max(size / img.width, size / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
      resolve(canvas.toDataURL("image/jpeg", 0.7));
    };
    img.onerror = () => resolve("");
    img.src = dataUrl;
  });
}

export function ImageCaptionClient({
  apiBase,
  authToken,
  onUnauthorized,
}: ImageCaptionProps = {}) {
  const API_BASE = (apiBase || DEFAULT_API_BASE).replace(/\/$/, "");
  const [mode, setMode] = useState<CaptionMode>("caption");
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [fileInfo, setFileInfo] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [config, setConfig] = useState<AiConfig>({
    provider: "gemini",
    model: "gemini-2.5-flash",
    demo: true,
  });
  const [result, setResult] = useState<string | string[] | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const nextIdRef = useRef(0);

  const loadConfig = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/image/config`, {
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

  const handleFile = (file: File | undefined) => {
    setFileError(null);
    setApiError(null);
    if (!file) return;

    if (!ALLOWED_TYPES.has(file.type)) {
      setFileError("Only PNG, JPEG, and WebP images are supported.");
      return;
    }

    if (file.size > MAX_BYTES) {
      setFileError("Image must be 4 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageDataUrl(reader.result);
        setFileInfo(`${file.name} (${(file.size / 1024).toFixed(0)} KB)`);
        setResult(null);
      }
    };
    reader.onerror = () => {
      setFileError("Failed to read the selected file.");
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    handleFile(event.dataTransfer.files?.[0]);
  };

  const handleZoneKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      fileInputRef.current?.click();
    }
  };

  const handleGenerate = async () => {
    if (!imageDataUrl) {
      setFileError("Please select an image first.");
      return;
    }

    setLoading(true);
    setApiError(null);
    setCopied(false);

    try {
      const res = await fetch(`${API_BASE}/api/image/caption`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({ image: imageDataUrl, mode }),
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

      const nextResult = body.result as string | string[];
      setResult(nextResult);
      setConfig((prev) => ({
        ...prev,
        model: body.model || prev.model,
        demo: Boolean(body.demo),
      }));
      setOffline(false);

      const thumb = await createThumbnail(imageDataUrl);
      nextIdRef.current += 1;
      setHistory((prev) => [
        {
          id: `img-${nextIdRef.current}`,
          mode,
          thumbnailUrl: thumb,
          result: nextResult,
          model: body.model || config.model,
          demo: Boolean(body.demo),
        },
        ...prev,
      ]);
    } catch (err) {
      if (err instanceof TypeError) {
        setOffline(true);
      } else {
        setApiError(
          err instanceof Error ? err.message : "Image captioning failed."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const resultAsText = Array.isArray(result) ? result.join(", ") : result || "";

  const handleCopy = async () => {
    if (!resultAsText) return;
    try {
      await navigator.clipboard.writeText(resultAsText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setApiError("Unable to copy to clipboard.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Experiment 12 · Gemini Vision Captioning
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              AI Image Captioning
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

        {/* Privacy Notice */}
        <p className="mb-6 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600">
          <strong>Privacy notice:</strong> Selected images are sent to Google
          Gemini for analysis and are not stored by this app. Avoid uploading
          private or sensitive photos.
        </p>

        {offline && (
          <div
            role="alert"
            className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-semibold">Vision API is offline</p>
              <p className="mt-0.5 text-amber-800">
                Start the Express server with{" "}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
                  npm run server:exp12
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
          {/* Upload + Mode Controls */}
          <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-6">
            <div
              role="button"
              tabIndex={0}
              aria-label="Upload an image via drag and drop or keyboard"
              onKeyDown={handleZoneKeyDown}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`flex min-h-[190px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${FOCUS_RING} ${
                isDragging
                  ? "border-indigo-500 bg-indigo-50/70"
                  : "border-slate-300 bg-slate-50 hover:border-indigo-400"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />

              {imageDataUrl ? (
                <div className="space-y-2">
                  <img
                    src={imageDataUrl}
                    alt="Selected preview"
                    className="mx-auto max-h-44 rounded-xl border border-slate-200 object-contain"
                  />
                  <p className="font-mono text-xs text-slate-600">{fileInfo}</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-slate-800">
                    Drag &amp; drop an image here, or click to choose
                  </p>
                  <p className="text-xs text-slate-500">
                    PNG, JPEG, or WebP · Max 4 MB
                  </p>
                </div>
              )}
            </div>

            {fileError && (
              <p
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
              >
                {fileError}
              </p>
            )}

            {/* Mode Selector */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                Output Mode
              </p>
              <div className="grid grid-cols-2 gap-2">
                {MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={mode === m.id}
                    onClick={() => setMode(m.id)}
                    className={`rounded-xl border p-3 text-left transition-colors ${FOCUS_RING} ${
                      mode === m.id
                        ? "border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600"
                        : "border-slate-200 bg-slate-50 hover:border-slate-300"
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-900">
                      {m.label}
                    </div>
                    <div className="text-[11px] text-slate-600">{m.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {apiError && (
              <p
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
              >
                {apiError}
              </p>
            )}

            <button
              type="button"
              disabled={loading || !imageDataUrl}
              onClick={() => void handleGenerate()}
              className={`w-full rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 ${FOCUS_RING}`}
            >
              {loading ? "Analyzing image..." : "Generate"}
            </button>
          </section>

          {/* Result Panel */}
          <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900">Result</h2>
              <button
                type="button"
                disabled={!resultAsText}
                onClick={() => void handleCopy()}
                className={`rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 ${FOCUS_RING}`}
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>

            <div className="min-h-[240px] flex-1 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800">
              {Array.isArray(result) ? (
                <ul className="flex flex-wrap gap-2">
                  {result.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 font-mono text-xs font-medium text-indigo-800"
                    >
                      #{tag}
                    </li>
                  ))}
                </ul>
              ) : result ? (
                <p className="whitespace-pre-wrap">{result}</p>
              ) : (
                <p className="text-slate-500">
                  Upload an image and click Generate to see the caption, alt
                  text, tags, or detailed description.
                </p>
              )}
            </div>
          </section>
        </div>

        {/* In-session History (thumbnail + result only) */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Session History</h2>
          {history.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">
              No image analyses yet in this session.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {history.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                >
                  {item.thumbnailUrl && (
                    <img
                      src={item.thumbnailUrl}
                      alt="History thumbnail"
                      className="h-14 w-14 shrink-0 rounded-lg border border-slate-200 object-cover"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-indigo-100 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-indigo-800">
                        {item.mode}
                      </span>
                      <span className="font-mono text-xs text-slate-500">
                        {item.model}
                        {item.demo ? " (demo)" : ""}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-700">
                      {Array.isArray(item.result)
                        ? item.result.map((t) => `#${t}`).join(" ")
                        : item.result}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
