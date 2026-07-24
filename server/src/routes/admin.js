import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { isPositiveNumber, isPercentOff, isValidCouponCode, isNonEmptyString } from "../lib/validation.js";

const router = Router();
router.use(requireAuth, requireAdmin);

const VALID_TYPES = ["FREELANCE", "COURSE"];

function validateServiceInput(body, { partial = false } = {}) {
  const errors = [];
  if (!partial || body.type !== undefined) {
    if (!VALID_TYPES.includes(body.type)) errors.push("Type must be FREELANCE or COURSE");
  }
  if (!partial || body.title !== undefined) {
    if (!isNonEmptyString(body.title, { min: 3, max: 120 })) errors.push("Title must be 3-120 characters");
  }
  if (!partial || body.summary !== undefined) {
    if (!isNonEmptyString(body.summary, { min: 3, max: 200 })) errors.push("Summary must be 3-200 characters");
  }
  if (!partial || body.description !== undefined) {
    if (!isNonEmptyString(body.description, { min: 10, max: 5000 })) errors.push("Description must be at least 10 characters");
  }
  if (!partial || body.price !== undefined) {
    if (!isPositiveNumber(body.price)) errors.push("Price must be a positive number");
  }
  if (body.accessInfo !== undefined && body.accessInfo !== null) {
    if (!isNonEmptyString(body.accessInfo, { min: 0, max: 2000 })) errors.push("Access info is too long (max 2000 characters)");
  }
  return errors;
}

// ----- Services CRUD -----
router.get("/services", async (req, res) => {
  const services = await prisma.service.findMany({ orderBy: { createdAt: "desc" } });
  res.json(services.map((s) => ({ ...s, features: JSON.parse(s.features || "[]"), price: s.price / 100 })));
});

router.post("/services", async (req, res) => {
  const errors = validateServiceInput(req.body);
  if (errors.length) return res.status(400).json({ error: errors.join(". ") });

  const { type, title, summary, description, price, durationText, features, imageEmoji, accessInfo } = req.body;
  const slug = title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const service = await prisma.service.create({
    data: {
      type,
      title: title.trim(),
      slug: `${slug}-${Date.now().toString(36)}`,
      summary: summary.trim(),
      description: description.trim(),
      price: Math.round(price * 100),
      durationText: durationText?.trim() || null,
      features: JSON.stringify(features || []),
      imageEmoji: imageEmoji || "✦",
      accessInfo: accessInfo?.trim() || null,
    },
  });
  res.status(201).json(service);
});

router.put("/services/:id", async (req, res) => {
  const errors = validateServiceInput(req.body, { partial: true });
  if (errors.length) return res.status(400).json({ error: errors.join(". ") });

  const { type, title, summary, description, price, durationText, features, imageEmoji, active, accessInfo } = req.body;
  const service = await prisma.service.update({
    where: { id: req.params.id },
    data: {
      ...(type !== undefined && { type }),
      ...(title !== undefined && { title: title.trim() }),
      ...(summary !== undefined && { summary: summary.trim() }),
      ...(description !== undefined && { description: description.trim() }),
      ...(price !== undefined && { price: Math.round(price * 100) }),
      ...(durationText !== undefined && { durationText: durationText?.trim() || null }),
      ...(features !== undefined && { features: JSON.stringify(features) }),
      ...(imageEmoji !== undefined && { imageEmoji }),
      ...(active !== undefined && { active }),
      ...(accessInfo !== undefined && { accessInfo: accessInfo?.trim() || null }),
    },
  });
  res.json(service);
});

router.delete("/services/:id", async (req, res) => {
  await prisma.service.update({ where: { id: req.params.id }, data: { active: false } });
  res.json({ ok: true });
});

// ----- Orders -----
router.get("/orders", async (req, res) => {
  const orders = await prisma.order.findMany({
    include: { items: { include: { service: true } }, user: true },
    orderBy: { createdAt: "desc" },
  });
  res.json(
    orders.map((o) => ({
      ...o,
      user: { name: o.user.name, email: o.user.email },
    }))
  );
});

// ----- Analytics -----
router.get("/analytics", async (req, res) => {
  const paidOrders = await prisma.order.findMany({
    where: { status: "PAID" },
    include: { items: { include: { service: true } } },
  });

  const revenue = paidOrders.reduce((sum, o) => sum + o.total, 0) / 100;
  const orderCount = paidOrders.length;

  const salesByService = {};
  for (const order of paidOrders) {
    for (const item of order.items) {
      const key = item.service.title;
      salesByService[key] = (salesByService[key] || 0) + item.quantity;
    }
  }

  const revenueByType = { FREELANCE: 0, COURSE: 0 };
  for (const order of paidOrders) {
    for (const item of order.items) {
      revenueByType[item.service.type] += (item.price * item.quantity) / 100;
    }
  }

  res.json({
    revenue,
    orderCount,
    avgOrderValue: orderCount ? +(revenue / orderCount).toFixed(2) : 0,
    salesByService,
    revenueByType,
  });
});

// ----- Coupons -----
router.get("/coupons", async (req, res) => {
  res.json(await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } }));
});

router.post("/coupons", async (req, res) => {
  const { code, percentOff } = req.body;
  if (!isValidCouponCode(code)) {
    return res.status(400).json({ error: "Coupon code must be 3-20 uppercase letters, numbers, - or _" });
  }
  if (!isPercentOff(percentOff)) {
    return res.status(400).json({ error: "Percent off must be a whole number between 1 and 100" });
  }
  const existing = await prisma.coupon.findUnique({ where: { code: code.toUpperCase().trim() } });
  if (existing) return res.status(409).json({ error: "That coupon code already exists" });

  const coupon = await prisma.coupon.create({
    data: { code: code.toUpperCase().trim(), percentOff: Number(percentOff) },
  });
  res.status(201).json(coupon);
});

router.delete("/coupons/:id", async (req, res) => {
  await prisma.coupon.update({ where: { id: req.params.id }, data: { active: false } });
  res.json({ ok: true });
});

export default router;