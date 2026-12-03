import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Practical 14 | Testing and Security" };

const repository = "https://github.com/Ayushsingh2512/webdev-lab";

export default function TestingPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-14">
      <Link href="/" className="text-sm font-semibold text-teal-800 underline">All practicals</Link>
      <h1 className="mt-5 text-3xl font-bold">Practical 14 — Testing and Security</h1>
      <p className="mt-3 text-slate-600">
        Run the validation and Express integration tests from the repository root.
      </p>
      <pre className="mt-5 rounded-xl bg-slate-950 p-4 text-white"><code>npm test</code></pre>
      <ul className="mt-6 space-y-3 text-teal-800 underline">
        <li><a href={`${repository}/actions`}>View actual CI run results</a></li>
        <li><a href={`${repository}/blob/main/SECURITY_REVIEW.md`}>Read the security review</a></li>
      </ul>
    </main>
  );
}
