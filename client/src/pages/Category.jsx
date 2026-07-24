import { useEffect, useState } from "react";
import { api } from "../lib/api";
import ServiceCard from "../components/ServiceCard";

export default function Category({ type }) {
  const [services, setServices] = useState([]);
  const isWork = type === "FREELANCE";

  useEffect(() => {
    api.get(`/services?type=${type}`).then(setServices).catch(() => {});
  }, [type]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-16">
      <span className={`font-mono text-xs uppercase tracking-widest ${isWork ? "text-work" : "text-learn"}`}>
        {isWork ? "Freelance Work" : "Online Courses"}
      </span>
      <h1 className="font-display text-4xl mt-3 mb-10">
        {isWork ? "Packaged, fixed-scope engagements" : "Learn a skill, at your own pace"}
      </h1>
      {services.length === 0 ? (
        <p className="text-muted">Nothing listed here yet — check back soon.</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {services.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
      )}
    </div>
  );
}
