"use client";

import { HelpdeskClient } from "@/app/exp10/components/HelpdeskClient";
import { getApiBase } from "@/lib/apiClient";
import { AuthGuard } from "../_components/AuthGuard";
import { useAuth } from "../_context/AuthContext";

function ChatInner() {
  const { token, handleUnauthorized } = useAuth();
  return (
    <HelpdeskClient
      apiBase={getApiBase()}
      authToken={token}
      onUnauthorized={handleUnauthorized}
    />
  );
}

export default function Exp15ChatPage() {
  return (
    <AuthGuard>
      <ChatInner />
    </AuthGuard>
  );
}
