import "dotenv/config";
import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.js";
import serviceRoutes from "./routes/services.js";
import orderRoutes, { safepayCallbackHandler, safepayWebhookHandler } from "./routes/orders.js";
import adminRoutes from "./routes/admin.js";

const app = express();

app.use(cors());
app.use(express.json());
// Safepay's redirect callback posts as an HTML form (not JSON), so this route
// also needs the urlencoded body parser.
app.use(express.urlencoded({ extended: true }));

// Safepay redirects the customer's browser here (via GET, confirmed in testing)
// after they finish paying on the hosted checkout page. Registered for both
// methods in case Safepay uses POST in other flows (e.g. some older guides).
app.get("/api/orders/safepay/callback", safepayCallbackHandler);
app.post("/api/orders/safepay/callback", safepayCallbackHandler);
// Optional async webhook for extra reliability — see comments in orders.js.
app.post("/api/orders/safepay/webhook", safepayWebhookHandler);

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on our end" });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`ServiceHub API running on http://localhost:${PORT}`));