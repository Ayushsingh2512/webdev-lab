import type { Metadata } from "next";
import "bootstrap/dist/css/bootstrap.min.css";
import "./exp2.css";
import { BootstrapClient } from "./components/BootstrapClient";

export const metadata: Metadata = {
  title: "Orbit AI — AI Support Copilot for Small Businesses",
  description:
    "Resolve customer-support tickets in seconds with Orbit AI, an AI copilot built for small business support teams.",
};

/**
 * Route-scoped layout for /exp2.
 * Imports Bootstrap 5 CSS and wraps content in `.exp2` for CSS isolation.
 */
export default function Exp2Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="exp2">
      <BootstrapClient />
      {children}
    </div>
  );
}
