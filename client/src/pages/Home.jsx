import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import ServiceCard from "../components/ServiceCard";

export default function Home() {
  const [services, setServices] = useState([]);

  useEffect(() => {
    api.get("/services").then(setServices).catch(() => {});
  }, []);

  return (
    <div>
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16">
        <div className="max-w-2xl">
          <span className="font-mono text-xs text-muted uppercase tracking-widest">Two shelves. One checkout.</span>
          <h1 className="font-display text-5xl md:text-6xl leading-[1.05] mt-4 mb-6">
            Buy the outcome, <br /> not the hours.
          </h1>
          <p className="text-muted text-lg leading-relaxed mb-8">
            Packaged freelance work and self-paced courses, sold like tickets — pick one, check out securely,
            and get instant access or a scheduling link. No quote requests, no back-and-forth.
          </p>
          <div className="flex gap-3">
            <Link to="/work" className="px-5 py-2.5 rounded-full bg-work text-base font-medium hover:opacity-90 transition">
              Browse freelance work
            </Link>
            <Link to="/learn" className="px-5 py-2.5 rounded-full border border-line hover:border-learn hover:text-learn transition">
              Browse courses
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="font-display text-2xl">Available now</h2>
          <span className="text-xs font-mono text-muted">{services.length} listings</span>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {services.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
      </section>
    </div>
  );
}
