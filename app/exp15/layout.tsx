import type { Metadata } from "next";
import { AuthProvider } from "./_context/AuthContext";
import { CapstoneShell } from "./_components/CapstoneShell";

export const metadata: Metadata = {
  title: {
    default: "BrightPath AI — Integrated Coaching & AI Platform",
    template: "%s | BrightPath AI",
  },
  description:
    "BrightPath AI capstone combining public academy pages, JWT RBAC, student management, and Gemini AI tools.",
};

export default function Exp15Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AuthProvider>
      <CapstoneShell>{children}</CapstoneShell>
    </AuthProvider>
  );
}
