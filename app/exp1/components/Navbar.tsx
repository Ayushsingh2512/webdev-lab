"use client";

import { useEffect, useState } from "react";
import { NAV_DATA } from "../data";

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0d12]";

/**
 * Sticky top navigation bar with desktop anchor links and a collapsible
 * mobile hamburger menu below the `md` (768px) breakpoint.
 */
export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile drawer on Escape for keyboard accessibility.
  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0b0d12]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <a
          href={NAV_DATA.brandHref}
          onClick={() => setMenuOpen(false)}
          className={`inline-flex items-center gap-2 rounded-lg px-1.5 py-1 font-mono text-sm font-semibold tracking-tight text-zinc-100 transition-colors hover:text-teal-300 motion-reduce:transition-none ${FOCUS_RING}`}
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-gradient-to-tr from-indigo-400 to-teal-300"
          />
          <span>{NAV_DATA.brand}</span>
        </a>

        {/* Desktop navigation (md and up) */}
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_DATA.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`rounded-lg px-3.5 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/5 hover:text-white motion-reduce:transition-none ${FOCUS_RING}`}
            >
              {link.label}
            </a>
          ))}
          <a
            href={NAV_DATA.ctaHref}
            className={`ml-3 inline-flex items-center rounded-xl border border-indigo-400/30 bg-indigo-500/15 px-4 py-2 font-mono text-xs font-medium text-indigo-200 transition-colors hover:border-teal-400/40 hover:bg-teal-500/15 hover:text-teal-200 motion-reduce:transition-none ${FOCUS_RING}`}
          >
            {NAV_DATA.ctaLabel}
          </a>
        </nav>

        {/* Mobile hamburger toggle (below md) */}
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-menu"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((prev) => !prev)}
          className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-200 transition-colors hover:bg-white/10 md:hidden motion-reduce:transition-none ${FOCUS_RING}`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            {menuOpen ? (
              <>
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </>
            ) : (
              <>
                <path d="M4 7h16" />
                <path d="M4 12h16" />
                <path d="M4 17h16" />
              </>
            )}
          </svg>
        </button>
      </div>

      {/* Collapsible mobile menu */}
      {menuOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile navigation"
          className="border-t border-white/10 bg-[#0b0d12]/95 px-4 py-4 backdrop-blur-xl sm:px-6 md:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_DATA.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/5 hover:text-white motion-reduce:transition-none ${FOCUS_RING}`}
              >
                {link.label}
              </a>
            ))}
            <a
              href={NAV_DATA.ctaHref}
              onClick={() => setMenuOpen(false)}
              className={`mt-2 inline-flex items-center justify-center rounded-xl border border-indigo-400/30 bg-indigo-500/15 px-4 py-2.5 font-mono text-xs font-medium text-indigo-200 transition-colors hover:border-teal-400/40 hover:bg-teal-500/15 hover:text-teal-200 motion-reduce:transition-none ${FOCUS_RING}`}
            >
              {NAV_DATA.ctaLabel}
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
