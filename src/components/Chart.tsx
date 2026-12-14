"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Line and bar charts in plain SVG (no chart library). Owner: Galiah.
 * Colours are token names (e.g. "--instagram"): platform colours only appear in charts and chips
 * (Design System §01). Time runs left to right in both languages, like most Arabic dashboards.
 */
export interface ChartSeries { name: string; values: number[]; color: string }

const H = 220;
const PAD = { top: 12, right: 12, bottom: 28, left: 52 };

function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(600);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, w };
}

export function Chart({ type, labels, series, format, label }: {
  type: "line" | "bar";
  labels: string[];
  series: ChartSeries[];
  format: (v: number) => string;
  /** accessible name */
  label: string;
}) {
  const { ref, w } = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const n = labels.length;
  const max = niceMax(Math.max(...series.flatMap((s) => s.values), 0));
  const iw = w - PAD.left - PAD.right;
  const ih = H - PAD.top - PAD.bottom;
  const slot = iw / Math.max(n, 1);
  const x = (i: number) => (type === "bar" ? PAD.left + slot * i + slot / 2 : PAD.left + (n <= 1 ? iw / 2 : (iw * i) / (n - 1)));
  const y = (v: number) => PAD.top + ih - (v / max) * ih;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * max);
  const every = Math.ceil(n / Math.max(1, Math.floor(iw / 56)));

  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * w;
    const i = type === "bar" ? Math.floor((px - PAD.left) / slot) : Math.round(((px - PAD.left) / iw) * (n - 1));
    setHover(i >= 0 && i < n ? i : null);
  };

  const barW = Math.max(3, Math.min(18, (slot * 0.7) / series.length));

  return (
    <div className="chart" ref={ref} dir="ltr">
      <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} role="img" aria-label={label} onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
        {ticks.map((v) => (
          <g key={v}>
            <line x1={PAD.left} x2={w - PAD.right} y1={y(v)} y2={y(v)} className="chart-grid" />
            <text x={PAD.left - 8} y={y(v) + 4} textAnchor="end" className="chart-axis caption">{format(v)}</text>
          </g>
        ))}
        {labels.map((l, i) => (i % every === 0 || i === n - 1) && (
          <text key={i} x={x(i)} y={H - 8} textAnchor="middle" className="chart-axis caption">{l}</text>
        ))}
        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + ih} className="chart-guide" />}
        {type === "line" && series.map((s) => {
          const pts = s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
          const area = `${x(0)},${y(0)} ${pts} ${x(n - 1)},${y(0)}`;
          return (
            <g key={s.name}>
              <polygon points={area} style={{ fill: `var(${s.color})`, opacity: 0.07 }} />
              <polyline points={pts} fill="none" style={{ stroke: `var(${s.color})` }} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              {s.values.map((v, i) => (n <= 14 || i === hover) && <circle key={i} cx={x(i)} cy={y(v)} r={i === hover ? 4.5 : 3} style={{ fill: `var(${s.color})` }} />)}
            </g>
          );
        })}
        {type === "bar" && series.map((s, si) => s.values.map((v, i) => (
          <rect key={`${s.name}${i}`} x={x(i) - (barW * series.length) / 2 + si * barW} y={y(v)} width={barW - 1} height={Math.max(0, y(0) - y(v))} rx={2} style={{ fill: `var(${s.color})` }} />
        )))}
      </svg>
      {hover !== null && (
        <div className="chart-tip caption" style={{ left: `${(x(hover) / w) * 100}%` }}>
          <strong>{labels[hover]}</strong>
          {series.map((s) => (
            <span key={s.name} className="row"><i className="chart-dot" style={{ background: `var(${s.color})` }} />{s.name}: {format(s.values[hover])}</span>
          ))}
        </div>
      )}
    </div>
  );
}

export function Legend({ series }: { series: Pick<ChartSeries, "name" | "color">[] }) {
  return (
    <div className="legend caption">
      {series.map((s) => <span key={s.name}><i className="chart-dot" style={{ background: `var(${s.color})` }} />{s.name}</span>)}
    </div>
  );
}
