/**
 * Unified API client for BrightPath AI (/exp15).
 * Resolves base URL from NEXT_PUBLIC_API_BASE, attaches Bearer tokens,
 * normalizes errors, and handles 401 session invalidation.
 */

export const AUTH_TOKEN_KEY = "brightpath_ai_token";

export class ApiError extends Error {
  status: number;
  details?: Record<string, string>;

  constructor(
    status: number,
    message: string,
    details?: Record<string, string>
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export function getApiBase(): string {
  const configured = (process.env.NEXT_PUBLIC_API_BASE || "").trim();
  if (configured) {
    return configured.replace(/\/$/, "");
  }
  if (process.env.NEXT_PUBLIC_LAB_AUTH_REQUIRED === "1") return "";
  return "http://localhost:10000";
}

export interface ApiFetchOptions extends RequestInit {
  token?: string | null;
  onUnauthorized?: () => void;
}

export async function apiFetch<T = unknown>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const { token, onUnauthorized, headers, ...rest } = options;
  const base = getApiBase();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  const mergedHeaders = new Headers(headers);
  if (token) {
    mergedHeaders.set("Authorization", `Bearer ${token}`);
  }
  if (rest.body && !mergedHeaders.has("Content-Type")) {
    mergedHeaders.set("Content-Type", "application/json");
  }

  const res = await fetch(`${base}${normalizedPath}`, {
    ...rest,
    headers: mergedHeaders,
  });

  if (res.status === 401) {
    if (typeof window !== "undefined") {
      localStorage.removeItem(AUTH_TOKEN_KEY);
    }
    onUnauthorized?.();
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const details =
      body.details && typeof body.details === "object"
        ? (body.details as Record<string, string>)
        : undefined;
    throw new ApiError(
      res.status,
      body.error || `Request failed (${res.status})`,
      details
    );
  }

  return body as T;
}
