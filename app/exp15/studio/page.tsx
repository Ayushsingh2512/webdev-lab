"use client";

import { ContentStudioClient } from "@/app/exp11/components/ContentStudioClient";
import { getApiBase } from "@/lib/apiClient";
import { AuthGuard } from "../_components/AuthGuard";
import { useAuth } from "../_context/AuthContext";

function StudioInner() {
  const { token, handleUnauthorized } = useAuth();
  return (
    <ContentStudioClient
      apiBase={getApiBase()}
      authToken={token}
      onUnauthorized={handleUnauthorized}
    />
  );
}

export default function Exp15StudioPage() {
  return (
    <AuthGuard>
      <StudioInner />
    </AuthGuard>
  );
}
