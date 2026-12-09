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
  const n = Math.max(axes.length, 3);
  const size = n > 12 ? 420 : 350;
  const cx = size / 2;
  const cy = size / 2;
  const radius = n > 12 ? 124 : 114;
  const levels = [25, 50, 75, 100];

  const getPoint = (idx: number, pct: number, rScale = 1) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
    const r = radius * (pct / 100) * rScale;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  return (
    <div className="relative overflow-hidden rounded-2xl p-6 border border-white/15 bg-gradient-to-br from-white/[0.06] via-[#0b1020]/70 to-indigo-950/25 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_20px_50px_-15px_rgba(0,0,0,0.65)] flex flex-col justify-between">
      <div className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-cyan-500/12 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-20 w-48 h-48 rounded-full bg-indigo-500/12 blur-3xl" />

      <div className="mb-3 relative z-10">
        <h3 className="text-sm font-bold text-white">{title}</h3>
        {subtitle && <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex flex-col items-center justify-center relative z-10 my-auto">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[390px] h-auto overflow-visible">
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
            const lblRadius = n > 12 ? (i % 2 === 0 ? 116 : 131) : 119;
            const lbl = getPoint(i, lblRadius);
            const anchor =
              Math.abs(lbl.x - cx) < 12 ? 'middle' : lbl.x > cx ? 'start' : 'end';
            const shortLabel =
              n > 12
                ? label
                    .replace('Dynamic Programming', 'DP')
                    .replace('Binary Search Trees', 'BST')
                    .replace('Binary Search', 'Bin Search')
                    .replace('Heaps / Priority Queues', 'Heaps')
                    .replace('Online Assessments (OA)', 'OA Bank')
                    .replace('SQL / Databases', 'SQL / DB')
                    .replace('Sliding Window', 'Slid Win')
                    .replace('Bit Manipulation', 'Bits')
                : label;
            return (
              <g
                key={label}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <line
                  x1={cx}
                  y1={cy}
                  x2={outer.x}
                  y2={outer.y}
                  stroke={hoveredIdx === i ? 'rgba(34,211,238,0.45)' : 'rgba(148,163,184,0.16)'}
                  strokeWidth={hoveredIdx === i ? '1.5' : '1'}
                />
                <text
                  x={lbl.x}
                  y={lbl.y + 3}
                  textAnchor={anchor}
                  className={`font-mono transition-colors ${
                    n > 12 ? 'text-[8.5px]' : 'text-[10px]'
                  } ${hoveredIdx === i ? 'fill-cyan-300 font-bold' : 'fill-slate-300/85'}`}
                >
                  {shortLabel.length > 13 ? `${shortLabel.slice(0, 12)}…` : shortLabel}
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
        <div className="h-6 w-full flex items-center justify-center text-[11px] font-mono text-slate-300 text-center overflow-hidden">
          {hoveredIdx !== null ? (
            <span className="truncate px-2">
              <strong className="text-white">{axes[hoveredIdx]}</strong>:{' '}
              {series
                .map(
                  (s) =>
                    `${s.name} ${s.rawLabels?.[hoveredIdx] ?? `${Math.round(s.values[hoveredIdx] ?? 0)}%`}`
                )
                .join(' · ')}
            </span>
          ) : (
            <span className="text-slate-500 truncate px-2">Hover any web vertex for details</span>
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
  totalHint?: number;
}

export interface DonutPieChartProps {
  title: string;
  subtitle?: string;
  slices: PieSlice[];
  centerValue: string;
  centerLabel: string;
  large?: boolean;
}

function polarToCartesian(cx: number, cy: number, r: number, angleRad: number) {
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad),
  };
}

function buildPieSectorPath(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number,
): string {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
}

export const DonutPieChart: React.FC<DonutPieChartProps> = ({
  title,
  subtitle,
  slices,
  centerValue,
  centerLabel,
  large = false,
}) => {
  const [hovered, setHovered] = useState<number | null>(null);
  const uid = useId().replace(/:/g, '');
  const totalSolved = slices.reduce((acc, s) => acc + Math.max(0, s.value), 0);
  const isPreviewMode = totalSolved === 0;
  const manySlices = slices.length > 6;

  // Use generous canvas padding so hovered wedges can pop outward cleanly without clipping
  const size = large || manySlices ? 290 : 256;
  const cx = size / 2;
  const cy = size / 2;
  const r = large || manySlices ? 112 : 98;

  // Compute angles: if >0 solved, use solved share; if 0 solved, render subtle translucent equal wedges
  const displayWeights = slices.map((s) => (isPreviewMode ? 1 : Math.max(0, s.value)));
  const weightSum = displayWeights.reduce((a, b) => a + b, 0);

  const sectors = slices.reduce<
    {
      slice: PieSlice;
      idx: number;
      startAngle: number;
      endAngle: number;
      midAngle: number;
      angleSpan: number;
    }[]
  >((acc, s, idx) => {
    const startAngle = acc.length === 0 ? -Math.PI / 2 : acc[acc.length - 1].endAngle;
    const weight = displayWeights[idx];
    const angleSpan = weightSum > 0 ? (weight / weightSum) * Math.PI * 2 : 0;
    const endAngle = startAngle + angleSpan;
    acc.push({
      slice: s,
      idx,
      startAngle,
      endAngle,
      midAngle: startAngle + angleSpan / 2,
      angleSpan,
    });
    return acc;
  }, []);

  const hoveredSector = hovered !== null ? sectors[hovered] : null;
  const activeSectors = sectors.filter((sec) => sec.angleSpan > 0.0001);

  return (
    <div className="relative overflow-hidden rounded-2xl p-6 border border-white/15 bg-gradient-to-br from-white/[0.06] via-[#0b1020]/70 to-purple-950/25 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_20px_50px_-15px_rgba(0,0,0,0.65)] flex flex-col justify-between">
      <div className="pointer-events-none absolute -bottom-20 -left-20 w-56 h-56 rounded-full bg-indigo-500/12 blur-3xl" />
      <div className="pointer-events-none absolute -top-20 -right-16 w-48 h-48 rounded-full bg-cyan-500/10 blur-3xl" />

      <div className="mb-4 relative z-10 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-white truncate">{title}</h3>
          {subtitle && <p className="text-[11px] text-slate-400 mt-0.5 truncate">{subtitle}</p>}
        </div>
        <span className="shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/15 text-[11px] font-mono text-cyan-300 backdrop-blur-md">
          {centerValue} {centerLabel}
        </span>
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row items-center gap-6 my-auto">
        <div className="relative shrink-0 flex flex-col items-center w-full lg:w-auto">
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="overflow-visible select-none"
          >
            <defs>
              {slices.map((s, idx) => {
                const baseAlpha = isPreviewMode ? 0.24 : 0.44;
                const rimAlpha = isPreviewMode ? 0.46 : 0.78;
                return (
                  <React.Fragment key={`${s.label}-${idx}`}>
                    <radialGradient
                      id={`pie-glass-${uid}-${idx}`}
                      cx="38%"
                      cy="34%"
                      r="72%"
                    >
                      <stop offset="0%" stopColor={toTranslucent(s.color, rimAlpha)} />
                      <stop offset="65%" stopColor={toTranslucent(s.color, baseAlpha)} />
                      <stop offset="100%" stopColor={toTranslucent(s.color, baseAlpha * 0.75)} />
                    </radialGradient>
                    <radialGradient
                      id={`pie-glass-hov-${uid}-${idx}`}
                      cx="38%"
                      cy="34%"
                      r="72%"
                    >
                      <stop offset="0%" stopColor={toTranslucent(s.color, 0.94)} />
                      <stop offset="65%" stopColor={toTranslucent(s.color, isPreviewMode ? 0.54 : 0.68)} />
                      <stop offset="100%" stopColor={toTranslucent(s.color, 0.8)} />
                    </radialGradient>
                  </React.Fragment>
                );
              })}
              <linearGradient id={`glass-sheen-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
                <stop offset="45%" stopColor="rgba(255,255,255,0.04)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>
            </defs>

            {/* Translucent backdrop disc */}
            <circle
              cx={cx}
              cy={cy}
              r={r + 4}
              fill="rgba(255,255,255,0.025)"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
              className="pointer-events-none"
            />

            {/* Layer 1: Animated Visual Pie Wedges (pointer-events-none so animation never shifts hit-target) */}
            <g className="pointer-events-none">
              {activeSectors.length === 1 ? (
                <circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={
                    hovered === activeSectors[0].idx
                      ? `url(#pie-glass-hov-${uid}-${activeSectors[0].idx})`
                      : `url(#pie-glass-${uid}-${activeSectors[0].idx})`
                  }
                  stroke={
                    hovered === activeSectors[0].idx
                      ? 'rgba(255,255,255,0.75)'
                      : 'rgba(255,255,255,0.34)'
                  }
                  strokeWidth="1.5"
                  style={{
                    transform: hovered === activeSectors[0].idx ? 'scale(1.04)' : 'scale(1)',
                    transformOrigin: `${cx}px ${cy}px`,
                    transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />
              ) : (
                activeSectors.map((sec) => {
                  const isHov = hovered === sec.idx;
                  const popDist = isHov ? 12 : 0;
                  const dx = Math.cos(sec.midAngle) * popDist;
                  const dy = Math.sin(sec.midAngle) * popDist;
                  const d = buildPieSectorPath(cx, cy, r, sec.startAngle, sec.endAngle);
                  return (
                    <g
                      key={sec.slice.label}
                      style={{
                        transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) ${
                          isHov ? 'scale(1.03)' : 'scale(1)'
                        }`,
                        transformOrigin: `${cx}px ${cy}px`,
                        transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    >
                      <path
                        d={d}
                        fill={
                          isHov
                            ? `url(#pie-glass-hov-${uid}-${sec.idx})`
                            : `url(#pie-glass-${uid}-${sec.idx})`
                        }
                        stroke={isHov ? 'rgba(255,255,255,0.78)' : 'rgba(255,255,255,0.24)'}
                        strokeWidth={isHov ? 1.8 : 1}
                      />
                    </g>
                  );
                })
              )}

              {/* Liquid-glass top specular sheen overlay */}
              <circle
                cx={cx}
                cy={cy}
                r={r - 2}
                fill={`url(#glass-sheen-${uid})`}
              />
            </g>

            {/* Layer 2: Stationary Invisible Hit-Target Sectors (prevents cursor-edge hover flicker) */}
            <g onMouseLeave={() => setHovered(null)}>
              {activeSectors.length === 1 ? (
                <circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHovered(activeSectors[0].idx)}
                />
              ) : (
                activeSectors.map((sec) => (
                  <path
                    key={`hit-${sec.slice.label}`}
                    d={buildPieSectorPath(cx, cy, r, sec.startAngle, sec.endAngle)}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHovered(sec.idx)}
                  />
                ))
              )}
            </g>
          </svg>

          <div className="mt-2 h-6 w-full max-w-[320px] flex items-center justify-center text-[11px] font-mono text-center overflow-hidden">
            {hoveredSector ? (
              <span className="text-white font-semibold truncate px-2">
                {hoveredSector.slice.label}:{' '}
                <span className="text-cyan-300">
                  {hoveredSector.slice.value.toLocaleString()}
                </span>
                {hoveredSector.slice.totalHint !== undefined && (
                  <span className="text-slate-400">
                    {' '}
                    / {hoveredSector.slice.totalHint.toLocaleString()}
                  </span>
                )}{' '}
                <span className="text-slate-400">
                  (
                  {totalSolved > 0
                    ? `${Math.round((hoveredSector.slice.value / totalSolved) * 100)}% of solved`
                    : '0% solved'}
                  )
                </span>
              </span>
            ) : (
              <span className="text-slate-400 truncate px-2">
                {isPreviewMode
                  ? 'Hover any glass slice to pop it out'
                  : 'Hover any pie slice to pop it out'}
              </span>
            )}
          </div>
        </div>

        <div
          onMouseLeave={() => setHovered(null)}
          className={`flex-1 w-full gap-1.5 ${
            manySlices
              ? 'grid grid-cols-1 sm:grid-cols-2 max-h-[320px] overflow-y-auto pr-1'
              : 'flex flex-col space-y-1'
          }`}
        >
          {slices.map((s, idx) => {
            const pct = totalSolved > 0 ? Math.round((s.value / totalSolved) * 100) : 0;
            const isHov = hovered === idx;
            return (
              <div
                key={s.label}
                onMouseEnter={() => setHovered(idx)}
                className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border backdrop-blur-md transition-colors duration-150 cursor-pointer text-xs ${
                  isHov
                    ? 'bg-white/[0.11] border-white/25'
                    : 'bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.06]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/40"
                    style={{
                      backgroundColor: toTranslucent(s.color, isHov ? 0.9 : 0.65),
                      boxShadow: `0 0 10px ${toTranslucent(s.color, 0.55)}`,
                    }}
                  />
                  <span className="text-slate-200 truncate">{s.label}</span>
                </div>
                <div className="font-mono text-[11px] text-slate-400 shrink-0">
                  <span className="text-white font-semibold">{s.value.toLocaleString()}</span>
                  {s.totalHint !== undefined ? (
                    <span className="text-slate-500">/{s.totalHint.toLocaleString()}</span>
                  ) : null}{' '}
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
