"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/apiClient";
import { AuthGuard } from "../_components/AuthGuard";
import { useAuth } from "../_context/AuthContext";

interface AiConfig {
  provider: string;
  model: string;
  demo: boolean;
}

function DashboardContent() {
  const { user, token, handleUnauthorized } = useAuth();
  const [aiConfig, setAiConfig] = useState<AiConfig>({
    provider: "gemini",
    model: "gemini-2.5-flash",
    demo: true,
  });

  useEffect(() => {
    if (!token) return;
    let active = true;

    const timer = setTimeout(() => {
      void (async () => {
        try {
          const cfg = await apiFetch<AiConfig>("/api/generate/config", {
            token,
            onUnauthorized: handleUnauthorized,
          });
          if (active) setAiConfig(cfg);
        } catch {
          // Non-fatal if gateway is offline
        }
      })();
    }, 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [token, handleUnauthorized]);

  const cards = [
    {
      title: "Content Studio",
      desc: "Generate blog posts, emails, X threads, Instagram captions, and LinkedIn posts.",
      href: "/exp15/studio",
      badge: "Exp 11",
    },
    {
      title: "Helpdesk Chat",
      desc: "Multi-turn virtual advisor for BrightPath Academy courses, fees, and admissions.",
      href: "/exp15/chat",
      badge: "Exp 10",
    },
    {
      title: "Image Captioning",
      desc: "Generate captions, WCAG alt text, keyword tags, and detailed visual descriptions.",
      href: "/exp15/images",
      badge: "Exp 12",
    },
  ];

  if (user?.role === "admin") {
    cards.push({
      title: "Student Directory",
      desc: "Admin-only student CRUD, course statistics, and GPA aggregation.",
      href: "/exp15/students",
      badge: "Exp 8 · Admin",
    });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-teal-700">
            Authenticated Workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Welcome, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Signed in as <span className="font-mono">{user?.email}</span> (
            <span className="font-semibold uppercase">{user?.role}</span>)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 font-mono text-xs font-semibold text-indigo-800">
            {aiConfig.provider}: {aiConfig.model}
          </span>
          {aiConfig.demo && (
            <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 font-mono text-xs font-semibold text-amber-800">
              demo mode
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-colors hover:border-teal-500"
          >
            <div>
              <span className="inline-block rounded-lg bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                {card.badge}
              </span>
              <h2 className="mt-3 text-lg font-bold text-slate-900">
                {card.title}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">{card.desc}</p>
            </div>
            <span className="mt-5 font-mono text-xs font-semibold text-teal-700">
              Open tool -&gt;
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function Exp15DashboardPage() {
  return (
    <AuthGuard>
      <DashboardContent />
    </AuthGuard>
  );
}
