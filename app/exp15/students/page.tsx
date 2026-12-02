"use client";

import { StudentManagerClient } from "@/app/exp8/components/StudentManagerClient";
import { getApiBase } from "@/lib/apiClient";
import { AuthGuard } from "../_components/AuthGuard";
import { useAuth } from "../_context/AuthContext";

function StudentsInner() {
  const { token, handleUnauthorized } = useAuth();
  return (
    <StudentManagerClient
      apiBase={getApiBase()}
      authToken={token}
      onUnauthorized={handleUnauthorized}
    />
  );
}

export default function Exp15StudentsPage() {
  return (
    <AuthGuard requireAdmin>
      <StudentsInner />
    </AuthGuard>
  );
}
