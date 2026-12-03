/**
 * Resolves the API base URL for experiments 5–12.
 * Precedence:
 * 1. Per-experiment override (NEXT_PUBLIC_EXPn_API_URL) if set
 * 2. Gateway base URL (${NEXT_PUBLIC_API_BASE}/exp${n}) if NEXT_PUBLIC_API_BASE is set
 * 3. Local standalone server default (http://localhost:40NN)
 */

const PER_EXPERIMENT_ENV: Record<number, string | undefined> = {
  5: process.env.NEXT_PUBLIC_EXP5_API_URL,
  6: process.env.NEXT_PUBLIC_EXP6_API_URL,
  7: process.env.NEXT_PUBLIC_EXP7_API_URL,
  8: process.env.NEXT_PUBLIC_EXP8_API_URL,
  9: process.env.NEXT_PUBLIC_EXP9_API_URL,
  10: process.env.NEXT_PUBLIC_EXP10_API_URL,
  11: process.env.NEXT_PUBLIC_EXP11_API_URL,
  12: process.env.NEXT_PUBLIC_EXP12_API_URL,
};

export function apiUrl(expNumber: number): string {
  const override = (PER_EXPERIMENT_ENV[expNumber] || "").trim();
  if (override) {
    return override.replace(/\/$/, "");
  }

  const gatewayBase = (process.env.NEXT_PUBLIC_API_BASE || "").trim();
  if (gatewayBase) {
    return `${gatewayBase.replace(/\/$/, "")}/exp${expNumber}`;
  }

  if (process.env.NEXT_PUBLIC_LAB_AUTH_REQUIRED === "1") return `/exp${expNumber}`;

  const port = 4000 + expNumber;
  return `http://localhost:${port}`;
}
