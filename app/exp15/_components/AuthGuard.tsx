"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "../_context/AuthContext";

interface AuthGuardProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

/**
 * Client-side route guard for /exp15 private pages.
 * Real authorization is enforced on the Express gateway via requireAuth / requireRole.
 */
export function AuthGuard({ children, requireAdmin = false }: AuthGuardProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/exp15/login");
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-slate-500">
        Checking session...
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (requireAdmin && user.role !== "admin") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center"
        >
          <h1 className="text-xl font-bold text-rose-900">
            403 — Admin Access Required
          </h1>
          <p className="mt-2 text-sm text-rose-800">
            Your account ({user.email}) has role <code>{user.role}</code>. Only
            administrators can manage student records.
          </p>
          <Link
            href="/exp15/dashboard"
            className="mt-5 inline-flex items-center rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
