import '@shopify/shopify-api/adapters/node';

import express from "express";
import cors from "cors";
import mysql from "mysql2";
import crypto from "crypto";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();
import { shopifyApi, LATEST_API_VERSION } from "@shopify/shopify-api";

// --- Shopify ENV ---
const SHOPIFY_API_KEY = process.env.SHOPIFY_API_KEY;
const SHOPIFY_API_SECRET = process.env.SHOPIFY_API_SECRET;
const SCOPES = "read_products,write_products";

const BACKEND_URL = "https://visiochart.com/reviewsense";
const FRONTEND_URL = "https://visiochart.com/reviewsenseapp";

// --- Shopify API ---
const shopify = shopifyApi({
  apiKey: SHOPIFY_API_KEY,
  apiSecretKey: SHOPIFY_API_SECRET,
  scopes: SCOPES.split(","),
  hostName: process.env.HOST?.replace(/https?:\/\//, "") || "visiochart.com",
  apiVersion: LATEST_API_VERSION,
});

// --- Session Token Middleware ---
async function verifySessionToken(req, res, next) {
  try {
    const authHeader = req.headers["authorization"];
    if (!authHeader) {
      return res.status(401).send("Missing Authorization header");
    }

    const token = authHeader.replace("Bearer ", "");
    const session = await shopify.session.decodeSessionToken(token); // ✅ Official verification

    req.shop = session.dest.replace("https://", ""); // e.g. mystore.myshopify.com
    next();
  } catch (err) {
    console.error("❌ Session token validation failed:", err.message);
    return res.status(401).send("Invalid or expired session token");
  }
}

const app = express();
const stateStore = new Map();
console.log("✅ stateStore initialized:", stateStore instanceof Map);

// --- CORS ---
app.use(
  cors({
    origin: [
      process.env.LOCAL_FRONTEND || "http://localhost:5173",
      "https://visiochart.com/reviewsenseapp",
      "https://visiochart.com",
      "https://admin.shopify.com",
      /^https:\/\/([a-zA-Z0-9-]+\.)*myshopify\.com$/,
      /^https:\/\/[0-9]+\.shopify\.app$/,
      "https://shopify.app.localhost",
    ],
    allowedHeaders: ["Content-Type", "Authorization"],
    methods: ["GET", "POST", "OPTIONS"],
    credentials: true,
  })
);
app.options("*", cors());

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
  next();
});

// --- MySQL Connection ---
const db = mysql
  .createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  })
  .promise();

console.log("✅ MySQL Pool Created");

// --- Shopify OAuth Helper ---
function verifyShopifyHmac(query) {
  try {
    const { hmac, ...rest } = query;
    const message = Object.keys(rest)
      .sort()
      .map((key) => `${key}=${rest[key]}`)
      .join("&");

    const generatedHash = crypto
      .createHmac("sha256", SHOPIFY_API_SECRET)
      .update(message)
      .digest("hex");

    return crypto.timingSafeEqual(
      Buffer.from(generatedHash, "hex"),
      Buffer.from(hmac, "hex")
    );
  } catch (err) {
    console.error("HMAC verification error:", err.message);
    return false;
  }
}

// --- Health Check ---
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Shopify ReviewSense App Backend",
    status: "running",
    timestamp: new Date().toISOString(),
  });
});
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", timestamp: new Date().toISOString() });
});

// --- Shopify OAuth ---
app.get("/reviewsense/shopify/auth", async (req, res) => {
  console.log("--> Hit /shopify/auth route, query:", req.query);
  const shop = req.query.shop;

  if (!shop || !shop.endsWith(".myshopify.com")) {
    return res.status(400).json({ error: "Invalid shop domain" });
  }

  try {
    const redirectUri = `${BACKEND_URL}/shopify/callback`;
    const state = crypto.randomBytes(16).toString("hex");
    stateStore.set(state, Date.now());

    const installUrl = `https://${shop}/admin/oauth/authorize?client_id=${SHOPIFY_API_KEY}&scope=${SCOPES}&redirect_uri=${redirectUri}&state=${state}`;
    console.log(`--> Redirecting to: ${installUrl}`);
    return res.redirect(installUrl);
  } catch (err) {
    console.error("❌ Auth route error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

app.get("/reviewsense/shopify/callback", async (req, res) => {
  console.log("--> Hit /shopify/callback, query:", req.query);
  try {
    const { shop, hmac, code, state, host } = req.query;

    if (!shop || !hmac || !code || !state) {
      return res.status(400).send("Missing OAuth parameters");
    }

    if (!stateStore.has(state)) {
      return res.status(400).send("Invalid or expired state");
    }
    stateStore.delete(state);

    if (!verifyShopifyHmac(req.query)) {
      return res.status(400).send("HMAC validation failed");
    }

    const tokenResponse = await axios.post(
      `https://${shop}/admin/oauth/access_token`,
      {
        client_id: SHOPIFY_API_KEY,
        client_secret: SHOPIFY_API_SECRET,
        code,
      }
    );

    const { access_token } = tokenResponse.data;
    if (!access_token) {
      return res.status(500).send("OAuth failed - no token");
    }

    await db.query(
      "INSERT INTO shops (shop_domain, access_token) VALUES (?, ?) ON DUPLICATE KEY UPDATE access_token = VALUES(access_token)",
      [shop, access_token]
    );

    console.log(`✅ Stored token for ${shop}`);

    // --- FIX: Use App Bridge to redirect ---
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Redirecting...</title>
        <script src="https://cdn.shopify.com/shopifycloud/app-bridge/3.1.0/app-bridge.js"></script>
        <script>
          const params = new URLSearchParams(window.location.search);
          const host = params.get('host');
          
          if (host) {
            const app = window.ShopifyAppBridge.createApp({
              apiKey: "${SHOPIFY_API_KEY}",
              host,
            });
            // This ensures the app redirects to the root path within the Shopify Admin
            window.location.href = '/'; 
          } else {
            // Fallback for browsers that don't support postMessage
            window.location.href = "${FRONTEND_URL}/?shop=${shop}";
          }
        </script>
      </head>
      <body>
        Redirecting you back to Shopify...
      </body>
      </html>
    `);

  } catch (err) {
    console.error("❌ Callback error:", err.response?.data || err.message);
    return res.status(500).send("OAuth callback error");
  }
});

// --- Webhooks ---
function verifyWebhook(req, res, next) {
  try {
    const hmacHeader = req.get("X-Shopify-Hmac-Sha256");
    if (!hmacHeader) return res.status(401).send("Missing HMAC header");

    const digest = crypto
      .createHmac("sha256", SHOPIFY_API_SECRET)
      .update(req.body)
      .digest("base64");

    if (!crypto.timingSafeEqual(Buffer.from(hmacHeader), Buffer.from(digest))) {
      return res.status(401).send("Invalid HMAC");
    }

    next();
  } catch (err) {
    console.error("Webhook HMAC error:", err.message);
    return res.status(401).send("Unauthorized");
  }
}

app.post(
  "/reviewsense/webhooks/app_uninstalled",
  express.raw({ type: "application/json" }),
  verifyWebhook,
  async (req, res) => {
    const shop = req.get("X-Shopify-Shop-Domain");
    await db.query("DELETE FROM shops WHERE shop_domain = ?", [shop]);
    res.sendStatus(200);
  }
);

// --- Enable JSON parser after webhooks ---
app.use(express.json());

// --- Reviews API (protected with token only) ---
app.use("/reviewsense/reviews", verifySessionToken);

app.post("/reviewsense/reviews", async (req, res) => {
  const { product_id, name, review, rating, email } = req.body;
  const shop = req.shop; // ✅ from verified session token

  if (!product_id || !name || !review || !rating || !email) {
    return res.status(400).json({ error: "Missing fields" });
  }

  try {
    const [result] = await db.query(
      "INSERT INTO reviews (product_id, name, review, rating, email, shop_domain) VALUES (?, ?, ?, ?, ?, ?)",
      [parseInt(product_id), name, review, parseInt(rating), email, shop]
    );
    res.status(201).json({ message: "Review added", reviewId: result.insertId });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: err.message });
  }
});

app.get("/reviewsense/reviews", async (req, res) => {
  const shop = req.shop; // ✅ only from token
  if (!shop) return res.status(401).json({ error: "Unauthorized" });

  try {
    const [results] = await db.query(
      "SELECT * FROM reviews WHERE shop_domain = ? ORDER BY created_at DESC",
      [shop]
    );
    res.json(results);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: err.message });
  }
});

app.get("/reviewsense/reviews/:product_id", async (req, res) => {
  const shop = req.shop; // ✅ only from token
  if (!shop) return res.status(401).json({ error: "Unauthorized" });

  const pid = parseInt(req.params.product_id, 10);
  if (isNaN(pid))
    return res.status(400).json({ error: "product_id must be integer" });

  try {
    const [results] = await db.query(
      "SELECT * FROM reviews WHERE product_id = ? AND shop_domain = ? ORDER BY created_at DESC",
      [pid, shop]
    );
    res.json(results);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: err.message });
  }
});

// --- Catch all unmatched routes ---
app.use("*", (req, res) => {
  res.status(404).json({
    error: "Route not found",
    method: req.method,
    path: req.originalUrl,
    timestamp: new Date().toISOString(),
  });
});

// --- Start Server ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Backend running at ${BACKEND_URL}`);
  console.log(`📱 Frontend available at ${FRONTEND_URL}`);
});