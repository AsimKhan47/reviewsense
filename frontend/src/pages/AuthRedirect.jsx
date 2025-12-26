import { useEffect } from "react";

export default function AuthRedirect() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shop = params.get("shop");
    const host = params.get("host");

    if (shop) {
      // Create the correct auth URL - this should match your server route
      const authUrl = `${import.meta.env.VITE_APP_URL}/auth?shop=${shop}${host ? `&host=${host}` : ''}`;
      console.log('Redirecting to auth:', authUrl);
      
      // For embedded apps, we need to redirect the top window
      if (host) {
        window.top.location.href = authUrl;
      } else {
        window.location.href = authUrl;
      }
    } else {
      // Fallback to app root
      window.location.href = "/reviewsenseapp/";
    }
  }, []);

  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <p>Redirecting to authenticate...</p>
      <p>Please wait...</p>
    </div>
  );
}