import type { Metadata } from "next";
import { ImageCaptionClient } from "./components/ImageCaptionClient";

export const metadata: Metadata = {
  title: "AI Image Captioning — Gemini Vision",
  description:
    "Generate image captions, WCAG alt text, keyword tags, and detailed descriptions using Express.js and Gemini Vision.",
};

export default function Exp12Page() {
  return <ImageCaptionClient />;
}
