import type { Metadata } from "next";
import { ContentStudioClient } from "./components/ContentStudioClient";

export const metadata: Metadata = {
  title: "AI Content Studio — Blog, Email & Social Generator",
  description:
    "Generate formatted blog posts, emails, Instagram captions, X threads, and LinkedIn posts powered by Express.js and Google Gemini.",
};

export default function Exp11Page() {
  return <ContentStudioClient />;
}
