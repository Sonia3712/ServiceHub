import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("admin1234", 10);
  const customerPassword = await bcrypt.hash("customer1234", 10);

  await prisma.user.upsert({
    where: { email: "admin@servicehub.dev" },
    update: {},
    create: { email: "admin@servicehub.dev", password: adminPassword, name: "Admin", role: "ADMIN" },
  });

  await prisma.user.upsert({
    where: { email: "customer@servicehub.dev" },
    update: {},
    create: { email: "customer@servicehub.dev", password: customerPassword, name: "Test Customer", role: "CUSTOMER" },
  });

  const services = [
    {
      type: "FREELANCE",
      title: "Landing Page Sprint",
      slug: "landing-page-sprint",
      summary: "A conversion-focused landing page, designed and built in one week.",
      description:
        "I design and build a single high-converting landing page for your product or campaign: responsive layout, copy polish pass, analytics wired up, and one round of revisions included. Delivered as a deployed page on your domain.",
      price: 65000,
      durationText: "5 business days delivery",
      features: JSON.stringify([
        "Custom responsive design",
        "1 revision round",
        "Analytics + SEO basics included",
        "Deployed to your domain",
      ]),
      imageEmoji: "🚀",
    },
    {
      type: "FREELANCE",
      title: "Full Store Build",
      slug: "full-store-build",
      summary: "End-to-end e-commerce site: catalog, checkout, and admin panel.",
      description:
        "A complete online store build — product catalog, cart and checkout with card + PayPal, an admin panel for managing inventory and orders, and a short handoff walkthrough so your team can run it day to day.",
      price: 250000,
      durationText: "3-4 weeks delivery",
      features: JSON.stringify([
        "Payment gateway integration",
        "Admin panel for orders & inventory",
        "Mobile-responsive storefront",
        "Handoff guide included",
      ]),
      imageEmoji: "🛠️",
    },
    {
      type: "COURSE",
      title: "React from Zero to Shipped",
      slug: "react-zero-to-shipped",
      summary: "Build and deploy three real projects while learning React the practical way.",
      description:
        "A project-based course covering React fundamentals, hooks, state management, and deployment. You'll build three real projects — a dashboard, a form-heavy app, and a small e-commerce page — and finish with a portfolio you can show employers.",
      price: 19900,
      durationText: "6 hours of video + exercises",
      features: JSON.stringify([
        "Lifetime access",
        "3 downloadable project files",
        "Certificate of completion",
        "Private Q&A community",
      ]),
      imageEmoji: "⚛️",
    },
    {
      type: "COURSE",
      title: "SEO Fundamentals for Founders",
      slug: "seo-fundamentals-for-founders",
      summary: "The technical and content SEO basics every founder should know before hiring help.",
      description:
        "A no-fluff course on getting your site found: technical SEO checklist, keyword research without expensive tools, and a content plan template you can reuse for every new page you publish.",
      price: 14900,
      durationText: "3 hours of video",
      features: JSON.stringify([
        "Downloadable SEO checklist",
        "Keyword research template",
        "Lifetime access",
      ]),
      imageEmoji: "📈",
    },
  ];

  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: {},
      create: service,
    });
  }

  await prisma.coupon.upsert({
    where: { code: "LAUNCH10" },
    update: {},
    create: { code: "LAUNCH10", percentOff: 10 },
  });

  console.log("Seed complete.");
  console.log(`Admin login:    admin@servicehub.dev / ${adminPasswordPlain}`);
  console.log(`Customer login: customer@servicehub.dev / ${customerPasswordPlain}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
