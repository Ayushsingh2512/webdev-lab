import type { Metadata } from "next";
import { CatalogueClient } from "./components/CatalogueClient";

export const metadata: Metadata = {
  title: "Product Catalogue — REST API & Swagger UI",
  description:
    "Product catalogue UI backed by Express.js, Mongoose, OpenAPI 3.0.3, and Swagger UI.",
};

export default function Exp7Page() {
  return <CatalogueClient />;
}
