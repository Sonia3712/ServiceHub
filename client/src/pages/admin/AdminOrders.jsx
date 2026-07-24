import { useEffect, useState } from "react";
import { api } from "../../lib/api";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get("/admin/orders").then(setOrders).catch(() => {});
  }, []);

  return (
    <div>
      <h2 className="font-display text-xl mb-4">All orders ({orders.length})</h2>
      <div className="space-y-3">
        {orders.map((o) => (
          <div key={o.id} className="ticket p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-xs text-muted">#{o.id.slice(0, 10)}</span>
              <span className="text-xs font-mono">{o.status}</span>
            </div>
            <div className="text-sm mb-2">
              {o.user.name} · <span className="text-muted">{o.user.email}</span>
            </div>
            <ul className="text-xs text-muted space-y-0.5">
              {o.items.map((item) => (
                <li key={item.id}>
                  {item.service.title} × {item.quantity}
                </li>
              ))}
            </ul>
            <div className="text-right font-mono text-sm mt-2">${(o.total / 100).toFixed(0)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
