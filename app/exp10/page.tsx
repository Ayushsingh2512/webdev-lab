import type { Metadata } from "next";
import { HelpdeskClient } from "./components/HelpdeskClient";

export const metadata: Metadata = {
  title: "BrightPath Helpdesk — Multi-Turn AI Chatbot",
  description:
    "Virtual helpdesk chatbot for BrightPath Academy powered by Express.js and the Google Gemini REST API.",
};

export default function Exp10Page() {
  return <HelpdeskClient />;
}
