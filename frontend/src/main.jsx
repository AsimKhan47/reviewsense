import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import AppBridgeProvider from "./AppBridgeProvider";

// Optional: you can import your global CSS here
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {/* AppBridgeProvider now uses shop + host from App.jsx via props */}
    <App />
  </React.StrictMode>
);
