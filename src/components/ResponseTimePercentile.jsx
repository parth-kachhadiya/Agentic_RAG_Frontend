import { useMemo, useState } from "react";
import { Gauge } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";

/**
 * Response-time percentile chart with a p1–p100 slider.
 *
 * Expects per-request latencies from GET /analytics/summary as `response_times`:
 *   [{ "timestamp": "2026-12-11T10:15:00Z", "seconds": 2.41 }, ...]
 * A plain list of numbers ([2.41, 1.9, ...]) also works; then the chart shows the
 * percentile curve (p1 → p100) instead of the trend over time.
 */

const PRESETS = [50, 90, 95, 99];

const tooltipStyle = {
  borderRadius: 10,
  border: "1px solid rgb(var(--gray-200))",
  background: "rgb(var(--surface))",
  color: "rgb(var(--ink))",
  fontSize: 13,
  boxShadow: "0 8px 24px rgba(20,22,43,0.08)",
};
const tick = { fontSize: 12, fill: "rgb(var(--muted))" };

// Linear interpolation between closest ranks (same as numpy's default).
export function percentile(sorted, p) {
  if (!sorted.length) return null;
  if (sorted.length === 1) return sorted[0];
  const rank = (p / 100) * (sorted.length - 1);
  const lo = Math.floor(rank);
  const hi = Math.ceil(rank);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (rank - lo);
}

function normalize(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((r) => {
      if (typeof r === "number") return { seconds: r, time: null };
      const seconds = Number(r?.seconds ?? r?.response_time_seconds ?? r?.latency);
      const ts = r?.timestamp ?? r?.created_at ?? r?.at;
      const time = ts ? new Date(ts).getTime() : null;
      return { seconds, time: Number.isFinite(time) ? time : null };
    })
    .filter((r) => Number.isFinite(r.seconds) && r.seconds >= 0);
}

function bucketize(samples) {
  const times = samples.map((s) => s.time);
  const span = Math.max(...times) - Math.min(...times);
  const hourly = span < 2 * 24 * 3600e3;
  const groups = new Map();
  for (const s of samples) {
    const d = new Date(s.time);
    if (hourly) d.setMinutes(0, 0, 0);
    else d.setHours(0, 0, 0, 0);
    const key = d.getTime();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(s.seconds);
  }
  const fmt = hourly
    ? (t) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : (t) => new Date(t).toLocaleDateString([], { month: "short", day: "numeric" });
  const rows = [...groups.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([key, values]) => ({ label: fmt(key), sorted: values.sort((a, b) => a - b), n: values.length }));
  return { hourly, rows };
}

// Round axis ticks: pick a step from 1-2-2.5-5 × 10^n giving at most 5 intervals.
function niceTicks(max) {
  if (!(max > 0)) return [0, 1];
  const raw = max / 5;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((st) => st >= raw);
  const top = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = 0; v <= top + step / 2; v += step) ticks.push(+v.toFixed(4));
  return ticks;
}

const fmtSec = (v) => (v == null ? "—" : v < 10 ? `${v.toFixed(2)}s` : `${v.toFixed(1)}s`);

export default function ResponseTimePercentile({ samples: raw, index = 0 }) {
  const [p, setP] = useState(95);
  const samples = useMemo(() => normalize(raw), [raw]);
  const sortedAll = useMemo(() => samples.map((s) => s.seconds).sort((a, b) => a - b), [samples]);
  const timed = samples.length > 0 && samples.every((s) => s.time !== null);
  const { hourly, rows: buckets } = useMemo(
    () => (timed ? bucketize(samples) : { hourly: false, rows: [] }),
    [samples, timed]
  );

  const overall = percentile(sortedAll, p);
  const chartData = timed
    ? buckets.map((b) => ({ label: b.label, value: percentile(b.sorted, p), n: b.n }))
    : Array.from({ length: 100 }, (_, i) => ({ label: `p${i + 1}`, pct: i + 1, value: percentile(sortedAll, i + 1) }));

  const yTicks = niceTicks(Math.max(0, ...chartData.map((d) => d.value ?? 0)));

  return (
    <div
      className="bg-surface border border-gray-100 rounded-2xl p-6 shadow-sm shadow-ink/5 animate-fade-up stagger mt-6"
      style={{ "--i": index }}
    >
      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div>
          <h2 className="font-mono text-xs uppercase tracking-wide text-muted mb-2 flex items-center gap-1.5">
            <Gauge className="w-3.5 h-3.5 text-brand" />
            Response time percentile
          </h2>
          <p className="font-display text-2xl font-semibold tabular-nums">
            <span className="text-brand">p{p}</span> <span className="text-muted/60 font-normal">·</span>{" "}
            <span key={`${p}-${overall}`} className="inline-block animate-fade-up">{fmtSec(overall)}</span>
          </p>
          {overall != null && (
            <p className="text-xs text-muted mt-1">
              {p === 100
                ? `Slowest response across ${sortedAll.length.toLocaleString()} requests`
                : `${p}% of ${sortedAll.length.toLocaleString()} responses were at or under ${fmtSec(overall)}`}
            </p>
          )}
        </div>

        <div className="flex gap-1 bg-canvas rounded-lg p-1" role="group" aria-label="Percentile presets">
          {PRESETS.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setP(v)}
              className={`press font-mono text-xs px-2.5 py-1 rounded-md ${
                p === v ? "bg-surface text-brand shadow-sm font-medium" : "text-muted hover:text-ink"
              }`}
            >
              p{v}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <span className="font-mono text-[11px] text-muted w-6">p1</span>
        <input
          type="range"
          min={1}
          max={100}
          step={1}
          value={p}
          onChange={(e) => setP(Number(e.target.value))}
          className="range-brand flex-1"
          style={{ "--pct": `${((p - 1) / 99) * 100}%` }}
          aria-label="Percentile"
          aria-valuetext={`p${p}`}
        />
        <span className="font-mono text-[11px] text-muted w-8 text-right">p100</span>
      </div>

      {samples.length === 0 ? (
        <div className="h-[240px] flex flex-col items-center justify-center text-center gap-2 rounded-xl border border-dashed border-gray-200">
          <Gauge className="w-6 h-6 text-muted/40 animate-float" />
          <p className="text-sm text-muted">No per-request response times yet.</p>
          <p className="font-mono text-[11px] text-muted/70">
            expects <code>response_times</code> in /analytics/summary
          </p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={chartData} margin={{ top: 8, right: 20, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--gray-100))" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ ...tick, fontFamily: "JetBrains Mono" }}
              interval="preserveStartEnd"
              minTickGap={24}
            />
            <YAxis
              tick={tick}
              ticks={yTicks}
              domain={[0, yTicks[yTicks.length - 1]]}
              tickFormatter={(v) => `${v}s`}
              width={48}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(v, _n, item) => [
                fmtSec(v),
                timed ? `p${p}${item?.payload?.n ? ` (${item.payload.n} req)` : ""}` : "response time",
              ]}
            />
            {timed && overall != null && (
              <ReferenceLine
                y={overall}
                stroke="rgb(var(--brand))"
                strokeOpacity={0.5}
                strokeDasharray="4 4"
              />
            )}
            {!timed && (
              <ReferenceLine x={`p${p}`} stroke="rgb(var(--brand))" strokeOpacity={0.5} strokeDasharray="4 4" />
            )}
            <Line
              type="monotone"
              dataKey="value"
              stroke="rgb(var(--brand))"
              strokeWidth={2.5}
              dot={timed && chartData.length <= 31 ? { r: 3, fill: "rgb(var(--surface))", strokeWidth: 2 } : false}
              activeDot={{ r: 5, fill: "rgb(var(--brand))", stroke: "rgb(var(--surface))", strokeWidth: 2 }}
              animationDuration={500}
            />
          </LineChart>
        </ResponsiveContainer>
      )}

      {samples.length > 0 && (
        <p className="mt-3 flex items-center justify-end gap-4 font-mono text-[11px] text-muted">
          <span className="flex items-center gap-1.5">
            <span className="w-4 h-0.5 rounded-full bg-brand" />
            {timed ? `p${p} per ${hourly ? "hour" : "day"}` : "latency at each percentile"}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-4 border-t-2 border-dashed border-brand/50" />
            {timed ? `overall p${p}` : `selected p${p}`}
          </span>
        </p>
      )}
    </div>
  );
}
