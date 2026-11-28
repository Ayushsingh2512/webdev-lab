import type { Metadata } from "next";
import { SITE_METADATA } from "./data";

export const metadata: Metadata = {
  title: SITE_METADATA.title,
  description: SITE_METADATA.description,
};

/**
 * Route-scoped layout for /exp1.
 * Keeps metadata and dark-graphite base styling isolated from other routes.
 */
export default function Exp1Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-[#0b0d12] font-sans text-zinc-100 antialiased selection:bg-indigo-500/30 selection:text-teal-200">
      {children}
    </div>
  );
}
