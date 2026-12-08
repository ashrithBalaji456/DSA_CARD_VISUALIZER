import React, { useId, useState } from 'react';

export interface RadarSeries {
  name: string;
  color: string;
  fill: string;
  values: number[]; // normalized 0..100
  rawLabels?: string[];
}

export interface RadarWebChartProps {
  title: string;
  subtitle?: string;
  axes: string[];
  series: RadarSeries[];
}

function toTranslucent(color: string, alpha: number): string {
  const hex = color.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return color;
}

export const RadarWebChart: React.FC<RadarWebChartProps> = ({
  title,
  subtitle,
  axes,
  series,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const uid = useId().replace(/:/g, '');
  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 92;
  const levels = [25, 50, 75, 100];
  const n = Math.max(axes.length, 3);

  const getPoint = (idx: number, pct: number, rScale = 1) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
    const r = radius * (pct / 100) * rScale;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  return (
    <div className="relative overflow-hidden rounded-2xl p-5 border border-white/12 bg-gradient-to-br from-white/[0.045] via-[#0b1020]/75 to-indigo-950/20 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_40px_-15px_rgba(0,0,0,0.6)] flex flex-col justify-between">
      <div className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full bg-cyan-500/10 blur-3xl" />

      <div className="mb-3 relative z-10">
        <h3 className="text-sm font-bold text-white">{title}</h3>
        {subtitle && <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex flex-col items-center justify-center relative z-10">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[280px] h-auto overflow-visible">
          <defs>
            <filter id={`glow-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            {series.map((s, sIdx) => (
              <radialGradient key={s.name} id={`rad-${uid}-${sIdx}`} cx="50%" cy="50%" r="55%">
                <stop offset="0%" stopColor={toTranslucent(s.color, 0.36)} />
                <stop offset="100%" stopColor={toTranslucent(s.color, 0.08)} />
              </radialGradient>
            ))}
          </defs>

          {/* Liquid glass concentric web rings */}
          {levels.map((lvl, lIdx) => {
            const pts = Array.from({ length: n }, (_, i) => {
              const p = getPoint(i, lvl);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            }).join(' ');
            return (
              <polygon
                key={lvl}
                points={pts}
                fill={lIdx === levels.length - 1 ? 'rgba(255,255,255,0.02)' : 'none'}
                stroke="rgba(148,163,184,0.14)"
                strokeWidth="1"
              />
            );
          })}

          {/* Radial spokes & axis labels */}
          {axes.map((label, i) => {
            const outer = getPoint(i, 100);
            const lbl = getPoint(i, 123);
            const anchor =
              Math.abs(lbl.x - cx) < 10 ? 'middle' : lbl.x > cx ? 'start' : 'end';
            return (
              <g key={label}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={outer.x}
                  y2={outer.y}
                  stroke="rgba(148,163,184,0.14)"
                  strokeWidth="1"
                />
                <text
                  x={lbl.x}
                  y={lbl.y + 3}
                  textAnchor={anchor}
                  className="fill-slate-300/80 text-[9.5px] font-mono"
                >
                  {label.length > 13 ? `${label.slice(0, 12)}…` : label}
                </text>
              </g>
            );
          })}

          {/* Translucent glowing polygons */}
          {series.map((s, sIdx) => {
            const pts = axes
              .map((_, i) => {
                const val = Math.min(100, Math.max(0, s.values[i] ?? 0));
                const p = getPoint(i, val);
                return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
              })
              .join(' ');
            return (
              <g key={s.name}>
                <polygon
                  points={pts}
                  fill={`url(#rad-${uid}-${sIdx})`}
                  stroke={toTranslucent(s.color, 0.85)}
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                  filter={`url(#glow-${uid})`}
                />
                {axes.map((_, i) => {
                  const val = Math.min(100, Math.max(0, s.values[i] ?? 0));
                  const p = getPoint(i, val);
                  return (
                    <circle
                      key={i}
                      cx={p.x}
                      cy={p.y}
                      r={hoveredIdx === i ? 4.5 : 3}
                      fill={toTranslucent(s.color, 0.9)}
                      stroke="rgba(255,255,255,0.65)"
                      strokeWidth="1"
                      className="cursor-pointer transition-all"
                      onMouseEnter={() => setHoveredIdx(i)}
                      onMouseLeave={() => setHoveredIdx(null)}
                    />
                  );
                })}
              </g>
            );
          })}
        </svg>

        {/* Hover readout */}
        <div className="h-5 text-[11px] font-mono text-slate-300 text-center">
          {hoveredIdx !== null ? (
            <span>
              <strong className="text-white">{axes[hoveredIdx]}</strong>:{' '}
              {series
                .map(
                  (s) =>
                    `${s.name} ${s.rawLabels?.[hoveredIdx] ?? `${Math.round(s.values[hoveredIdx] ?? 0)}%`}`
                )
                .join(' · ')}
            </span>
          ) : (
            <span className="text-slate-500">Hover any web vertex for details</span>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-4 pt-2 border-t border-white/[0.08] mt-2">
        {series.map((s) => (
          <div key={s.name} className="flex items-center gap-1.5 text-[11px] text-slate-300">
            <span
              className="w-2.5 h-2.5 rounded-full border border-white/30"
              style={{
                backgroundColor: toTranslucent(s.color, 0.65),
                boxShadow: `0 0 8px ${toTranslucent(s.color, 0.55)}`,
              }}
            />
            <span>{s.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export interface PieSlice {
  label: string;
  value: number;
  color: string;
}

export interface DonutPieChartProps {
  title: string;
  subtitle?: string;
  slices: PieSlice[];
  centerValue: string;
  centerLabel: string;
}

export const DonutPieChart: React.FC<DonutPieChartProps> = ({
  title,
  subtitle,
  slices,
  centerValue,
  centerLabel,
}) => {
  const [hovered, setHovered] = useState<number | null>(null);
  const uid = useId().replace(/:/g, '');
  const total = slices.reduce((acc, s) => acc + Math.max(0, s.value), 0);
  const size = 180;
  const cx = size / 2;
  const cy = size / 2;
  const r = 64;
  const circumference = 2 * Math.PI * r;

  let cumulative = 0;

  return (
    <div className="relative overflow-hidden rounded-2xl p-5 border border-white/12 bg-gradient-to-br from-white/[0.045] via-[#0b1020]/75 to-purple-950/20 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_40px_-15px_rgba(0,0,0,0.6)] flex flex-col justify-between">
      <div className="pointer-events-none absolute -bottom-16 -left-16 w-44 h-44 rounded-full bg-indigo-500/10 blur-3xl" />

      <div className="mb-3 relative z-10">
        <h3 className="text-sm font-bold text-white">{title}</h3>
        {subtitle && <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>}
      </div>

      <div className="relative z-10 flex flex-col sm:flex-row items-center gap-5 my-auto">
        <div className="relative shrink-0">
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            <defs>
              <filter id={`pie-glow-${uid}`} x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Frosted glass base ring */}
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill="rgba(255,255,255,0.015)"
              stroke="rgba(255,255,255,0.07)"
              strokeWidth="22"
            />
            {total > 0 &&
              slices.map((s, idx) => {
                const frac = Math.max(0, s.value) / total;
                const dash = frac * circumference;
                const gap = circumference - dash;
                const offset = -cumulative * circumference;
                cumulative += frac;
                if (s.value <= 0) return null;
                const isHov = hovered === idx;
                return (
                  <circle
                    key={s.label}
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill="none"
                    stroke={toTranslucent(s.color, isHov ? 0.88 : 0.62)}
                    strokeWidth={isHov ? 25 : 21}
                    strokeDasharray={`${dash} ${gap}`}
                    strokeDashoffset={offset}
                    transform={`rotate(-90 ${cx} ${cy})`}
                    filter={isHov ? `url(#pie-glow-${uid})` : undefined}
                    className="transition-all duration-200 cursor-pointer"
                    onMouseEnter={() => setHovered(idx)}
                    onMouseLeave={() => setHovered(null)}
                  />
                );
              })}
            {/* Inner specular glass ring */}
            <circle
              cx={cx}
              cy={cy}
              r={r - 11}
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-xl font-extrabold font-mono text-white">
              {hovered !== null ? slices[hovered].value.toLocaleString() : centerValue}
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 max-w-[85px] text-center truncate">
              {hovered !== null ? slices[hovered].label : centerLabel}
            </span>
          </div>
        </div>

        <div className="flex-1 w-full space-y-1.5">
          {slices.map((s, idx) => {
            const pct = total > 0 ? Math.round((s.value / total) * 100) : 0;
            return (
              <div
                key={s.label}
                onMouseEnter={() => setHovered(idx)}
                onMouseLeave={() => setHovered(null)}
                className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer text-xs ${
                  hovered === idx
                    ? 'bg-white/[0.08] border-white/15'
                    : 'bg-white/[0.02] border-transparent'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/30"
                    style={{
                      backgroundColor: toTranslucent(s.color, 0.7),
                      boxShadow: `0 0 8px ${toTranslucent(s.color, 0.5)}`,
                    }}
                  />
                  <span className="text-slate-200 truncate">{s.label}</span>
                </div>
                <div className="font-mono text-[11px] text-slate-400 shrink-0">
                  <span className="text-white font-semibold">{s.value.toLocaleString()}</span>{' '}
                  <span>({pct}%)</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export interface StackedBarRow {
  label: string;
  primary: number;
  secondary: number;
}

export interface StackedBarChartProps {
  title: string;
  subtitle?: string;
  primaryLabel: string;
  secondaryLabel: string;
  primaryColor: string;
  secondaryColor: string;
  rows: StackedBarRow[];
}

export const StackedBarChart: React.FC<StackedBarChartProps> = ({
  title,
  subtitle,
  primaryLabel,
  secondaryLabel,
  primaryColor,
  secondaryColor,
  rows,
}) => {
  const maxTotal = Math.max(1, ...rows.map((r) => r.primary + r.secondary));

  return (
    <div className="relative overflow-hidden rounded-2xl p-5 border border-white/12 bg-gradient-to-br from-white/[0.045] via-[#0b1020]/75 to-emerald-950/15 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_40px_-15px_rgba(0,0,0,0.6)] flex flex-col justify-between">
      <div className="pointer-events-none absolute -top-16 -left-16 w-44 h-44 rounded-full bg-emerald-500/10 blur-3xl" />

      <div className="relative z-10 mb-4 flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white">{title}</h3>
          {subtitle && <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-3 text-[11px] text-slate-300 shrink-0">
          <span className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-sm border border-white/30"
              style={{
                backgroundColor: toTranslucent(primaryColor, 0.72),
                boxShadow: `0 0 8px ${toTranslucent(primaryColor, 0.5)}`,
              }}
            />
            {primaryLabel}
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-sm border border-white/20"
              style={{
                backgroundColor: secondaryColor.startsWith('#')
                  ? toTranslucent(secondaryColor, 0.55)
                  : secondaryColor,
              }}
            />
            {secondaryLabel}
          </span>
        </div>
      </div>

      <div className="relative z-10 space-y-2.5 my-auto">
        {rows.map((r) => {
          const total = r.primary + r.secondary;
          const pPct = (r.primary / maxTotal) * 100;
          const sPct = (r.secondary / maxTotal) * 100;
          return (
            <div key={r.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-200 font-medium truncate max-w-[60%]">{r.label}</span>
                <span className="font-mono text-[11px] text-slate-400">
                  <span className="text-white">{r.primary.toLocaleString()}</span> /{' '}
                  {total.toLocaleString()}
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-white/[0.04] border border-white/[0.07] overflow-hidden flex p-[1px]">
                {pPct > 0 && (
                  <div
                    className="h-full rounded-l-full transition-all duration-300"
                    style={{
                      width: `${pPct}%`,
                      background: `linear-gradient(180deg, ${toTranslucent(primaryColor, 0.85)} 0%, ${toTranslucent(primaryColor, 0.48)} 100%)`,
                      boxShadow: `0 0 10px ${toTranslucent(primaryColor, 0.45)}`,
                    }}
                    title={`${primaryLabel}: ${r.primary}`}
                  />
                )}
                {sPct > 0 && (
                  <div
                    className="h-full rounded-r-full transition-all duration-300"
                    style={{
                      width: `${sPct}%`,
                      background: secondaryColor.startsWith('#')
                        ? `linear-gradient(180deg, ${toTranslucent(secondaryColor, 0.7)} 0%, ${toTranslucent(secondaryColor, 0.38)} 100%)`
                        : secondaryColor,
                    }}
                    title={`${secondaryLabel}: ${r.secondary}`}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
