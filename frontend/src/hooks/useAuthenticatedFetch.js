import { useAppBridge } from "../AppBridgeProvider";
import { authenticatedFetch } from "@shopify/app-bridge-utils";

export default function useAuthenticatedFetch() {
  const app = useAppBridge();

  if (!app) {
    // Fallback for local dev or outside Shopify iframe
    return async (uri, options = {}) => {
      const response = await fetch(uri, options);
      return handleResponse(response);
    };
  }

  const fetchFunction = authenticatedFetch(app);

  return async (uri, options = {}) => {
    const response = await fetchFunction(uri, options);

    // Shopify may return a redirect header if session expired
    if (response.headers.get("X-Shopify-API-Request-Failure-Reauthorize") === "1") {
      const authUrl = response.headers.get("X-Shopify-API-Request-Failure-Reauthorize-Url");
      if (authUrl) {
        window.top.location.href = authUrl; // force re-authentication
      }
    }

    return handleResponse(response);
  };
}

// Helper to safely parse response
async function handleResponse(response) {
  const contentType = response.headers.get("content-type");
  if (contentType?.includes("application/json")) {
    const data = await response.json();
    return { ok: response.ok, status: response.status, data };
  } else {
    const text = await response.text();
    return { ok: response.ok, status: response.status, data: text };
  }
}
