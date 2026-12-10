import React, { useMemo } from 'react';
import { GitFork, Sparkles, AlertTriangle } from 'lucide-react';
import type { CallRecord } from '../../types/customVisualizer';

interface Props {
  calls: CallRecord[];
  currentStep: number;
  activeCallId: number | null;
  onJumpToStep: (step: number) => void;
}

interface PositionedNode {
  call: CallRecord;
  x: number;
  y: number;
  children: PositionedNode[];
}

const NODE_W = 148;
const NODE_H = 58;
const H_GAP = 22;
const V_GAP = 48;

export const RecursionTreePanel: React.FC<Props> = ({
  calls,
  currentStep,
  activeCallId,
  onJumpToStep,
}) => {
  const layout = useMemo(() => {
    // Only show calls that have entered by currentStep, or show full tree faded after currentStep
    if (calls.length === 0) return null;

    // Prefer recursion subtrees (exclude main() wrapper if recursive helper exists, unless main is the only call)
    const hasNonMain = calls.some((c) => c.method !== 'main');
    const filtered = hasNonMain ? calls.filter((c) => c.method !== 'main') : calls;
    if (filtered.length === 0) return null;

    const byId = new Map<number, PositionedNode>();
    for (const c of filtered) {
      byId.set(c.callId, { call: c, x: 0, y: 0, children: [] });
    }

    const roots: PositionedNode[] = [];
    for (const c of filtered) {
      const node = byId.get(c.callId)!;
      if (c.parentCallId !== null && byId.has(c.parentCallId)) {
        byId.get(c.parentCallId)!.children.push(node);
      } else {
        roots.push(node);
      }
    }

    let nextLeafX = 0;
    let maxDepth = 0;

    function assignCoords(node: PositionedNode, depth: number) {
      maxDepth = Math.max(maxDepth, depth);
      node.y = 18 + depth * (NODE_H + V_GAP);
      if (node.children.length === 0) {
        node.x = 20 + nextLeafX * (NODE_W + H_GAP);
        nextLeafX++;
      } else {
        for (const ch of node.children) {
          assignCoords(ch, depth + 1);
        }
        const first = node.children[0].x;
        const last = node.children[node.children.length - 1].x;
        node.x = (first + last) / 2;
      }
    }

    roots.forEach((r) => assignCoords(r, 0));

    const allNodes: PositionedNode[] = [];
    const edges: { from: PositionedNode; to: PositionedNode }[] = [];
    function collect(n: PositionedNode) {
      allNodes.push(n);
      for (const ch of n.children) {
        edges.push({ from: n, to: ch });
        collect(ch);
      }
    }
    roots.forEach(collect);

    const maxX = Math.max(320, ...allNodes.map((n) => n.x + NODE_W + 24));
    const maxY = Math.max(160, 18 + (maxDepth + 1) * (NODE_H + V_GAP));

    return { nodes: allNodes, edges, width: maxX, height: maxY };
  }, [calls]);

  if (!layout) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 text-center text-xs text-slate-400">
        No method calls captured yet. Run code to populate the Recursion / Call Tree.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-indigo-500/25 bg-[#070b16]/90 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
        <div className="flex items-center gap-2">
          <GitFork className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            Recursion &amp; Call Hierarchy Tree ({layout.nodes.length} calls)
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-slate-400">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-cyan-400" /> Active
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400" /> Returned
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-400" /> Memo Hit
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-rose-400" /> Exception
          </span>
          <span className="text-slate-500">· Click any node to jump</span>
        </div>
      </div>

      <div className="overflow-auto smooth-scroll max-h-[380px] rounded-xl bg-[#050811] border border-white/[0.06] p-2">
        <div className="relative" style={{ width: layout.width, height: layout.height }}>
          <svg
            width={layout.width}
            height={layout.height}
            className="absolute inset-0 pointer-events-none"
          >
            <defs>
              <marker
                id="rt-arrow"
                markerWidth="7"
                markerHeight="7"
                refX="6"
                refY="3.5"
                orient="auto"
              >
                <path d="M0,0 L7,3.5 L0,7 Z" fill="#38bdf8" fillOpacity="0.65" />
              </marker>
            </defs>
            {layout.edges.map(({ from, to }) => {
              const x1 = from.x + NODE_W / 2;
              const y1 = from.y + NODE_H;
              const x2 = to.x + NODE_W / 2;
              const y2 = to.y;
              const midY = (y1 + y2) / 2;
              const visited = to.call.enteredStep <= currentStep;
              const isCurrentEdge = to.call.callId === activeCallId;
              return (
                <path
                  key={`${from.call.callId}-${to.call.callId}`}
                  d={`M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2 - 2}`}
                  fill="none"
                  stroke={isCurrentEdge ? '#22d3ee' : visited ? '#6366f1' : '#334155'}
                  strokeOpacity={isCurrentEdge ? 0.95 : visited ? 0.7 : 0.3}
                  strokeWidth={isCurrentEdge ? 2.4 : 1.6}
                  markerEnd="url(#rt-arrow)"
                />
              );
            })}
          </svg>

          {layout.nodes.map(({ call, x, y }) => {
            const hasEntered = call.enteredStep <= currentStep;
            const hasExited = call.exitedStep !== null && call.exitedStep <= currentStep;
            const isActiveNow =
              call.callId === activeCallId ||
              (hasEntered && (call.exitedStep === null || currentStep < call.exitedStep));
            const isCrash = call.status === 'exception' && hasExited;

            let borderClass = 'border-white/10 bg-[#0d1324]/80 opacity-40';
            if (isCrash) {
              borderClass = 'border-rose-500/70 bg-rose-950/50 opacity-100 shadow-lg shadow-rose-500/20';
            } else if (call.callId === activeCallId) {
              borderClass = 'border-cyan-400 bg-cyan-950/60 opacity-100 shadow-lg shadow-cyan-500/30 ring-2 ring-cyan-400/40';
            } else if (isActiveNow) {
              borderClass = 'border-sky-400/60 bg-sky-950/40 opacity-100';
            } else if (hasExited) {
              borderClass = call.memoHit
                ? 'border-amber-400/60 bg-amber-950/30 opacity-100'
                : 'border-emerald-500/45 bg-emerald-950/25 opacity-100';
            } else if (hasEntered) {
              borderClass = 'border-indigo-400/50 bg-indigo-950/30 opacity-100';
            }

            return (
              <button
                key={call.callId}
                type="button"
                onClick={() => onJumpToStep(call.enteredStep)}
                style={{ left: x, top: y, width: NODE_W, height: NODE_H }}
                title={`Jump to step ${call.enteredStep + 1}: ${call.method}(${call.args})`}
                className={`absolute rounded-xl border px-2.5 py-1.5 text-left transition-all cursor-pointer hover:scale-[1.03] flex flex-col justify-between ${borderClass}`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-bold font-mono text-white truncate">
                    {call.method}({call.args})
                  </span>
                  {call.memoHit && hasExited && (
                    <span title="Memoization / repeated call">
                      <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
                    </span>
                  )}
                  {isCrash && <AlertTriangle className="w-3 h-3 text-rose-400 shrink-0" />}
                </div>
                <div className="flex items-center justify-between gap-1 text-[10px] font-mono">
                  <span className="text-slate-400">step {call.enteredStep + 1}</span>
                  {hasExited && call.returnValue !== null ? (
                    <span className={isCrash ? 'text-rose-300 font-bold' : 'text-emerald-300 font-bold truncate'}>
                      -&gt; {call.returnValue}
                    </span>
                  ) : isActiveNow ? (
                    <span className="text-cyan-300 font-semibold">running</span>
                  ) : (
                    <span className="text-slate-500">pending</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
