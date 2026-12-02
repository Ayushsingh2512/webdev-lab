"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { NAV_LINKS } from "../_data/academy";
import { validateEmail } from "../_lib/validation";

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900";

/**
 * Shared footer for BrightPath Academy (/exp4) featuring a compact
 * newsletter signup form powered by validateEmail().
 */
export interface FooterLink {
  readonly label: string;
  readonly href: string;
}

export function Footer({
  links = NAV_LINKS,
}: {
  links?: readonly FooterLink[];
} = {}) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>(undefined);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const emailError = validateEmail(email);

    if (emailError) {
      setError(emailError);
      setSubscribed(false);
      return;
    }

    setError(undefined);
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="border-t border-slate-800 bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 md:grid-cols-12 lg:px-8">
        <div className="md:col-span-4">
          <div className="text-lg font-bold text-white">BrightPath Academy</div>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Small-cohort coaching in mathematics, computer science, and applied
            AI—built around first-principles mastery.
          </p>
        </div>

        <div className="md:col-span-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Explore
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`rounded text-slate-300 transition-colors hover:text-white ${FOCUS_RING}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Study Digest Newsletter
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Monthly problem-solving notes and upcoming cohort dates. No spam.
          </p>

          <form noValidate onSubmit={handleSubmit} className="mt-3">
            <div className="flex flex-col gap-2 sm:flex-row">
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address for newsletter
              </label>
              <input
                id="footer-newsletter-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(undefined);
                  if (subscribed) setSubscribed(false);
                }}
                placeholder="you@example.com"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "footer-newsletter-error" : undefined}
                className={`w-full rounded-xl border bg-slate-800 px-3.5 py-2 text-sm text-white placeholder:text-slate-400 ${
                  error ? "border-rose-400" : "border-slate-700"
                } ${FOCUS_RING}`}
              />
              <button
                type="submit"
                className={`shrink-0 rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-500 ${FOCUS_RING}`}
              >
                Subscribe
              </button>
            </div>

            {error && (
              <p
                id="footer-newsletter-error"
                role="alert"
                className="mt-2 text-xs text-rose-300"
              >
                {error}
              </p>
            )}

            {subscribed && !error && (
              <p
                role="status"
                aria-live="polite"
                className="mt-2 text-xs text-teal-300"
              >
                You&apos;re subscribed to the BrightPath monthly study digest.
              </p>
            )}
          </form>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 px-4 py-5 text-xs text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <p>&copy; 2026 BrightPath Academy. All rights reserved.</p>
          <p>admissions@brightpath-academy.example</p>
        </div>
      </div>
    </footer>
  );
}
