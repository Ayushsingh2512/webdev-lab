"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

type AuthTab = "login" | "register";

interface SafeUser {
  _id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  createdAt: string;
}

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
}

const TOKEN_STORAGE_KEY = "exp6_auth_token";
const API_BASE = (
  process.env.NEXT_PUBLIC_EXP6_API_URL || "http://localhost:4006"
).replace(/\/$/, "");

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2";

export function AuthRbacClient() {
  const [tab, setTab] = useState<AuthTab>("login");
  const [token, setToken] = useState<string | null>(null);
  const [me, setMe] = useState<SafeUser | null>(null);
  const [users, setUsers] = useState<SafeUser[]>([]);
  const [usersMessage, setUsersMessage] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);

  // Auth form fields & errors
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadUsers = useCallback(async (authToken: string) => {
    setUsersMessage(null);
    try {
      const res = await fetch(`${API_BASE}/api/users`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      if (res.status === 403) {
        const body = await res.json().catch(() => ({}));
        setUsers([]);
        setUsersMessage(
          body.error ||
            "403 Forbidden: Only administrators can view or delete users."
        );
        return;
      }

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Failed to load users (${res.status})`);
      }

      const data = await res.json();
      setUsers(Array.isArray(data.users) ? data.users : []);
      setOffline(false);
    } catch (err) {
      if (err instanceof TypeError) {
        setOffline(true);
      } else {
        setUsersMessage(
          err instanceof Error ? err.message : "Could not load users."
        );
      }
    }
  }, []);

  const loadProfile = useCallback(
    async (authToken: string) => {
      try {
        const res = await fetch(`${API_BASE}/api/auth/me`, {
          headers: { Authorization: `Bearer ${authToken}` },
        });

        if (res.status === 401) {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          setToken(null);
          setMe(null);
          setUsers([]);
          return;
        }

        if (!res.ok) {
          throw new Error(`Profile request failed (${res.status})`);
        }

        const data = await res.json();
        setToken(authToken);
        setMe(data.user ?? null);
        setOffline(false);
        await loadUsers(authToken);
      } catch (err) {
        if (err instanceof TypeError) {
          setToken(authToken);
          setOffline(true);
        }
      }
    },
    [loadUsers]
  );

  useEffect(() => {
    const stored = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!stored) return;

    const timer = setTimeout(() => {
      void loadProfile(stored);
    }, 0);
    return () => clearTimeout(timer);
  }, [loadProfile]);

  const switchTab = (nextTab: AuthTab) => {
    setTab(nextTab);
    setFieldErrors({});
    setAuthError(null);
  };

  const handleAuthSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});
    setAuthError(null);

    const clientErrors: FieldErrors = {};
    if (tab === "register" && !name.trim()) {
      clientErrors.name = "Name is required.";
    }
    if (!email.trim()) {
      clientErrors.email = "Email is required.";
    }
    if (!password) {
      clientErrors.password = "Password is required.";
    } else if (tab === "register" && password.length < 8) {
      clientErrors.password = "Password must be at least 8 characters.";
    }

    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setSubmitting(true);
    try {
      const endpoint =
        tab === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        tab === "register"
          ? { name: name.trim(), email: email.trim(), password }
          : { email: email.trim(), password };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const body = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (body.details && typeof body.details === "object") {
          setFieldErrors(body.details as FieldErrors);
        } else {
          setAuthError(body.error || `Authentication failed (${res.status})`);
        }
        return;
      }

      if (body.token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, body.token);
        setToken(body.token);
        setPassword("");
        setOffline(false);
        await loadProfile(body.token);
      }
    } catch (err) {
      if (err instanceof TypeError) {
        setOffline(true);
      } else {
        setAuthError(
          err instanceof Error ? err.message : "Authentication request failed"
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setMe(null);
    setUsers([]);
    setUsersMessage(null);
    setAuthError(null);
  };

  const handleDeleteUser = async (userId: string) => {
    if (!token) return;
    setUsersMessage(null);

    try {
      const res = await fetch(`${API_BASE}/api/users/${userId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 403) {
        const body = await res.json().catch(() => ({}));
        setUsersMessage(
          body.error || "403 Forbidden: admin privileges are required."
        );
        return;
      }

      if (!res.ok && res.status !== 204) {
        const body = await res.json().catch(() => ({}));
        setUsersMessage(body.error || `Delete failed (${res.status})`);
        return;
      }

      await loadUsers(token);
    } catch (err) {
      if (err instanceof TypeError) {
        setOffline(true);
      } else {
        setUsersMessage(
          err instanceof Error ? err.message : "Failed to delete user."
        );
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Experiment 6 · JWT Auth &amp; RBAC
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Auth &amp; Role-Based Access
            </h1>
          </div>
          <span className="font-mono text-xs text-slate-500">
            API: {API_BASE}
          </span>
        </header>

        {/* Offline Banner */}
        {offline && (
          <div
            role="alert"
            className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-semibold">Auth API is offline</p>
              <p className="mt-0.5 text-amber-800">
                Start the Express server with{" "}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
                  npm run server:exp6
                </code>{" "}
                and retry.
              </p>
            </div>
            {token && (
              <button
                type="button"
                onClick={() => void loadProfile(token)}
                className={`shrink-0 rounded-xl bg-amber-900 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800 ${FOCUS_RING}`}
              >
                Retry
              </button>
            )}
          </div>
        )}

        {!token || !me ? (
          /* Login / Register Card */
          <section className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="mb-6 grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100 p-1"
            >
              {(["login", "register"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  role="tab"
                  aria-selected={tab === mode}
                  onClick={() => switchTab(mode)}
                  className={`rounded-lg py-2 text-sm font-semibold capitalize transition-colors ${FOCUS_RING} ${
                    tab === mode
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            <form noValidate onSubmit={handleAuthSubmit} className="space-y-4">
              {tab === "register" && (
                <div>
                  <label
                    htmlFor="exp6-name"
                    className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Name
                  </label>
                  <input
                    id="exp6-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ayush Singh"
                    aria-invalid={Boolean(fieldErrors.name)}
                    className={`w-full rounded-xl border bg-slate-50 px-3.5 py-2 text-sm ${
                      fieldErrors.name ? "border-rose-500" : "border-slate-300"
                    } ${FOCUS_RING}`}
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
                  htmlFor="exp6-email"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Email
                </label>
                <input
                  id="exp6-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@demo.dev"
                  aria-invalid={Boolean(fieldErrors.email)}
                  className={`w-full rounded-xl border bg-slate-50 px-3.5 py-2 text-sm ${
                    fieldErrors.email ? "border-rose-500" : "border-slate-300"
                  } ${FOCUS_RING}`}
                />
                {fieldErrors.email && (
                  <p role="alert" className="mt-1 text-xs text-rose-600">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="exp6-password"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Password
                </label>
                <input
                  id="exp6-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    tab === "register" ? "Minimum 8 characters" : "••••••••"
                  }
                  aria-invalid={Boolean(fieldErrors.password)}
                  className={`w-full rounded-xl border bg-slate-50 px-3.5 py-2 text-sm ${
                    fieldErrors.password ? "border-rose-500" : "border-slate-300"
                  } ${FOCUS_RING}`}
                />
                {fieldErrors.password && (
                  <p role="alert" className="mt-1 text-xs text-rose-600">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              {authError && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
                >
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className={`w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 ${FOCUS_RING}`}
              >
                {submitting
                  ? "Please wait..."
                  : tab === "login"
                  ? "Sign In"
                  : "Create Account"}
              </button>
            </form>

            {tab === "login" && (
              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
                <p className="font-semibold text-slate-800">
                  Seeded Demo Accounts
                </p>
                <p className="mt-1 font-mono">
                  Admin: admin@demo.dev / AdminDemo123!
                </p>
                <p className="font-mono">
                  User: user@demo.dev / UserDemo123!
                </p>
              </div>
            )}
          </section>
        ) : (
          /* Authenticated Dashboard: Profile + Admin Users Table */
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Profile Panel (/api/auth/me) */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-slate-900">Profile</h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold uppercase ${
                    me.role === "admin"
                      ? "bg-indigo-100 text-indigo-800"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {me.role}
                </span>
              </div>

              <dl className="mt-4 space-y-2 text-sm">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Name
                  </dt>
                  <dd className="font-medium text-slate-900">{me.name}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Email
                  </dt>
                  <dd className="font-mono text-xs text-slate-700">
                    {me.email}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void loadProfile(token)}
                  className={`rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 ${FOCUS_RING}`}
                >
                  Refresh /api/auth/me
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 ${FOCUS_RING}`}
                >
                  Log out
                </button>
              </div>
            </section>

            {/* Users Table (Admin Only) */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-8">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Users Directory
                  </h2>
                  <p className="text-xs text-slate-500">
                    Protected by <code>requireAuth</code> +{" "}
                    <code>requireRole(&quot;admin&quot;)</code>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void loadUsers(token)}
                  className={`rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 ${FOCUS_RING}`}
                >
                  Test Admin Action
                </button>
              </div>

              {usersMessage && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900"
                >
                  {usersMessage}
                </div>
              )}

              {users.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                        <th className="py-2.5 pr-4">Name</th>
                        <th className="py-2.5 pr-4">Email</th>
                        <th className="py-2.5 pr-4">Role</th>
                        <th className="py-2.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {users.map((u) => {
                        const isSelf = u._id === me._id;
                        return (
                          <tr key={u._id}>
                            <td className="py-3 pr-4 font-medium text-slate-900">
                              {u.name}
                            </td>
                            <td className="py-3 pr-4 font-mono text-xs text-slate-600">
                              {u.email}
                            </td>
                            <td className="py-3 pr-4">
                              <span
                                className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase ${
                                  u.role === "admin"
                                    ? "bg-indigo-100 text-indigo-800"
                                    : "bg-slate-100 text-slate-700"
                                }`}
                              >
                                {u.role}
                              </span>
                            </td>
                            <td className="py-3 text-right">
                              <button
                                type="button"
                                disabled={isSelf}
                                onClick={() => void handleDeleteUser(u._id)}
                                title={
                                  isSelf
                                    ? "Admins cannot delete themselves"
                                    : `Delete ${u.email}`
                                }
                                className={`rounded-lg border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS_RING}`}
                              >
                                {isSelf ? "Self" : "Delete"}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                !usersMessage && (
                  <p className="text-sm text-slate-500">No users loaded.</p>
                )
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
