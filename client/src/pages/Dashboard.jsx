import { useEffect, useState } from "react";
import { api } from "../lib/api";

export default function Dashboard() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get("/orders/mine").then(setOrders).catch(() => {});
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="font-display text-3xl mb-8">My orders</h1>
      {orders.length === 0 ? (
        <p className="text-muted">No orders yet.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="ticket p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-xs text-muted">#{o.id.slice(0, 10)}</span>
                <StatusBadge status={o.status} />
              </div>
              <ul className="text-sm space-y-2 mb-3">
                {o.items.map((item) => (
                  <li key={item.id}>
                    <div className="flex justify-between">
                      <span>
                        {item.service.title} × {item.quantity}
                      </span>
                      <span className="font-mono text-muted">${(item.price / 100).toFixed(0)}</span>
                    </div>
                    {o.status === "PAID" && item.service.accessInfo && (
                      <div className="mt-1 text-xs bg-learn/10 border border-learn/30 rounded-md px-3 py-2 text-learn">
                        {item.service.accessInfo}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
              <div className="flex justify-between border-t border-line pt-3 text-sm">
                <span className="text-muted">Total</span>
                <span className="font-mono">${(o.total / 100).toFixed(0)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    PAID: "text-learn border-learn/40 bg-learn/10",
    PENDING: "text-work border-work/40 bg-work/10",
    FAILED: "text-red-400 border-red-400/40 bg-red-400/10",
    REFUNDED: "text-muted border-line",
  };
  return <span className={`text-xs font-mono px-2 py-0.5 rounded-full border ${styles[status] || ""}`}>{status}</span>;
}