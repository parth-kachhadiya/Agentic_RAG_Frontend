const COLORS = {
  billing: "bg-domain-billing/10 text-domain-billing border-domain-billing/25",
  technical: "bg-domain-technical/10 text-domain-technical border-domain-technical/25",
  product: "bg-domain-product/10 text-domain-product border-domain-product/25",
  faq: "bg-domain-faq/10 text-domain-faq border-domain-faq/25",
  complaint: "bg-domain-complaint/10 text-domain-complaint border-domain-complaint/25",
};

export default function DomainTag({ domain }) {
  if (!domain || domain === "unknown" || domain === "error") return null;

  const parts = domain.split("+");

  return (
    <div className="flex items-center gap-1.5 flex-wrap animate-fade-up">
      <span className="font-mono text-[10px] text-muted uppercase tracking-wide">routed via</span>
      {parts.map((d, i) => (
        <span
          key={d}
          style={{ "--i": i + 1 }}
          className={`font-mono text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded border animate-check-in stagger ${
            COLORS[d] || "bg-gray-100 text-gray-500 border-gray-200"
          }`}
        >
          {d}
        </span>
      ))}
    </div>
  );
}
