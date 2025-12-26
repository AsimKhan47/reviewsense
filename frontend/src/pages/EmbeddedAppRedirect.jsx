// src/components/EmbeddedAppRedirect.jsx
import { useEffect } from "react";
import createApp from "@shopify/app-bridge";
import { Redirect } from "@shopify/app-bridge/actions";

export default function EmbeddedAppRedirect() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const host = params.get("host");
    const shop = params.get("shop");

    if (host && shop) {
      const app = createApp({
        apiKey: import.meta.env.VITE_SHOPIFY_API_KEY,
        host,
        forceRedirect: true, // ✅ ensures app loads inside Shopify
      });

      const redirect = Redirect.create(app);
      redirect.dispatch(Redirect.Action.APP, "/home"); // ✅ cleaner redirect
    }
  }, []);

  return null; // No UI needed
}
