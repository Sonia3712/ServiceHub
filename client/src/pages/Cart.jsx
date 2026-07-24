import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

export default function Cart() {
  const { items, removeItem, updateQuantity, total, clearCart } = useCart();
  const { user } = useAuth();
  const [coupon, setCoupon] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleCheckout() {
    if (!user) return navigate("/login?next=/cart");
    setLoading(true);
    setError("");
    try {
      const data = await api.post("/orders/checkout", {
        items: items.map((i) => ({ serviceId: i.serviceId, quantity: i.quantity })),
        couponCode: coupon || undefined,
      });
      clearCart();
      window.location.href = data.redirectUrl;
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <p className="text-muted mb-4">Your cart is empty.</p>
        <button onClick={() => navigate("/work")} className="text-work underline underline-offset-4">
          Browse listings
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <h1 className="font-display text-3xl mb-8">Your cart</h1>

      <div className="space-y-3 mb-8">
        {items.map((item) => (
          <div key={item.serviceId} className="ticket p-4 flex items-center justify-between">
            <div>
              <div className="font-medium">{item.title}</div>
              <div className="text-xs text-muted font-mono">${item.price.toFixed(0)} each</div>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={1}
                value={item.quantity}
                onChange={(e) => updateQuantity(item.serviceId, parseInt(e.target.value) || 1)}
                className="w-14 bg-surface2 border border-line rounded-md text-center py-1 font-mono text-sm"
              />
              <button onClick={() => removeItem(item.serviceId)} className="text-muted hover:text-red-400 text-sm">
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mb-6">
        <input
          value={coupon}
          onChange={(e) => setCoupon(e.target.value)}
          placeholder="Coupon code"
          className="flex-1 bg-surface2 border border-line rounded-md px-3 py-2 text-sm font-mono"
        />
      </div>

      <div className="flex items-center justify-between border-t border-line pt-6 mb-6">
        <span className="text-muted">Total</span>
        <span className="font-mono text-2xl">${total.toFixed(0)}</span>
      </div>

      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

      <button
        onClick={handleCheckout}
        disabled={loading}
        className="w-full py-3 rounded-full bg-work text-base font-medium hover:opacity-90 transition disabled:opacity-50"
      >
        {loading ? "Redirecting…" : "Checkout"}
      </button>
    </div>
  );
}
