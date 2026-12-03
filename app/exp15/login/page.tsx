"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ApiError } from "@/lib/apiClient";
import { useAuth } from "../_context/AuthContext";

type AuthTab = "login" | "register";

export default function Exp15LoginPage() {
  const { user, login, register } = useAuth();
  const router = useRouter();

  const [tab, setTab] = useState<AuthTab>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      router.replace("/exp15/dashboard");
    }
  }, [user, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});
    setErrorMsg(null);
    setSubmitting(true);

    try {
      if (tab === "login") {
        await login(email.trim(), password);
      } else {
        await register(name.trim(), email.trim(), password);
      }
      router.push("/exp15/dashboard");
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.details) {
          setFieldErrors(err.details);
        } else {
          setErrorMsg(err.message);
        }
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : "Authentication failed."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">
          {tab === "login" ? "Sign in to BrightPath AI" : "Create an account"}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Access the AI Content Studio, Helpdesk Chat, and Vision tools.
        </p>

        <div
          role="tablist"
          aria-label="Authentication mode"
          className="mt-5 grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100 p-1"
        >
          {(["login", "register"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="tab"
              aria-selected={tab === mode}
              onClick={() => {
                setTab(mode);
                setFieldErrors({});
                setErrorMsg(null);
              }}
              className={`rounded-lg py-2 text-sm font-semibold capitalize ${
                tab === mode
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-4">
          {tab === "register" && (
            <div>
              <label
                htmlFor="exp15-name"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Name
              </label>
              <input
                id="exp15-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm"
              />
              {fieldErrors.name && (
                <p role="alert" className="mt-1 text-xs text-rose-600">
                  {fieldErrors.name}
                </p>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="exp15-email"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
            >
              Email
            </label>
            <input
              id="exp15-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@demo.dev"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm"
            />
            {fieldErrors.email && (
              <p role="alert" className="mt-1 text-xs text-rose-600">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="exp15-password"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
            >
              Password
            </label>
            <input
              id="exp15-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm"
            />
            {fieldErrors.password && (
              <p role="alert" className="mt-1 text-xs text-rose-600">
                {fieldErrors.password}
              </p>
            )}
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
            disabled={submitting}
            className="w-full rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
          >
            {submitting
              ? "Please wait..."
              : tab === "login"
              ? "Sign In"
              : "Create Account"}
          </button>
        </form>

        {tab === "login" && process.env.NEXT_PUBLIC_LAB_AUTH_REQUIRED !== "1" && (
          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
            <p className="font-semibold text-slate-800">Demo Accounts</p>
            <p className="mt-1 font-mono">admin@demo.dev / AdminDemo123!</p>
            <p className="font-mono">user@demo.dev / UserDemo123!</p>
          </div>
        )}
      </div>
    </div>
  );
}
