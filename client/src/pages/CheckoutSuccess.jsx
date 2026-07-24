import { useSearchParams, Link } from "react-router-dom";

export default function CheckoutSuccess() {
  const [params] = useSearchParams();
  const orderId = params.get("order");

  return (
    <div className="max-w-md mx-auto px-6 py-24 text-center">
      <div className="text-5xl mb-4">🎟️</div>
      <h1 className="font-display text-3xl mb-3">You're in.</h1>
      <p className="text-muted mb-2">Your order has been confirmed.</p>
      {orderId && <p className="font-mono text-xs text-muted mb-8">Order #{orderId.slice(0, 10)}</p>}
      <Link to="/dashboard" className="px-5 py-2.5 rounded-full bg-ink text-base font-medium hover:bg-work transition inline-block">
        View my orders
      </Link>
    </div>
  );
}
