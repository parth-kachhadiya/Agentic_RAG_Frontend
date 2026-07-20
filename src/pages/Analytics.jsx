import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, MessagesSquare, Timer, ThumbsUp, ThumbsDown } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, CartesianGrid, Tooltip, Cell } from "recharts";
import { getAnalyticsSummary } from "../api";
import { useAuth } from "../context/AuthContext";

const DOMAIN_COLORS = {
  billing: "#2F9E68",
  technical: "#3B6FE0",
  product: "#8B5FE8",
  faq: "#C9932E",
  complaint: "#E0573B",
};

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
      <div className="min-h-screen flex items-center justify-center">
        <p className="font-mono text-sm text-muted">Loading...</p>
      </div>
    );
  }

  const chartData = Object.entries(data.agent_usage).map(([domain, count]) => ({ domain, count }));
  const satisfactionPct = data.satisfaction.score !== null ? Math.round(data.satisfaction.score * 100) : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-canvas to-brand-soft/20 px-6 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display font-semibold text-2xl">Analytics</h1>
          <Link
            to="/"
            className="flex items-center gap-1.5 text-sm text-muted hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to chat
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
          <Card icon={MessagesSquare} label="Total conversations" value={data.total_conversations} />
          <Card
            icon={Timer}
            label="Avg. response time"
            value={data.average_response_time_seconds ? `${data.average_response_time_seconds}s` : "—"}
          />
          <Card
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

        <div className="bg-surface border border-gray-100 rounded-2xl p-6 shadow-sm shadow-ink/5">
          <h2 className="font-mono text-xs uppercase tracking-wide text-muted mb-4">Agent usage</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F5" vertical={false} />
              <XAxis dataKey="domain" tick={{ fontSize: 12, fontFamily: "JetBrains Mono" }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip
                contentStyle={{ borderRadius: 10, border: "1px solid #F0F0F5", fontSize: 13 }}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {chartData.map((entry) => (
                  <Cell key={entry.domain} fill={DOMAIN_COLORS[entry.domain] || "#5B4FE8"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function Card({ icon: Icon, label, value, sub }) {
  return (
    <div className="bg-surface border border-gray-100 rounded-2xl p-5 shadow-sm shadow-ink/5 hover:shadow-md hover:shadow-ink/5 transition-shadow">
      <div className="flex items-center gap-1.5 mb-2">
        <Icon className="w-3.5 h-3.5 text-brand" />
        <p className="font-mono text-xs uppercase tracking-wide text-muted">{label}</p>
      </div>
      <p className="font-display text-2xl font-semibold">{value}</p>
      {sub && <div className="text-xs text-muted mt-1">{sub}</div>}
    </div>
  );
}
