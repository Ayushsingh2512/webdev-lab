import type { Metadata } from "next";
import { TextGenClient } from "./components/TextGenClient";

export const metadata: Metadata = {
  title: "AI Text Studio — Google Gemini REST Integration",
  description:
    "Text generation web app powered by Express.js and the Google Gemini REST API.",
};

export default function Exp9Page() {
  return <TextGenClient />;
}
