import { Resend } from "resend";

const configured = process.env.RESEND_API_KEY && !process.env.RESEND_API_KEY.includes("placeholder");
const resend = configured ? new Resend(process.env.RESEND_API_KEY) : null;

// Sends a simple order confirmation email. Safe to call even if Resend isn't
// configured yet — it just logs and skips, so it never breaks checkout.
export async function sendOrderConfirmationEmail({ to, name, order }) {
  if (!configured) {
    console.log(`[email skipped — no RESEND_API_KEY set] Would confirm order ${order.id} to ${to}`);
    return;
  }

  const itemLines = order.items
    .map((item) => `- ${item.service.title} × ${item.quantity} — $${(item.price / 100).toFixed(2)}`)
    .join("\n");

  try {
    await resend.emails.send({
      from: process.env.EMAIL_FROM || "orders@yourdomain.com",
      to,
      subject: "Your order is confirmed",
      text: `Hi ${name},

Thanks for your order! Here's what you got:

${itemLines}

Total: $${(order.total / 100).toFixed(2)}

You can view access details and your order history anytime by logging in.

— ServiceHub`,
    });
  } catch (err) {
    // Never let an email failure break the checkout flow — just log it.
    console.error("Failed to send order confirmation email:", err.message);
  }
}