"use client";

import { useEffect } from "react";

/**
 * Loads Bootstrap's interactive JS bundle (navbar collapse, carousel, etc.)
 * strictly on the client, since Bootstrap accesses `document` and `window`.
 */
export function BootstrapClient() {
  useEffect(() => {
    import("bootstrap/dist/js/bootstrap.bundle.min.js").catch((err) => {
      console.error("Failed to load Bootstrap JS bundle:", err);
    });
  }, []);

  return null;
}
