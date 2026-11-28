import type { Metadata } from "next";
import "./exp3.css";

export const metadata: Metadata = {
  title: "Study Hub — Plain JavaScript DOM Lab",
  description:
    "Interactive Study Hub built with plain JavaScript DOM APIs, event delegation, requestAnimationFrame, and IntersectionObserver.",
};

/**
 * Route-scoped layout for /exp3.
 * Loads exp3.css so light/dark CSS variables stay isolated under .exp3.
 */
export default function Exp3Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
