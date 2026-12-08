import React, { useState } from 'react';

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

export const RadarWebChart: React.FC<RadarWebChartProps> = ({
  title,
  subtitle,
  axes,
  series,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 92;
  const levels = [25, 50, 75, 100];
  const n = Math.max(axes.length, 3);

  const getPoint = (idx: number, pct: number, rScale = 1) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
    const r = (radius * (pct / 100)) * rScale;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  return (
    <div className="glass-card rounded-2xl p-5 border border-white/10 flex flex-col justify-between">
      <div className="mb-3">
        <h3 className="text-sm font-bold text-white">{title}</h3>
        {subtitle && <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex flex-col items-center justify-center relative">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[280px] h-auto overflow-visible">
          {/* Web rings */}
          {levels.map((lvl) => {
            const pts = Array.from({ length: n }, (_, i) => {
              const p = getPoint(i, lvl);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            }).join(' ');
            return (
              <polygon
                key={lvl}
                points={pts}
                fill="none"
                stroke="rgba(255,255,255,0.09)"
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
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="1"
                />
                <text
                  x={lbl.x}
                  y={lbl.y + 3}
                  textAnchor={anchor}
                  className="fill-slate-400 text-[9.5px] font-mono"
                >
                  {label.length > 13 ? `${label.slice(0, 12)}…` : label}
                </text>
              </g>
            );
          })}

          {/* Series polygons */}
          {series.map((s) => {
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
                  fill={s.fill}
                  stroke={s.color}
                  strokeWidth="2"
                  strokeLinejoin="round"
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
                      fill={s.color}
                      stroke="#080B14"
                      strokeWidth="1.5"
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
      <div className="flex flex-wrap items-center justify-center gap-4 pt-2 border-t border-white/[0.07] mt-2">
        {series.map((s) => (
          <div key={s.name} className="flex items-center gap-1.5 text-[11px] text-slate-300">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: s.color }}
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
  const total = slices.reduce((acc, s) => acc + Math.max(0, s.value), 0);
  const size = 180;
  const cx = size / 2;
  const cy = size / 2;
  const r = 64;
  const circumference = 2 * Math.PI * r;

  let cumulative = 0;

  return (
    <div className="glass-card rounded-2xl p-5 border border-white/10 flex flex-col justify-between">
      <div className="mb-3">
        <h3 className="text-sm font-bold text-white">{title}</h3>
        {subtitle && <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-5 my-auto">
        <div className="relative shrink-0">
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke="rgba(255,255,255,0.06)"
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
                return (
                  <circle
                    key={s.label}
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={hovered === idx ? 26 : 22}
                    strokeDasharray={`${dash} ${gap}`}
                    strokeDashoffset={offset}
                    transform={`rotate(-90 ${cx} ${cy})`}
                    className="transition-all duration-200 cursor-pointer"
                    onMouseEnter={() => setHovered(idx)}
                    onMouseLeave={() => setHovered(null)}
                  />
                );
              })}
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

        <div className="flex-1 w-full space-y-2">
          {slices.map((s, idx) => {
            const pct = total > 0 ? Math.round((s.value / total) * 100) : 0;
            return (
              <div
                key={s.label}
                onMouseEnter={() => setHovered(idx)}
                onMouseLeave={() => setHovered(null)}
                className={`flex items-center justify-between gap-2 px-2 py-1 rounded-lg transition-colors cursor-pointer text-xs ${
                  hovered === idx ? 'bg-white/[0.06]' : ''
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: s.color }}
                  />
                  <span className="text-slate-300 truncate">{s.label}</span>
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
    <div className="glass-card rounded-2xl p-5 border border-white/10 flex flex-col justify-between">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white">{title}</h3>
          {subtitle && <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-3 text-[11px] text-slate-300 shrink-0">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: primaryColor }} />
            {primaryLabel}
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: secondaryColor }} />
            {secondaryLabel}
          </span>
        </div>
      </div>

      <div className="space-y-2.5 my-auto">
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
              <div className="h-2.5 w-full rounded-full bg-white/[0.05] overflow-hidden flex">
                {pPct > 0 && (
                  <div
                    className="h-full transition-all duration-300"
                    style={{ width: `${pPct}%`, backgroundColor: primaryColor }}
                    title={`${primaryLabel}: ${r.primary}`}
                  />
                )}
                {sPct > 0 && (
                  <div
                    className="h-full transition-all duration-300"
                    style={{ width: `${sPct}%`, backgroundColor: secondaryColor }}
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
