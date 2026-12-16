import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, MessagesSquare, Timer, ThumbsUp, ThumbsDown, DollarSign, Coins, CalendarDays } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, CartesianGrid, Tooltip, Cell } from "recharts";
import { getAnalyticsSummary } from "../api";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "../components/ThemeToggle";
import ResponseTimePercentile from "../components/ResponseTimePercentile";

const DOMAIN_COLORS = {
  billing: "#2F9E68",
  technical: "#3B6FE0",
  product: "#8B5FE8",
  faq: "#C9932E",
  complaint: "#E0573B",
  unknown: "#8A8FA3",
};
const FALLBACK_COLOR = "#5B4FE8";
const colorOf = (part) => DOMAIN_COLORS[part] || FALLBACK_COLOR;

// "billing+technical" -> ["billing", "technical"]
const routeParts = (domain) => (domain ? domain.split("+").map((p) => p.trim()).filter(Boolean) : []);
// Safe SVG id for a route's striped fill
const gradientId = (domain) => `route-${(domain || "none").replace(/[^a-z0-9]+/gi, "-")}`;

// X-axis label: one line per section, each in its own colour, joined by small "+" marks.
function RouteTick({ x, y, payload }) {
  const parts = routeParts(payload.value);
  if (!parts.length) {
    return (
      <text x={x} y={y + 14} textAnchor="middle" fontSize={11} fontFamily="JetBrains Mono" fill="rgb(var(--muted))">
        (none)
      </text>
    );
  }
  const lineHeight = 14;
  return (
    <g transform={`translate(${x},${y + 14})`}>
      {parts.map((part, i) => (
        <text
          key={part}
          y={i * lineHeight * 1.6}
          textAnchor="middle"
          fontSize={11}
          fontFamily="JetBrains Mono"
          fontWeight={600}
          fill={colorOf(part)}
        >
          {part}
          {i < parts.length - 1 && (
            <tspan x={0} dy={lineHeight * 0.8} fontSize={10} fontWeight={400} fill="rgb(var(--muted))">
              +
            </tspan>
          )}
        </text>
      ))}
    </g>
  );
}

export default function Analytics() {
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    getAnalyticsSummary(token)
      .then(setData)
      .catch((err) => {
        if (err.status === 403) setForbidden(true);
        else setError(true);
      });
  }, [token]);

  if (forbidden) {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col gap-3">
        <p className="text-muted">You don't have access to this page.</p>
        <Link to="/" className="text-brand text-sm font-medium">
          Back to chat
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted">Couldn't load analytics. Please try again.</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-canvas to-brand-soft/20 px-6 py-8" role="status" aria-label="Loading analytics">
        <div className="max-w-4xl mx-auto">
          <div className="skeleton h-7 w-36 mb-8" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
            {[0, 1, 2].map((i) => (
              <div key={i} className="bg-surface border border-gray-100 rounded-2xl p-5">
                <div className="skeleton h-3 w-24 mb-3" />
                <div className="skeleton h-7 w-16" />
              </div>
            ))}
          </div>
          <div className="bg-surface border border-gray-100 rounded-2xl p-6">
            <div className="skeleton h-[240px] w-full" />
          </div>
        </div>
      </div>
    );
  }

  const chartData = Object.entries(data.agent_usage).map(([domain, count]) => ({ domain, count }));
  const multiRoutes = chartData.filter((d) => routeParts(d.domain).length > 1);
  const maxParts = Math.max(1, ...chartData.map((d) => routeParts(d.domain).length));
  const satisfactionPct = data.satisfaction.score !== null ? Math.round(data.satisfaction.score * 100) : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-canvas to-brand-soft/20 px-6 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8 animate-fade-up">
          <h1 className="font-display font-semibold text-2xl">Analytics</h1>
          <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            to="/"
            className="press group flex items-center gap-1.5 text-sm text-muted hover:text-ink px-2 py-1 -mx-2 rounded-md hover:bg-surface"
          >
            <ArrowLeft className="w-4 h-4 transition-transform duration-200 ease-spring group-hover:-translate-x-1" />
            Back to chat
          </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
          <Card index={1} icon={MessagesSquare} label="Total conversations" value={data.total_conversations} />
          <Card
            index={2}
            icon={Timer}
            label="Avg. response time"
            value={data.average_response_time_seconds ? `${data.average_response_time_seconds}s` : "—"}
          />
          <Card
            index={3}
            icon={ThumbsUp}
            label="Satisfaction"
            value={satisfactionPct !== null ? `${satisfactionPct}%` : "—"}
            sub={
              <span className="flex items-center gap-2">
                <span className="flex items-center gap-0.5">
                  <ThumbsUp className="w-3 h-3" /> {data.satisfaction.thumbs_up}
                </span>
                <span className="flex items-center gap-0.5">
                  <ThumbsDown className="w-3 h-3" /> {data.satisfaction.thumbs_down}
                </span>
              </span>
            }
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
          <Card index={4} icon={DollarSign} label="Total cost" value={formatUsd(data.cost?.total_usd)}
            sub={data.cost ? `${data.cost.queries_with_cost} queries` : null} corner={formatInr(data.cost?.total_usd)} />
          <Card index={5} icon={Coins} label="Avg. cost / query" value={formatUsd(data.cost?.average_per_query_usd)}
            corner={formatInr(data.cost?.average_per_query_usd)} />
          <Card index={6} icon={CalendarDays} label="Cost this month" value={formatUsd(data.cost?.this_month_usd)}
            corner={formatInr(data.cost?.this_month_usd)} />
        </div>

        <div className="bg-surface border border-gray-100 rounded-2xl p-6 shadow-sm shadow-ink/5 animate-fade-up stagger" style={{ "--i": 7 }}>
          <h2 className="font-mono text-xs uppercase tracking-wide text-muted mb-4">Agent usage</h2>
          <ResponsiveContainer width="100%" height={220 + maxParts * 22}>
            <BarChart data={chartData} margin={{ bottom: 4 }}>
              <defs>
                {/* A bar for a multi-section route is striped in its sections' colours */}
                {multiRoutes.map(({ domain }) => {
                  const parts = routeParts(domain);
                  return (
                    <linearGradient key={domain} id={gradientId(domain)} x1="0" y1="0" x2="1" y2="0">
                      {parts.flatMap((part, i) => [
                        <stop key={`${part}-a`} offset={`${(i / parts.length) * 100}%`} stopColor={colorOf(part)} />,
                        <stop key={`${part}-b`} offset={`${((i + 1) / parts.length) * 100}%`} stopColor={colorOf(part)} />,
                      ])}
                    </linearGradient>
                  );
                })}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--gray-100))" vertical={false} />
              <XAxis
                dataKey="domain"
                interval={0}
                height={14 + maxParts * 22}
                tick={<RouteTick />}
                tickLine={false}
              />
              <YAxis tick={{ fontSize: 12, fill: "rgb(var(--muted))" }} allowDecimals={false} />
              <Tooltip
                cursor={{ fill: "rgb(var(--brand-soft))", opacity: 0.6, radius: 6 }}
                labelFormatter={(domain) => routeParts(domain).join(" + ") || "(none)"}
                formatter={(value) => [value, "conversations"]}
                contentStyle={{ borderRadius: 10, border: "1px solid rgb(var(--gray-200))", background: "rgb(var(--surface))", color: "rgb(var(--ink))", fontSize: 13, boxShadow: "0 8px 24px rgba(20,22,43,0.08)" }}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} animationDuration={900} animationEasing="ease-out">
                {chartData.map((entry) => (
                  <Cell
                    key={entry.domain}
                    fill={routeParts(entry.domain).length > 1 ? `url(#${gradientId(entry.domain)})` : colorOf(entry.domain)}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <ResponseTimePercentile samples={data.response_times} index={8} />
      </div>
    </div>
  );
}

// Fixed rate, update now and then (mid-market rate on 2026-12-16, wise.com).
const USD_TO_INR = 92.10;

function formatInr(usd) {
  if (usd === null || usd === undefined) return null;
  return `₹${(usd * USD_TO_INR).toFixed(2)}`;
}

// Cost values are small: show 4 decimals under $1 ($0.0131), 2 above ($12.40).
function formatUsd(v) {
  if (v === null || v === undefined) return "—";
  return `$${v.toFixed(v < 1 ? 4 : 2)}`;
}

function Card({ icon: Icon, label, value, sub, corner, index = 0 }) {
  return (
    <div
      style={{ "--i": index }}
      className="relative group bg-surface border border-gray-100 rounded-2xl p-5 shadow-sm shadow-ink/5 hover:shadow-lg hover:shadow-brand/10 hover:border-brand/20 hover:-translate-y-0.5 transition-all duration-300 ease-smooth animate-fade-up stagger"
    >
      <div className="flex items-center gap-1.5 mb-2">
        <Icon className="w-3.5 h-3.5 text-brand transition-transform duration-300 ease-spring group-hover:scale-125 group-hover:-rotate-6" />
        <p className="font-mono text-xs uppercase tracking-wide text-muted">{label}</p>
      </div>
      <p className="font-display text-2xl font-semibold">{value}</p>
      {sub && <div className="text-xs text-muted mt-1">{sub}</div>}
      {corner && <span className="absolute bottom-3 right-4 font-mono text-xs text-muted">{corner}</span>}
    </div>
  );
}
