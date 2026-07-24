import { useEffect, useState } from "react";
import { api } from "../../lib/api";

const empty = {
  type: "FREELANCE",
  title: "",
  summary: "",
  description: "",
  price: "",
  durationText: "",
  features: "",
  imageEmoji: "✦",
  accessInfo: "",
};

export default function AdminServices() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  function load() {
    api.get("/admin/services").then(setServices).catch(() => {});
  }

  useEffect(load, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const payload = {
      ...form,
      price: parseFloat(form.price),
      features: form.features.split("\n").map((f) => f.trim()).filter(Boolean),
    };
    try {
      if (editingId) {
        await api.put(`/admin/services/${editingId}`, payload);
      } else {
        await api.post("/admin/services", payload);
      }
      setForm(empty);
      setEditingId(null);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  function startEdit(s) {
    setEditingId(s.id);
    setForm({
      type: s.type,
      title: s.title,
      summary: s.summary,
      description: s.description,
      price: s.price,
      durationText: s.durationText || "",
      features: s.features.join("\n"),
      imageEmoji: s.imageEmoji,
      accessInfo: s.accessInfo || "",
    });
  }

  async function handleDelete(id) {
    if (!confirm("Deactivate this listing?")) return;
    await api.del(`/admin/services/${id}`);
    load();
  }

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <div>
        <h2 className="font-display text-xl mb-4">{editingId ? "Edit listing" : "New listing"}</h2>
        <form onSubmit={handleSubmit} className="space-y-3 ticket p-5">
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="w-full bg-surface2 border border-line rounded-md px-3 py-2 text-sm"
          >
            <option value="FREELANCE">Freelance Work</option>
            <option value="COURSE">Online Course</option>
          </select>
          <input
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full bg-surface2 border border-line rounded-md px-3 py-2 text-sm"
            required
          />
          <input
            placeholder="Summary (one line)"
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            className="w-full bg-surface2 border border-line rounded-md px-3 py-2 text-sm"
            required
          />
          <textarea
            placeholder="Full description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full bg-surface2 border border-line rounded-md px-3 py-2 text-sm min-h-24"
            required
          />
          <div className="flex gap-3">
            <input
              type="number"
              step="0.01"
              placeholder="Price (USD)"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="w-full bg-surface2 border border-line rounded-md px-3 py-2 text-sm"
              required
            />
            <input
              placeholder="Duration text"
              value={form.durationText}
              onChange={(e) => setForm({ ...form, durationText: e.target.value })}
              className="w-full bg-surface2 border border-line rounded-md px-3 py-2 text-sm"
            />
          </div>
          <input
            placeholder="Emoji icon"
            value={form.imageEmoji}
            onChange={(e) => setForm({ ...form, imageEmoji: e.target.value })}
            className="w-full bg-surface2 border border-line rounded-md px-3 py-2 text-sm"
          />
          <textarea
            placeholder="Features (one per line)"
            value={form.features}
            onChange={(e) => setForm({ ...form, features: e.target.value })}
            className="w-full bg-surface2 border border-line rounded-md px-3 py-2 text-sm min-h-20"
          />
          <div>
            <textarea
              placeholder="Access info shown to customer after payment (e.g. a Loom link, Calendly link, or course URL)"
              value={form.accessInfo}
              onChange={(e) => setForm({ ...form, accessInfo: e.target.value })}
              className="w-full bg-surface2 border border-line rounded-md px-3 py-2 text-sm min-h-16"
            />
            <p className="text-xs text-muted mt-1">
              Shown only to customers after their order is marked PAID — this is how they actually get the thing they bought.
            </p>
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <div className="flex gap-2">
            <button type="submit" className="flex-1 py-2 rounded-full bg-work text-base font-medium">
              {editingId ? "Save changes" : "Create listing"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(empty);
                }}
                className="px-4 py-2 rounded-full border border-line text-sm"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div>
        <h2 className="font-display text-xl mb-4">Listings ({services.length})</h2>
        <div className="space-y-3">
          {services.map((s) => (
            <div key={s.id} className="ticket p-4 flex items-center justify-between">
              <div>
                <div className="font-medium flex items-center gap-2">
                  {s.title} {!s.active && <span className="text-xs text-muted">(inactive)</span>}
                </div>
                <div className="text-xs text-muted font-mono">
                  {s.type} · ${s.price.toFixed(0)}
                </div>
              </div>
              <div className="flex gap-3 text-sm">
                <button onClick={() => startEdit(s)} className="text-muted hover:text-ink">
                  Edit
                </button>
                <button onClick={() => handleDelete(s.id)} className="text-muted hover:text-red-400">
                  Deactivate
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}