import type { Metadata } from "next";
import { Footer } from "./_components/Footer";
import { Navbar } from "./_components/Navbar";

export const metadata: Metadata = {
  title: {
    default: "BrightPath Academy — Small-Cohort STEM & AI Coaching",
    template: "%s | BrightPath Academy",
  },
  description:
    "BrightPath Academy offers mentor-led small-cohort courses in mathematics, algorithms, and applied AI.",
};

/**
 * Shared shell for all /exp4 routes: sticky topbar, main content area,
 * and footer with newsletter signup.
 */
export default function Exp4Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-900 antialiased">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
