// src/AppBridgeProvider.jsx
import { createContext, useContext, useEffect, useState } from "react";
import createApp from "@shopify/app-bridge";

const AppBridgeContext = createContext(null);

export default function AppBridgeProvider({ children }) {
  const [app, setApp] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const host = params.get("host");
    const shop = params.get("shop");

    // Debug logging
    console.log("Host param:", host);
    console.log("Shop param:", shop);
    console.log("API Key:", import.meta.env.VITE_SHOPIFY_API_KEY);

    if (host) {
      const appInstance = createApp({
        apiKey: import.meta.env.VITE_SHOPIFY_API_KEY,
        host,
        forceRedirect: true,
      });
      setApp(appInstance);
    } else if (shop) {
      // Fallback for development - create host parameter from shop
      const hostParam = btoa(`${shop}/admin`);
      const appInstance = createApp({
        apiKey: import.meta.env.VITE_SHOPIFY_API_KEY,
        host: hostParam,
        forceRedirect: true,
      });
      setApp(appInstance);
    }
  }, []);

  // Show loading state if no app instance
  if (!app) {
    return <div>Loading Shopify App Bridge...</div>;
  }

  return (
    <AppBridgeContext.Provider value={app}>
      {children}
    </AppBridgeContext.Provider>
  );
}

export function useAppBridge() {
  return useContext(AppBridgeContext);
}