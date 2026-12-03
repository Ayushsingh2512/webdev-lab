import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Web Development Using AI | Lab Practicals",
  description: "Browse all fifteen lab practicals and the BrightPath AI capstone.",
};

const practicals = [
  ["Responsive Portfolio", "HTML and CSS"],
  ["Orbit AI Landing Page", "Bootstrap"],
  ["Study Hub", "JavaScript DOM"],
  ["BrightPath Academy Website", "Next.js"],
  ["Task Manager", "Express and MongoDB"],
  ["Authentication and Roles", "JWT and RBAC"],
  ["Product Catalogue", "REST and Swagger"],
  ["Student Management", "MongoDB aggregation"],
  ["AI Text Studio", "Gemini text generation"],
  ["BrightPath Helpdesk", "Multi-turn chat"],
  ["Content Generator", "Multi-format generation"],
  ["Image Captioning", "Gemini vision"],
  ["Deployment", "GitHub and gateway health"],
  ["Testing and Security", "Test runner and CI"],
  ["BrightPath AI Capstone", "Authenticated workspace"],
] as const;

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12 text-slate-900 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <header className="mb-9 flex flex-wrap items-end justify-between gap-5">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
              Web Development Using AI
            </h1>
            <p className="mt-3 text-slate-600">Fifteen university lab practicals by Ayush Singh.</p>
          </div>
          <Link href="/exp15" className="rounded-xl bg-teal-800 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-900">
            Open BrightPath AI
          </Link>
        </header>
        <nav aria-label="Lab practicals">
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {practicals.map(([title, technology], index) => (
              <li key={title}>
                <Link href={`/exp${index + 1}`} prefetch={false} className="block h-full rounded-xl border border-slate-200 bg-white p-5 hover:border-teal-700 focus-visible:outline-2 focus-visible:outline-teal-700">
                  <span className="font-mono text-xs font-semibold uppercase text-teal-800">
                    Practical {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="mt-2 block font-semibold">{title}</span>
                  <span className="mt-1 block text-sm text-slate-600">{technology}</span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </main>
  );
}
