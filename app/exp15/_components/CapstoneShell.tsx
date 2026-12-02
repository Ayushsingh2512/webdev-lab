"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Footer } from "@/app/exp4/_components/Footer";
import { useAuth } from "../_context/AuthContext";

const PUBLIC_LINKS = [
  { label: "Home", href: "/exp15" },
  { label: "About", href: "/exp15/about" },
  { label: "Courses", href: "/exp15/courses" },
  { label: "Contact", href: "/exp15/contact" },
] as const;

const PRIVATE_LINKS = [
  { label: "Dashboard", href: "/exp15/dashboard", adminOnly: false },
  { label: "Studio", href: "/exp15/studio", adminOnly: false },
  { label: "Chat", href: "/exp15/chat", adminOnly: false },
  { label: "Images", href: "/exp15/images", adminOnly: false },
  { label: "Students", href: "/exp15/students", adminOnly: true },
] as const;

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2";

export function CapstoneShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const visiblePrivateLinks = user
    ? PRIVATE_LINKS.filter((item) => !item.adminOnly || user.role === "admin")
    : [];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-900 antialiased">
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link
            href="/exp15"
            onClick={() => setMenuOpen(false)}
            className={`inline-flex items-center gap-2 rounded-lg px-1 py-1 text-base font-bold tracking-tight text-slate-900 ${FOCUS_RING}`}
          >
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-sm font-bold text-white"
            >
              B
            </span>
            <span>BrightPath AI</span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {PUBLIC_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-2.5 py-1.5 text-sm font-medium ${FOCUS_RING} ${
                    active
                      ? "bg-teal-50 text-teal-800"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            {visiblePrivateLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-2.5 py-1.5 text-sm font-medium ${FOCUS_RING} ${
                    active
                      ? "bg-indigo-50 text-indigo-800"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            {user ? (
              <div className="ml-3 flex items-center gap-2 border-l border-slate-200 pl-3">
                <span className="text-xs font-semibold text-slate-800">
                  {user.name}
                </span>
                <span className="rounded-full bg-indigo-100 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-indigo-800">
                  {user.role}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className={`rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 ${FOCUS_RING}`}
                >
                  Log out
                </button>
              </div>
            ) : (
              <Link
                href="/exp15/login"
                className={`ml-3 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 ${FOCUS_RING}`}
              >
                Sign In
              </Link>
            )}
          </nav>

          {/* Mobile hamburger */}
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="exp15-mobile-nav"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 md:hidden ${FOCUS_RING}`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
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

        {/* Mobile menu */}
        {menuOpen && (
          <nav
            id="exp15-mobile-nav"
            aria-label="Mobile navigation"
            className="border-t border-slate-200 bg-white px-4 py-4 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {[...PUBLIC_LINKS, ...visiblePrivateLinks].map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={`rounded-xl px-3 py-2 text-sm font-medium ${FOCUS_RING} ${
                      active
                        ? "bg-teal-50 text-teal-800"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}

              {user ? (
                <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
                  <div className="text-xs">
                    <span className="font-semibold text-slate-900">
                      {user.name}
                    </span>{" "}
                    <span className="rounded bg-indigo-100 px-1.5 py-0.5 font-mono text-[10px] uppercase text-indigo-800">
                      {user.role}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      logout();
                    }}
                    className={`rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 ${FOCUS_RING}`}
                  >
                    Log out
                  </button>
                </div>
              ) : (
                <Link
                  href="/exp15/login"
                  onClick={() => setMenuOpen(false)}
                  className={`mt-2 inline-flex justify-center rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white ${FOCUS_RING}`}
                >
                  Sign In
                </Link>
              )}
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <Footer links={PUBLIC_LINKS} />
    </div>
  );
}
