"use client";

import { ImageCaptionClient } from "@/app/exp12/components/ImageCaptionClient";
import { getApiBase } from "@/lib/apiClient";
import { AuthGuard } from "../_components/AuthGuard";
import { useAuth } from "../_context/AuthContext";

function ImagesInner() {
  const { token, handleUnauthorized } = useAuth();
  return (
    <ImageCaptionClient
      apiBase={getApiBase()}
      authToken={token}
      onUnauthorized={handleUnauthorized}
    />
  );
}

export default function Exp15ImagesPage() {
  return (
    <AuthGuard>
      <ImagesInner />
    </AuthGuard>
  );
}
