import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { HeapObject, StackFrameSnapshot, TraceStep, TraceSummary } from '../../types/customVisualizer';

interface Props {
  step: TraceStep;
  summary?: TraceSummary;
}

interface ArrowPath {
  id: string;
  d: string;
  color: string;
}

function summarizeHeapObj(obj: HeapObject): string {
  if (obj.shape === 'array1d' || obj.shape === 'list' || obj.shape === 'stack' || obj.shape === 'queue' || obj.shape === 'priority_queue') {
    const vals = (obj.elements || []).slice(0, 6).map((v) =>
      v && typeof v === 'object' && '$ref' in v ? `#${v.$ref}` : String(v)
    );
    const suffix = (obj.elements || []).length > 6 ? ', ...' : '';
    return `[${vals.join(', ')}${suffix}]`;
  }
  if (obj.shape === 'array2d') {
    const rows = obj.rows || [];
    return `${rows.length} x ${rows[0]?.length || 0} matrix`;
  }
  if (obj.shape === 'map') {
    return `${obj.entries?.length || 0} key-value pairs`;
  }
  if (obj.shape === 'set') {
    return `${obj.elements?.length || 0} unique items`;
  }
  if (obj.fields) {
    const entries = Object.entries(obj.fields).slice(0, 4).map(([k, v]) =>
      `${k}:${v && typeof v === 'object' && '$ref' in v ? `#${v.$ref}` : String(v)}`
    );
    return `{ ${entries.join(', ')} }`;
  }
  return obj.type;
}

export const MemoryConnectorsPanel: React.FC<Props> = ({ step, summary }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [arrows, setArrows] = useState<ArrowPath[]>([]);

  const frames: StackFrameSnapshot[] = step.frames || [];
  const heapEntries = Object.entries(step.heap || {});

  const recomputeArrows = useCallback(() => {
    const box = containerRef.current;
    if (!box) return;
    const boxRect = box.getBoundingClientRect();
    const refButtons = box.querySelectorAll<HTMLElement>('[data-ref-heap-id]');
    const nextArrows: ArrowPath[] = [];

    refButtons.forEach((srcEl, idx) => {
      const hid = srcEl.dataset.refHeapId;
      if (!hid) return;
      const dstEl = box.querySelector<HTMLElement>(`[data-heap-box-id="${hid}"]`);
      if (!dstEl) return;
      const sr = srcEl.getBoundingClientRect();
      const dr = dstEl.getBoundingClientRect();

      const x1 = sr.right - boxRect.left;
      const y1 = sr.top + sr.height / 2 - boxRect.top;
      const x2 = dr.left - boxRect.left - 3;
      const y2 = dr.top + Math.min(28, dr.height / 2) - boxRect.top;
      const dx = Math.max(40, Math.abs(x2 - x1) * 0.45);
      const colors = ['#38bdf8', '#a855f7', '#10b981', '#f59e0b', '#ec4899'];

      nextArrows.push({
        id: `${hid}-${idx}`,
        d: `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`,
        color: colors[idx % colors.length],
      });
    });

    setArrows((prev) => {
      if (
        prev.length === nextArrows.length &&
        prev.every((a, i) => a.id === nextArrows[i].id && a.d === nextArrows[i].d)
      ) {
        return prev;
      }
      return nextArrows;
    });
  }, []);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(recomputeArrows);
    return () => window.cancelAnimationFrame(rafId);
  }, [recomputeArrows, step.step, frames.length, heapEntries.length]);

  useEffect(() => {
    const onResize = () => recomputeArrows();
    window.addEventListener('resize', onResize);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => recomputeArrows()) : null;
    if (ro && containerRef.current) ro.observe(containerRef.current);
    return () => {
      window.removeEventListener('resize', onResize);
      ro?.disconnect();
    };
  }, [recomputeArrows]);

  const mem = step.memory;
  const isCrashUnwound = frames.length === 0 && (step.event || '').includes('unwound');
  const isCrashedFrameStep = Boolean(step.error) && frames.length > 0;

  return (
    <section className="glass-panel rounded-2xl p-4 sm:p-5 border border-white/10 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_10px_#fbbf24]" />
          <div>
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white">
              Live Logical Memory Visualization — Call Stack &amp; Heap Objects
            </h2>
            <p className="text-[11px] text-slate-400">
              Modeled JVM Call Stack frames, variable bindings, and Heap storage (64-bit Compressed-OOP byte estimate; exact JVM sizes depend on GC &amp; flags).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
          <span className="px-2.5 py-1 rounded-lg bg-indigo-500/15 border border-indigo-400/35 text-indigo-200">
            Stack Frames: <strong className="text-white">{mem.stackFrames}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-sky-500/15 border border-sky-400/35 text-sky-200">
            Local Vars: <strong className="text-white">{mem.localVars}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-emerald-200">
            Heap Objects: <strong className="text-white">{mem.heapObjects}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-purple-500/15 border border-purple-400/35 text-purple-200">
            Aux Objects: <strong className="text-white">{mem.auxObjects}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/35 text-amber-200">
            Active Refs: <strong className="text-white">{mem.activeRefs}</strong>
          </span>
        </div>
      </div>

      {/* Storage Telemetry Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-[11px] font-mono">
        <div className="rounded-xl bg-white/[0.03] border border-white/10 px-3 py-2 flex items-center justify-between">
          <span className="text-slate-400">Live Est. RAM:</span>
          <span className="text-cyan-300 font-bold">{mem.estimatedBytes} B</span>
        </div>
        <div className="rounded-xl bg-white/[0.03] border border-purple-400/25 px-3 py-2 flex items-center justify-between">
          <span className="text-slate-400">Aux Elements:</span>
          <span className="text-purple-300 font-bold">{mem.auxElements} items</span>
        </div>
        <div className="rounded-xl bg-white/[0.03] border border-white/10 px-3 py-2 flex items-center justify-between">
          <span className="text-slate-400">Peak Stack Depth:</span>
          <span className="text-indigo-300 font-bold">{summary?.peakStackDepth ?? mem.stackFrames}</span>
        </div>
        <div className="rounded-xl bg-white/[0.03] border border-white/10 px-3 py-2 flex items-center justify-between">
          <span className="text-slate-400">Peak Heap Footprint:</span>
          <span className="text-amber-300 font-bold">{summary?.peakHeapBytes ?? mem.estimatedBytes} B</span>
        </div>
      </div>

      {/* Stack <-> Heap Connector Stage */}
      <div
        ref={containerRef}
        className="relative grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch min-h-[160px]"
      >
        <svg className="hidden md:block absolute inset-0 w-full h-full pointer-events-none z-20">
          <defs>
            {arrows.map((a) => (
              <marker
                key={`mk-${a.id}`}
                id={`mem-arrow-${a.id}`}
                markerWidth="8"
                markerHeight="8"
                refX="6.5"
                refY="4"
                orient="auto"
              >
                <path d="M0,0 L8,4 L0,8 Z" fill={a.color} />
              </marker>
            ))}
          </defs>
          {arrows.map((a) => (
            <path
              key={a.id}
              d={a.d}
              fill="none"
              stroke={a.color}
              strokeOpacity="0.88"
              strokeWidth="2.2"
              strokeDasharray="6 4"
              className="animate-dash-flow"
              markerEnd={`url(#mem-arrow-${a.id})`}
            />
          ))}
        </svg>

        {/* Left: Call Stack Frames */}
        <div
          className={`md:col-span-5 rounded-xl p-3.5 bg-[#0a0f1e]/90 border space-y-2.5 relative z-10 ${
            isCrashedFrameStep || isCrashUnwound
              ? 'border-rose-400/40'
              : 'border-indigo-400/25'
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span
              className={`text-[11px] font-bold uppercase tracking-wider ${
                isCrashedFrameStep || isCrashUnwound ? 'text-rose-300' : 'text-indigo-300'
              }`}
            >
              Call Stack Frames ({frames.length})
            </span>
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                isCrashUnwound
                  ? 'bg-rose-500/20 text-rose-200 border-rose-400/45'
                  : frames.length === 0
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/35'
                  : isCrashedFrameStep
                  ? 'bg-rose-500/20 text-rose-200 border-rose-400/45'
                  : 'bg-indigo-500/20 text-indigo-200 border-indigo-400/35'
              }`}
            >
              {isCrashUnwound
                ? 'UNWOUND (0 ACTIVE)'
                : frames.length === 0
                ? 'POPPED (0 ACTIVE)'
                : isCrashedFrameStep
                ? `CRASHED @ L${step.error?.line ?? '?'}`
                : 'ACTIVE'}
            </span>
          </div>

          <div className="space-y-2 pr-1">
            {frames.length === 0 ? (
              <div
                className={`rounded-xl border p-4 text-center text-[11px] font-mono ${
                  isCrashUnwound
                    ? 'border-rose-400/35 bg-rose-950/20 text-rose-200/95'
                    : 'border-amber-400/30 bg-amber-950/15 text-amber-200/90'
                }`}
              >
                {isCrashUnwound
                  ? 'Call Stack unwound on uncaught exception — frames aborted & local references dropped (no active connections to Heap).'
                  : 'Call Stack popped — method finished and all local references were dropped (no active connections to Heap).'}
              </div>
            ) : (
              frames.map((frame, fIdx) => {
                const isThrowingFrame = isCrashedFrameStep && fIdx === 0;
                return (
              <div
                key={`${frame.method}-${fIdx}`}
                className={`rounded-xl p-2.5 border text-xs font-mono ${
                  isThrowingFrame
                    ? 'bg-rose-950/35 border-rose-400/55'
                    : fIdx === 0
                    ? 'bg-indigo-950/40 border-indigo-400/45'
                    : 'bg-white/[0.02] border-white/10 opacity-85'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] mb-2">
                  <span className="font-bold text-white truncate">
                    {frame.className}.{frame.method}()
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {isThrowingFrame && step.error && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-500/25 border border-rose-400/50 text-rose-100 font-bold">
                        THREW {step.error.type.split('.').pop()}
                      </span>
                    )}
                    <span className={isThrowingFrame ? 'text-rose-300' : 'text-slate-400'}>
                      line {frame.line}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {frame.vars.length === 0 ? (
                    <span className="text-[10px] text-slate-500">No local variables</span>
                  ) : (
                    frame.vars.map((v) => (
                      <div
                        key={v.name}
                        data-ref-heap-id={v.kind === 'ref' ? v.heapId : undefined}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] flex items-center justify-between gap-2 ${
                          v.kind === 'ref'
                            ? 'bg-cyan-950/35 border-cyan-400/45 text-cyan-200'
                            : 'bg-white/[0.03] border-white/10 text-slate-200'
                        }`}
                      >
                        <span className="text-slate-400 truncate">
                          {v.name} <span className="text-slate-500 text-[10px]">({v.type})</span>
                        </span>
                        <span className="font-bold truncate">{v.value}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
                );
              })
            )}
          </div>
        </div>

        <div className="hidden md:flex md:col-span-2 items-start justify-center pt-2">
          <div
            className={`text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-lg border text-center ${
              frames.length === 0 && heapEntries.length > 0
                ? 'bg-amber-950/40 border-amber-400/40 text-amber-200'
                : 'bg-slate-900/90 border-white/10 text-slate-400'
            }`}
          >
            {frames.length === 0 && heapEntries.length > 0 ? 'No Refs -> GC Eligible' : 'Refs -> Heap'}
          </div>
        </div>

        {/* Right: Heap Memory */}
        <div className="md:col-span-5 rounded-xl p-3.5 bg-[#0a0f1e]/90 border border-emerald-400/25 space-y-2.5 relative z-10">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              Heap Memory ({heapEntries.length})
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              {frames.length === 0 && heapEntries.length > 0
                ? '0 Active Refs · GC Eligible'
                : '#ID = JVM Object Handle'}
            </span>
          </div>

          <div className="space-y-2 pr-1">
            {heapEntries.length === 0 ? (
              <div className="text-[11px] font-mono text-slate-400 py-4 text-center">
                No active heap objects at this step
              </div>
            ) : (
              heapEntries.map(([id, obj]) => {
                const isGcEligible = frames.length === 0;
                return (
                <div
                  key={id}
                  data-heap-box-id={id}
                  className={`rounded-xl p-2.5 border text-xs font-mono transition-opacity ${
                    isGcEligible
                      ? 'border-dashed border-amber-400/45 bg-amber-950/15 opacity-85'
                      : obj.isAux
                      ? 'bg-purple-950/25 border-purple-400/35'
                      : 'bg-emerald-950/20 border-emerald-400/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-bold text-white truncate">
                      #{id} · {obj.type}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isGcEligible && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-amber-500/20 text-amber-200 border border-amber-400/45">
                          GC ELIGIBLE
                        </span>
                      )}
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                          obj.isAux
                            ? 'bg-purple-500/20 text-purple-200 border border-purple-400/30'
                            : 'bg-sky-500/20 text-sky-200 border border-sky-400/30'
                        }`}
                      >
                        {obj.isAux ? 'AUX' : 'INPUT'}
                      </span>
                      <span className="text-[10px] text-slate-400">{obj.bytes}B</span>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-300 truncate">{summarizeHeapObj(obj)}</div>
                </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
