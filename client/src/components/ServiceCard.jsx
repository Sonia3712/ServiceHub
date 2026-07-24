import { Link } from "react-router-dom";

export default function ServiceCard({ service }) {
  const accent = service.type === "FREELANCE" ? "work" : "learn";
  const accentClass = accent === "work" ? "text-work border-work/40" : "text-learn border-learn/40";

  return (
    <Link
      to={`/service/${service.slug}`}
      className="ticket flex overflow-hidden hover:border-ink/30 transition group"
    >
      <div className="flex-1 p-6">
        <div className="flex items-center gap-2 text-xs font-mono text-muted mb-3">
          <span className={`px-2 py-0.5 rounded-full border ${accentClass}`}>
            {service.type === "FREELANCE" ? "WORK" : "LEARN"}
          </span>
          <span>{service.durationText}</span>
        </div>
        <div className="text-3xl mb-2">{service.imageEmoji}</div>
        <h3 className="font-display text-xl mb-1 group-hover:underline decoration-1 underline-offset-4">
          {service.title}
        </h3>
        <p className="text-sm text-muted leading-relaxed">{service.summary}</p>
      </div>

      <div className="ticket-perforation w-28 shrink-0 flex flex-col items-center justify-center gap-1 relative">
        <span className="ticket-notch left" />
        <span className="text-[10px] font-mono text-muted uppercase tracking-wide">Admit</span>
        <span className="font-mono text-xl font-medium">${service.price.toFixed(0)}</span>
      </div>
    </Link>
  );
}
