import { Safepay } from "@sfpy/node-sdk";

// Safepay is a Pakistan-focused payment gateway (cards + local rails via State
// Bank-regulated partners). Stripe does not support Pakistani merchant accounts,
// which is why this project uses Safepay instead.
// Docs: https://docs.getsafepay.com  |  Node SDK: https://github.com/getsafepay/safepay-node
export const safepay = new Safepay({
  environment: process.env.SAFEPAY_ENV || "sandbox", // "sandbox" | "production"
  apiKey: process.env.SAFEPAY_API_KEY || "sec_placeholder",
  v1Secret: process.env.SAFEPAY_V1_SECRET || "placeholder",
  webhookSecret: process.env.SAFEPAY_WEBHOOK_SECRET || "placeholder",
});
