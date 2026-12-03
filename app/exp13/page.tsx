import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Practical 13 | Deployment" };

const repository = "https://github.com/Ayushsingh2512/webdev-lab";

export default function DeploymentPage() {
  const gateway = process.env.NEXT_PUBLIC_API_BASE?.trim().replace(/\/+$/, "");

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-14">
      <Link href="/" className="text-sm font-semibold text-teal-800 underline">All practicals</Link>
      <h1 className="mt-5 text-3xl font-bold">Practical 13 — Deployment</h1>
      <p className="mt-3 text-slate-600">Verify the source revision, build workflows, and gateway health.</p>
      <ul className="mt-6 space-y-3 text-teal-800 underline">
        <li><a href={repository}>GitHub repository</a></li>
        <li><a href={`${repository}/commits/main`}>Production branch commits</a></li>
        <li><a href={`${repository}/actions`}>GitHub Actions runs</a></li>
        {gateway && <li><a href={`${gateway}/api/health`}>Gateway health endpoint</a></li>}
      </ul>
      {!gateway && <p className="mt-5 text-slate-600">Set NEXT_PUBLIC_API_BASE to enable the gateway health link.</p>}
    </main>
  );
}
