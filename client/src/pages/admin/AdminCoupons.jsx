import { useEffect, useState } from "react";
import { api } from "../../lib/api";

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [code, setCode] = useState("");
  const [percentOff, setPercentOff] = useState("");
  const [error, setError] = useState("");

  function load() {
    api.get("/admin/coupons").then(setCoupons).catch(() => {});
  }

  useEffect(load, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await api.post("/admin/coupons", { code, percentOff: Number(percentOff) });
      setCode("");
      setPercentOff("");
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleDeactivate(id) {
    if (!confirm("Deactivate this coupon?")) return;
    await api.del(`/admin/coupons/${id}`);
    load();
  }

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <div>
        <h2 className="font-display text-xl mb-4">New coupon</h2>
        <form onSubmit={handleSubmit} className="space-y-3 ticket p-5">
          <input
            placeholder="Code, e.g. LAUNCH10"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            pattern="^[A-Z0-9_-]{3,20}$"
            title="3-20 uppercase letters, numbers, - or _"
            className="w-full bg-surface2 border border-line rounded-md px-3 py-2 text-sm font-mono"
            required
          />
          <input
            type="number"
            min={1}
            max={100}
            placeholder="Percent off (e.g. 10)"
            value={percentOff}
            onChange={(e) => setPercentOff(e.target.value)}
            className="w-full bg-surface2 border border-line rounded-md px-3 py-2 text-sm"
            required
          />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button type="submit" className="w-full py-2 rounded-full bg-work text-base font-medium">
            Create coupon
          </button>
        </form>
      </div>

      <div>
        <h2 className="font-display text-xl mb-4">Active coupons ({coupons.filter((c) => c.active).length})</h2>
        <div className="space-y-3">
          {coupons.length === 0 && <p className="text-muted text-sm">No coupons yet.</p>}
          {coupons.map((c) => (
            <div key={c.id} className="ticket p-4 flex items-center justify-between">
              <div>
                <div className="font-mono font-medium flex items-center gap-2">
                  {c.code} {!c.active && <span className="text-xs text-muted">(inactive)</span>}
                </div>
                <div className="text-xs text-muted">{c.percentOff}% off</div>
              </div>
              {c.active && (
                <button onClick={() => handleDeactivate(c.id)} className="text-sm text-muted hover:text-red-400">
                  Deactivate
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}