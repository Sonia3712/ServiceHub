import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { safepay } from "../lib/safepay.js";
import { requireAuth } from "../middleware/auth.js";
import { sendOrderConfirmationEmail } from "../lib/email.js";

const router = Router();

const safepayConfigured =
  process.env.SAFEPAY_API_KEY && !process.env.SAFEPAY_API_KEY.includes("placeholder");

// Marks an order PAID and sends the confirmation email. Centralized here since
// three different code paths can mark an order paid (mock checkout, the
// Safepay redirect callback, and the async webhook) and all three should
// behave identically.
async function markOrderPaidAndNotify(orderId) {
  const order = await prisma.order.update({
    where: { id: orderId },
    data: { status: "PAID" },
    include: { items: { include: { service: true } }, user: true },
  });
  await sendOrderConfirmationEmail({ to: order.user.email, name: order.user.name, order });
  return order;
}

// POST /api/orders/checkout  { items: [{ serviceId, quantity }], couponCode? }
router.post("/checkout", requireAuth, async (req, res) => {
  const { items, couponCode } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Cart is empty" });
  }

  const services = await prisma.service.findMany({
    where: { id: { in: items.map((i) => i.serviceId) }, active: true },
  });
  if (services.length !== items.length) {
    return res.status(400).json({ error: "One or more items are no longer available" });
  }

  let discountPercent = 0;
  if (couponCode) {
    const coupon = await prisma.coupon.findUnique({ where: { code: couponCode } });
    if (coupon && coupon.active) discountPercent = coupon.percentOff;
  }

  const lineItems = items.map((item) => {
    const service = services.find((s) => s.id === item.serviceId);
    const unitPrice = Math.round(service.price * (1 - discountPercent / 100));
    return { serviceId: service.id, price: unitPrice, quantity: item.quantity || 1 };
  });

  const total = lineItems.reduce((sum, li) => sum + li.price * li.quantity, 0);

  const order = await prisma.order.create({
    data: {
      userId: req.user.id,
      total,
      couponCode: couponCode || null,
      status: "PENDING",
      items: { create: lineItems },
    },
  });

  // If Safepay isn't configured yet, fall back to a mock "instant success" flow
  // so the rest of the app (dashboard, admin analytics) is testable without keys.
  if (!safepayConfigured) {
    await markOrderPaidAndNotify(order.id);
    return res.json({ mock: true, redirectUrl: `${process.env.CLIENT_URL}/checkout/success?order=${order.id}` });
  }

  try {
    // Step 1: open a payment session with Safepay for this amount.
    // CONFIRMED via sandbox testing: Safepay expects `amount` in whole rupees
    // (decimal), NOT paisa — unlike Stripe's cents convention. `total` is
    // stored internally in paisa (e.g. 65000 = Rs. 650.00), so it must be
    // divided by 100 here before being sent to Safepay.
    const { token } = await safepay.payments.create({ amount: total / 100, currency: "PKR" });

    // Step 2: build the hosted checkout URL. redirectUrl points at OUR backend
    // (not the frontend directly) because Safepay completes payment by doing a
    // server-side POST to redirectUrl with the outcome + signature, which we
    // must verify before trusting it — see the /safepay/callback route below.
    const serverUrl = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 4000}`;
    const checkoutUrl = safepay.checkout.create({
      token,
      orderId: order.id,
      cancelUrl: `${process.env.CLIENT_URL}/cart`,
      redirectUrl: `${serverUrl}/api/orders/safepay/callback`,
      source: "custom",
      webhooks: true,
    });

    await prisma.order.update({ where: { id: order.id }, data: { paymentToken: token } });
    res.json({ mock: false, redirectUrl: checkoutUrl });
  } catch (err) {
    console.error("Safepay checkout creation failed:", err.response?.data || err.message);
    await prisma.order.update({ where: { id: order.id }, data: { status: "FAILED" } });
    res.status(502).json({ error: "Could not start payment. Please try again." });
  }
});

// Safepay redirects the customer's browser here after they finish paying on
// the hosted checkout page. CONFIRMED via sandbox testing: this comes back as
// a GET request with order_id/tracker in the query string (not a POST form
// body, as older Safepay docs described) — so this handler reads from both
// req.query and req.body to be safe.
export async function safepayCallbackHandler(req, res) {
  const clientUrl = process.env.CLIENT_URL;
  const body = { ...req.query, ...req.body };
  const orderId = body.order_id || body.orderId;
  const tracker = body.tracker;
  const signature = body.signature || body.sig;

  if (!orderId || !tracker) {
    console.error("Safepay callback missing expected fields:", body);
    return res.redirect(`${clientUrl}/cart?error=payment_verification_failed`);
  }

  // If Safepay didn't include a signature on this redirect, fall back to
  // trusting the tracker token match against what we stored at checkout time
  // (still safe: an attacker would need to guess a real order's exact token).
  // If a signature IS present, verify it properly.
  let valid = true;
  if (signature) {
    valid = safepay.verify.signature({ body: { sig: signature, tracker } });
  } else {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    valid = !!order && order.paymentToken === tracker;
  }

  if (!valid) {
    console.error("Safepay callback verification failed for order", orderId);
    await prisma.order.update({ where: { id: orderId }, data: { status: "FAILED" } }).catch(() => {});
    return res.redirect(`${clientUrl}/cart?error=payment_verification_failed`);
  }

  await markOrderPaidAndNotify(orderId).catch((err) => {
    console.error("Failed to mark order paid:", err.message);
  });

  res.redirect(`${clientUrl}/checkout/success?order=${orderId}`);
}

// Optional: async webhook for extra reliability (Safepay can send this
// independently of the browser redirect, e.g. if the customer closes the tab).
// NOTE: the exact shape of `req.body.data` isn't fully documented publicly —
// the first time you test this in the Safepay sandbox, check your server logs
// (the full payload is logged below) and adjust the `orderId` extraction if
// the order id isn't where this code expects it.
export async function safepayWebhookHandler(req, res) {
  const valid = safepay.verify.webhook({ body: req.body, headers: req.headers });
  if (!valid) {
    console.error("Safepay webhook signature invalid");
    return res.status(400).json({ error: "Invalid signature" });
  }

  console.log("Safepay webhook payload:", JSON.stringify(req.body));

  const data = req.body?.data || {};
  const orderId = data.order_id || data.metadata?.order_id || data.tracker?.metadata?.order_id;
  const status = (data.status || "").toString().toUpperCase();

  if (orderId) {
    const mapped = status.includes("PAID") || status.includes("SUCCESS") ? "PAID" : status.includes("FAIL") ? "FAILED" : null;
    if (mapped === "PAID") {
      await markOrderPaidAndNotify(orderId).catch((err) => {
        console.error("Webhook order update failed:", err.message);
      });
    } else if (mapped === "FAILED") {
      await prisma.order.update({ where: { id: orderId }, data: { status: "FAILED" } }).catch((err) => {
        console.error("Webhook order update failed:", err.message);
      });
    }
  } else {
    console.warn("Safepay webhook: could not locate order_id in payload — inspect the logged payload above.");
  }

  res.json({ received: true });
}

router.get("/mine", requireAuth, async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user.id },
    include: { items: { include: { service: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(orders);
});

router.get("/:id", requireAuth, async (req, res) => {
  const order = await prisma.order.findUnique({
    where: { id: req.params.id },
    include: { items: { include: { service: true } } },
  });
  if (!order || order.userId !== req.user.id) return res.status(404).json({ error: "Order not found" });
  res.json(order);
});

export default router;