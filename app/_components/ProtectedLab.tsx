"use client";

import Link from "next/link";
import { TaskManagerClient } from "@/app/exp5/components/TaskManagerClient";
import { AuthProvider, useAuth } from "@/app/exp15/_context/AuthContext";
import { StudentManagerClient } from "@/app/exp8/components/StudentManagerClient";

function LabSession({ practical }: { practical: 5 | 8 }) {
  const { token, user, loading, handleUnauthorized } = useAuth();
  const requiresAdmin = practical === 8;
  if (user && (!requiresAdmin || user.role === "admin")) {
    return requiresAdmin
      ? <StudentManagerClient authToken={token} onUnauthorized={handleUnauthorized} />
      : <TaskManagerClient token={token} onUnauthorized={handleUnauthorized} />;
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-14">
      <Link href="/" className="text-sm font-semibold text-teal-800 underline">All practicals</Link>
      <h1 className="mt-5 text-3xl font-bold">{requiresAdmin ? "Student Management" : "Task Manager"}</h1>
      <p className="mt-3 text-slate-700">
        {loading
          ? "Checking your session…"
          : requiresAdmin
            ? "Sign in with a BrightPath AI administrator account to access student records."
            : "Sign in to BrightPath AI to work with your own tasks."}
      </p>
      {!loading && (
        <Link href={user ? "/exp15/dashboard" : "/exp15/login"} className="mt-5 inline-block font-semibold text-teal-800 underline">
          {user ? "Open your dashboard" : "Sign in to BrightPath AI"}
        </Link>
      )}
    </main>
  );
}

export function ProtectedLab({ practical }: { practical: 5 | 8 }) {
  return <AuthProvider><LabSession practical={practical} /></AuthProvider>;
}
