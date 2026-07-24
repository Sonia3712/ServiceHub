import { Router } from "express";
import { prisma } from "../lib/prisma.js";

const router = Router();

// GET /api/services?type=FREELANCE|COURSE
router.get("/", async (req, res) => {
  const { type } = req.query;
  const services = await prisma.service.findMany({
    where: {
      active: true,
      ...(type ? { type: type.toUpperCase() } : {}),
    },
    orderBy: { createdAt: "desc" },
  });
  res.json(services.map(serialize));
});

router.get("/:slug", async (req, res) => {
  const service = await prisma.service.findUnique({ where: { slug: req.params.slug } });
  if (!service || !service.active) return res.status(404).json({ error: "Service not found" });
  res.json(serialize(service));
});

function serialize(s) {
  // accessInfo is intentionally excluded here — it should only be visible to
  // a customer after they've actually paid (see /api/orders/mine), not on
  // the public listing page.
  const { accessInfo, ...rest } = s;
  return { ...rest, features: JSON.parse(s.features || "[]"), price: s.price / 100 };
}

export default router;