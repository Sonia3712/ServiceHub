import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { useCart } from "../context/CartContext";

export default function ServiceDetail() {
  const { slug } = useParams();
  const [service, setService] = useState(null);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/services/${slug}`).then(setService).catch(() => setService(false));
  }, [slug]);

  if (service === null) return <div className="max-w-3xl mx-auto px-6 py-20 text-muted">Loading…</div>;
  if (service === false)
    return <div className="max-w-3xl mx-auto px-6 py-20 text-muted">That listing isn't available anymore.</div>;

  const accent = service.type === "FREELANCE" ? "work" : "learn";

  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <span className={`font-mono text-xs uppercase tracking-widest ${accent === "work" ? "text-work" : "text-learn"}`}>
        {service.type === "FREELANCE" ? "Freelance Work" : "Online Course"}
      </span>
      <div className="text-5xl mt-4 mb-3">{service.imageEmoji}</div>
      <h1 className="font-display text-4xl mb-3">{service.title}</h1>
      <p className="text-muted text-lg mb-6">{service.summary}</p>

      <div className="ticket p-6 mb-8">
        <p className="leading-relaxed">{service.description}</p>
        <ul className="mt-5 space-y-2">
          {service.features.map((f, i) => (
            <li key={i} className="flex items-center gap-2 text-sm text-muted">
              <span className={accent === "work" ? "text-work" : "text-learn"}>✦</span>
              {f}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center justify-between border-t border-line pt-6">
        <div>
          <div className="font-mono text-3xl">${service.price.toFixed(0)}</div>
          <div className="text-xs text-muted">{service.durationText}</div>
        </div>
        <button
          onClick={() => {
            addItem(service);
            setAdded(true);
          }}
          className="px-6 py-3 rounded-full bg-ink text-base font-medium hover:bg-work transition"
        >
          {added ? "Added ✓" : "Add to cart"}
        </button>
      </div>
      {added && (
        <button onClick={() => navigate("/cart")} className="mt-4 text-sm text-muted hover:text-ink underline underline-offset-4">
          Go to cart →
        </button>
      )}
    </div>
  );
}
