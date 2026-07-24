import { useEffect, useState } from "react";
import { api } from "../../lib/api";

export default function AdminAnalytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/admin/analytics").then(setData).catch(() => {});
  }, []);

  if (!data) return <p className="text-muted">Loading…</p>;

  return (
    <div>
      <div className="grid grid-cols-3 gap-4 mb-8">
        <Stat label="Revenue" value={`$${data.revenue.toFixed(0)}`} />
        <Stat label="Paid orders" value={data.orderCount} />
        <Stat label="Avg order value" value={`$${data.avgOrderValue.toFixed(0)}`} />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="ticket p-5">
          <h3 className="font-display text-lg mb-4">Revenue by category</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-work">Freelance Work</span>
              <span className="font-mono">${(data.revenueByType.FREELANCE || 0).toFixed(0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-learn">Online Courses</span>
              <span className="font-mono">${(data.revenueByType.COURSE || 0).toFixed(0)}</span>
            </div>
          </div>
        </div>

        <div className="ticket p-5">
          <h3 className="font-display text-lg mb-4">Units sold by listing</h3>
          <div className="space-y-2 text-sm">
            {Object.entries(data.salesByService).length === 0 && <p className="text-muted">No sales yet.</p>}
            {Object.entries(data.salesByService).map(([title, qty]) => (
              <div key={title} className="flex justify-between">
                <span>{title}</span>
                <span className="font-mono">{qty}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="ticket p-5">
      <div className="text-xs text-muted uppercase tracking-wide font-mono mb-1">{label}</div>
      <div className="font-display text-3xl">{value}</div>
    </div>
  );
}
