import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRightLeft,
  BarChart3,
  Columns,
  Grid3X3,
  ListTree,
} from 'lucide-react';
import type {
  ArrayDisplayMode,
  HeapObject,
  HeapRef,
  HeapValue,
  StructureLens,
  TraceStep,
  VariableSnapshot,
} from '../../types/customVisualizer';

interface Props {
  step: TraceStep;
  prevStep?: TraceStep | null;
  sourceCode?: string;
  globalArrayDisplay: ArrayDisplayMode;
  lensOverrides: Record<string, StructureLens>;
  displayOverrides: Record<string, ArrayDisplayMode>;
  onChangeLens: (id: string, lens: StructureLens) => void;
  onChangeDisplay: (id: string, mode: ArrayDisplayMode) => void;
}

function isHeapRef(v: HeapValue): v is HeapRef {
  return Boolean(v && typeof v === 'object' && '$ref' in v);
}

// Smoothly sample a quadratic Bezier curve with smoothstep easing (no midpoint pause/lag!)
function sampleQuadBezier(
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  steps = 21
): { xs: number[]; ys: number[] } {
  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const t = u * u * (3 - 2 * u);
    const omt = 1 - t;
    xs.push(Math.round((omt * omt * x0 + 2 * omt * t * cx + t * t * x1) * 10) / 10);
    ys.push(Math.round((omt * omt * y0 + 2 * omt * t * cy + t * t * y1) * 10) / 10);
  }
  return { xs, ys };
}

function formatVal(v: HeapValue): string {
  if (v === null || v === undefined) return 'null';
  if (isHeapRef(v)) return `#${v.$ref}`;
  return String(v);
}

function numericVal(v: HeapValue): number | null {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v === 'string') {
    const clean = v.replace(/^'|'$/g, '');
    if (clean === '') return null;
    const n = Number(clean);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

const POINTER_COLORS = [
  'bg-cyan-500/25 border-cyan-400 text-cyan-200',
  'bg-amber-500/25 border-amber-400 text-amber-200',
  'bg-emerald-500/25 border-emerald-400 text-emerald-200',
  'bg-fuchsia-500/25 border-fuchsia-400 text-fuchsia-200',
  'bg-indigo-500/25 border-indigo-400 text-indigo-200',
];

// Unique translucent liquid-glass neon colors for bars, boxes, and structure nodes
const LIQUID_GLASS_PALETTE: { rgb: string; text: string }[] = [
  { rgb: '6, 182, 212', text: '#a5f3fc' },     // Cyan
  { rgb: '99, 102, 241', text: '#c7d2fe' },    // Indigo
  { rgb: '16, 185, 129', text: '#a7f3d0' },    // Emerald
  { rgb: '245, 158, 11', text: '#fde68a' },    // Amber
  { rgb: '236, 72, 153', text: '#fbcfe8' },    // Pink
  { rgb: '168, 85, 247', text: '#e9d5ff' },    // Violet
  { rgb: '56, 189, 248', text: '#bae6fd' },    // Sky
  { rgb: '20, 184, 166', text: '#99f6e4' },    // Teal
  { rgb: '244, 63, 94', text: '#fecdd3' },     // Rose
  { rgb: '132, 204, 22', text: '#d9f99d' },    // Lime
];

function liquidGlassStyle(
  index: number,
  state: 'normal' | 'swapped' | 'changed' | 'active' = 'normal'
): React.CSSProperties {
  const c =
    state === 'swapped'
      ? { rgb: '251, 191, 36', text: '#fef3c7' }
      : state === 'changed'
      ? { rgb: '52, 211, 153', text: '#d1fae5' }
      : LIQUID_GLASS_PALETTE[Math.abs(index) % LIQUID_GLASS_PALETTE.length];

  const glowAlpha = state === 'swapped' || state === 'changed' ? 0.52 : state === 'active' ? 0.42 : 0.25;
  const fillTop = state === 'swapped' || state === 'changed' ? 0.46 : 0.34;
  const fillBot = state === 'swapped' || state === 'changed' ? 0.22 : 0.14;
  const borderAlpha = state === 'swapped' || state === 'changed' ? 0.85 : 0.62;

  return {
    background: `linear-gradient(180deg, rgba(${c.rgb}, ${fillTop}) 0%, rgba(${c.rgb}, ${fillBot}) 100%)`,
    borderColor: `rgba(${c.rgb}, ${borderAlpha})`,
    color: c.text,
    boxShadow: `inset 0 1px 0 rgba(255, 255, 255, 0.38), inset 0 -1px 0 rgba(${c.rgb}, 0.22), 0 0 ${
      state === 'swapped' || state === 'changed' ? 22 : 12
    }px rgba(${c.rgb}, ${glowAlpha})`,
  };
}

const POINTER_NAME_REGEX =
  /^(i|j|k|l|r|p|q|idx|index|pos|ptr|low|high|mid|left|right|start|end|slow|fast|top|head|tail|pivot|minIdx|maxIdx|cur|curr|prev|next|front|rear|row|col)$/i;

function getTopVars(step: TraceStep): VariableSnapshot[] {
  return step.frames?.[0]?.vars || [];
}

function getVarNamesForHeapId(step: TraceStep, heapId: string): string[] {
  const names: string[] = [];
  for (const frame of step.frames || []) {
    for (const v of frame.vars) {
      if (v.kind === 'ref' && v.heapId === heapId) {
        names.push(v.name);
      }
    }
  }
  return names;
}

function getIndexPointers(
  step: TraceStep,
  varNames: string[],
  len: number
): {
  byIndex: Map<number, { name: string; colorClass: string }[]>;
  flatList: { name: string; index: number; stackSlot: number; colorClass: string }[];
  maxSlot: number;
} {
  const byIndex = new Map<number, { name: string; colorClass: string }[]>();
  const flatList: { name: string; index: number; stackSlot: number; colorClass: string }[] = [];
  const topVars = getTopVars(step);
  const hints = step.lineHints || {};
  const hintedVars = new Set<string>();
  for (const vn of varNames) {
    for (const hv of hints[vn] || []) hintedVars.add(hv);
  }

  let colorIdx = 0;
  let maxSlot = 0;
  for (const v of topVars) {
    if (v.kind !== 'primitive') continue;
    if (!['int', 'long', 'short', 'byte'].includes(v.type)) continue;
    const num = Number(v.value);
    if (!Number.isInteger(num) || num < 0 || num >= len) continue;
    const isRelevant = hintedVars.has(v.name) || POINTER_NAME_REGEX.test(v.name);
    if (!isRelevant) continue;
    const colorClass = POINTER_COLORS[colorIdx % POINTER_COLORS.length];
    const list = byIndex.get(num) || [];
    const stackSlot = list.length;
    maxSlot = Math.max(maxSlot, stackSlot);
    list.push({ name: v.name, colorClass });
    byIndex.set(num, list);
    flatList.push({ name: v.name, index: num, stackSlot, colorClass });
    colorIdx++;
  }
  return { byIndex, flatList, maxSlot };
}

// Strict 1-step swap detector: ONLY matches if THIS exact single step swapped two indices in place.
function detectDirectSwap(
  curr: HeapValue[],
  prevElements?: HeapValue[]
): [number, number] | null {
  if (!prevElements || prevElements.length !== curr.length) return null;
  const diffs: number[] = [];
  for (let i = 0; i < curr.length; i++) {
    if (formatVal(curr[i]) !== formatVal(prevElements[i])) diffs.push(i);
  }
  if (diffs.length === 2) {
    const [a, b] = diffs;
    if (formatVal(curr[a]) === formatVal(prevElements[b]) && formatVal(curr[b]) === formatVal(prevElements[a])) {
      return [a, b];
    }
  }
  return null;
}

// Safely evaluate simple index expressions like `j + 1`, `n - 1 - i`, `minIdx` using active frame vars
function evalSimpleIndexExpr(expr: string, vars: VariableSnapshot[], len: number): number | null {
  const tokens = expr.trim().match(/[A-Za-z_]\w*|\d+|[+\-*/()%]/g);
  if (!tokens || tokens.length === 0) return null;
  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const lookupVar = (name: string): number | null => {
    const v = vars.find((tv) => tv.name === name && tv.kind === 'primitive');
    const n = v ? Number(v.value) : NaN;
    return Number.isFinite(n) ? n : null;
  };

  function parseFactor(): number | null {
    const tok = peek();
    if (!tok) return null;
    if (tok === '+' || tok === '-') {
      consume();
      const rhs = parseFactor();
      return rhs === null ? null : tok === '-' ? -rhs : rhs;
    }
    if (tok === '(') {
      consume();
      const inner = parseExpr();
      if (peek() !== ')') return null;
      consume();
      return inner;
    }
    consume();
    if (/^\d+$/.test(tok)) return Number(tok);
    return lookupVar(tok);
  }

  function parseTerm(): number | null {
    let left = parseFactor();
    if (left === null) return null;
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = consume();
      const right = parseFactor();
      if (right === null) return null;
      if (op === '*') left *= right;
      else if (op === '/') {
        if (right === 0) return null;
        left = Math.trunc(left / right);
      } else {
        if (right === 0) return null;
        left %= right;
      }
    }
    return left;
  }

  function parseExpr(): number | null {
    let left = parseTerm();
    if (left === null) return null;
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      if (right === null) return null;
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  const val = parseExpr();
  if (val === null || pos !== tokens.length || !Number.isInteger(val)) return null;
  return val >= 0 && val < len ? val : null;
}

function resolveDefaultLens(obj: HeapObject, varNames: string[], step: TraceStep): StructureLens {
  const lowerNames = varNames.join(' ').toLowerCase();
  if (obj.shape === 'array1d' || obj.shape === 'list') {
    if (/parent|dsu|uf/.test(lowerNames)) return 'dsu';
    if (/heap|pq/.test(lowerNames)) return 'heap-tree';
    const topVars = getTopVars(step).map((v) => v.name.toLowerCase());
    if (
      topVars.includes('left') &&
      topVars.includes('right') &&
      !topVars.includes('mid') &&
      !topVars.includes('pivot') &&
      (obj.elements?.length || 0) >= 3
    ) {
      return 'sliding-window';
    }
    return 'array';
  }
  if (obj.shape === 'array2d') {
    if (/adj|matrix|dist|graph/.test(lowerNames)) return 'adj-matrix';
    if (/grid|maze|board/.test(lowerNames)) return 'maze';
    return 'dp-table';
  }
  if (obj.shape === 'stack') return 'stack';
  if (obj.shape === 'queue') {
    if (/stack|st\b/.test(lowerNames)) return 'stack';
    return 'queue';
  }
  if (obj.shape === 'priority_queue') return 'heap-tree';
  if (obj.shape === 'map') {
    const firstVal = obj.entries?.[0]?.value;
    if (firstVal && isHeapRef(firstVal)) {
      const target = step.heap[firstVal.$ref];
      if (target && (target.shape === 'list' || target.shape === 'array1d' || target.shape === 'set')) {
        return 'graph';
      }
    }
    return 'map-table';
  }
  if (obj.shape === 'set') return 'map-table';
  if (obj.shape === 'list_node') return 'linked-list';
  if (obj.shape === 'tree_node') return 'binary-tree';
  if (obj.shape === 'graph_node') return 'graph';
  return 'raw';
}

function lensOptionsFor(obj: HeapObject): { id: StructureLens; label: string }[] {
  if (obj.shape === 'array1d' || obj.shape === 'list') {
    return [
      { id: 'array', label: 'Array' },
      { id: 'sliding-window', label: 'Sliding Window' },
      { id: 'heap-tree', label: 'Binary Heap' },
      { id: 'dsu', label: 'Union-Find (DSU)' },
      { id: 'stack', label: 'Stack View' },
    ];
  }
  if (obj.shape === 'array2d') {
    return [
      { id: 'dp-table', label: 'DP Table' },
      { id: 'maze', label: '2D Grid / Maze' },
      { id: 'adj-matrix', label: 'Graph Matrix' },
    ];
  }
  if (obj.shape === 'stack' || obj.shape === 'queue') {
    return [
      { id: 'stack', label: 'Stack (LIFO)' },
      { id: 'queue', label: 'Queue (FIFO)' },
      { id: 'array', label: 'Array' },
    ];
  }
  if (obj.shape === 'priority_queue') {
    return [
      { id: 'heap-tree', label: 'Heap Tree + Array' },
      { id: 'array', label: 'Backing Array' },
    ];
  }
  if (obj.shape === 'map' || obj.shape === 'set') {
    return [
      { id: 'map-table', label: 'Hash Table' },
      { id: 'graph', label: 'Adjacency Graph' },
    ];
  }
  if (obj.shape === 'list_node') {
    return [
      { id: 'linked-list', label: 'Linked List' },
      { id: 'raw', label: 'Raw Fields' },
    ];
  }
  if (obj.shape === 'tree_node') {
    return [
      { id: 'binary-tree', label: 'Binary Tree' },
      { id: 'raw', label: 'Raw Fields' },
    ];
  }
  if (obj.shape === 'graph_node') {
    return [
      { id: 'graph', label: 'Graph' },
      { id: 'raw', label: 'Raw Fields' },
    ];
  }
  return [{ id: 'raw', label: 'Object Fields' }];
}

const DISPLAY_SUPPORTS_LINEAR = new Set<HeapObject['shape']>([
  'array1d',
  'list',
  'stack',
  'queue',
  'priority_queue',
]);

// ============================================================================
// Sub-Renderer: 1D Linear with Boxes | Bars | Bars + Boxes + Swap Arcs
// ============================================================================
const KNOWN_TEMP_NAME_RE = /^(temp|tmp|hold|swapVal|saved|key|t)$/i;

const LinearArrayView: React.FC<{
  id: string;
  elements: HeapValue[];
  prevElements?: HeapValue[];
  prevStep?: TraceStep | null;
  sourceCode?: string;
  step: TraceStep;
  varNames: string[];
  displayMode: ArrayDisplayMode;
  lens: StructureLens;
}> = ({ id, elements, prevElements, prevStep, sourceCode, step, varNames, displayMode, lens }) => {
  const { byIndex: pointers, flatList: glidingPointers, maxSlot } = getIndexPointers(
    step,
    varNames,
    elements.length
  );

  const numericValues = elements.map(numericVal);
  const allNumeric = numericValues.length > 0 && numericValues.every((n) => n !== null);
  const effectiveDisplay: ArrayDisplayMode = allNumeric ? displayMode : 'boxes';
  const maxAbs = allNumeric
    ? Math.max(1, ...numericValues.map((n) => Math.abs(n as number)))
    : 1;

  // Sliding window bounds if active
  const topVars = getTopVars(step);
  const findBound = (names: string[]) => {
    const v = topVars.find((tv) => names.includes(tv.name.toLowerCase()) && tv.kind === 'primitive');
    const n = v ? Number(v.value) : NaN;
    return Number.isInteger(n) ? n : null;
  };
  const winL = findBound(['left', 'l', 'start']);
  const winR = findBound(['right', 'r', 'end']);

  const colWidth = Math.max(46, Math.min(76, Math.floor(640 / Math.max(1, elements.length))));
  const gap = 10;
  const trackWidth = Math.max(colWidth, elements.length * (colWidth + gap) - gap);
  const pointerTrackHeight = glidingPointers.length > 0 ? (maxSlot + 1) * 26 + 6 : 16;

  // Detect active `temp` staging variable strictly on the top stack frame (and prior frame for drop)
  const tempVar = topVars.find(
    (tv) => KNOWN_TEMP_NAME_RE.test(tv.name) && tv.kind !== 'null'
  );
  const prevTopVars = useMemo(
    () => prevStep?.frames?.[0]?.vars || [],
    [prevStep]
  );
  const changedIndices = useMemo(() => {
    const out: number[] = [];
    if (!prevElements) return out;
    for (let k = 0; k < elements.length; k++) {
      if (formatVal(prevElements[k]) !== formatVal(elements[k])) out.push(k);
    }
    return out;
  }, [elements, prevElements]);

  // Strictly parse post-line transfer phase from the CURRENT executed line (step.code) only
  const transferInfo = useMemo(() => {
    const lineCode = (step.code || '').trim();
    if (!lineCode) return null;
    const isArrayVar = (name: string) => varNames.includes(name);

    const mLift = lineCode.match(
      /^(?:final\s+)?(?:(?:int|long|double|float|char|short|byte|boolean|String|var)\s+)?([A-Za-z_]\w*)\s*=\s*([A-Za-z_]\w*)\s*\[\s*([^\]]+)\s*\]\s*;?$/
    );
    if (mLift && isArrayVar(mLift[2])) {
      const candidateName = mLift[1];
      const hasDropLater =
        KNOWN_TEMP_NAME_RE.test(candidateName) ||
        (sourceCode
          ? new RegExp(`\\[[^\\]]+\\]\\s*=\\s*${candidateName}\\s*;`).test(sourceCode)
          : false);
      const srcIdx = hasDropLater ? evalSimpleIndexExpr(mLift[3], topVars, elements.length) : null;
      if (srcIdx !== null) {
        return {
          phase: 'lift' as const,
          arrName: mLift[2],
          srcIdx,
          dstIdx: srcIdx,
          tempName: candidateName,
        };
      }
    }

    const mCopy = lineCode.match(
      /^([A-Za-z_]\w*)\s*\[\s*([^\]]+)\s*\]\s*=\s*([A-Za-z_]\w*)\s*\[\s*([^\]]+)\s*\]\s*;?$/
    );
    if (mCopy && mCopy[1] === mCopy[3] && isArrayVar(mCopy[1])) {
      const dstIdx = evalSimpleIndexExpr(mCopy[2], topVars, elements.length);
      const srcIdx = evalSimpleIndexExpr(mCopy[4], topVars, elements.length);
      if (dstIdx !== null && srcIdx !== null) {
        return {
          phase: 'copy' as const,
          arrName: mCopy[1],
          srcIdx,
          dstIdx,
          tempName: tempVar?.name || '',
        };
      }
    }

    const mDrop = lineCode.match(
      /^([A-Za-z_]\w*)\s*\[\s*([^\]]+)\s*\]\s*=\s*([A-Za-z_]\w*)\s*;?$/
    );
    if (mDrop && isArrayVar(mDrop[1])) {
      const rhsName = mDrop[3];
      const knownRhs =
        rhsName !== 'null' &&
        rhsName !== 'true' &&
        rhsName !== 'false' &&
        (KNOWN_TEMP_NAME_RE.test(rhsName) ||
          topVars.some((tv) => tv.name === rhsName) ||
          prevTopVars.some((tv) => tv.name === rhsName));
      const dstIdx = knownRhs ? evalSimpleIndexExpr(mDrop[2], topVars, elements.length) : null;
      if (dstIdx !== null) {
        return {
          phase: 'drop' as const,
          arrName: mDrop[1],
          srcIdx: dstIdx,
          dstIdx,
          tempName: rhsName,
        };
      }
    }

    return null;
  }, [step.code, topVars, prevTopVars, elements.length, tempVar?.name, varNames, sourceCode]);

  // Direct 1-step swap ONLY if THIS single line swapped 2 indices and is not part of a 3-line transfer
  const swapPair = !transferInfo ? detectDirectSwap(elements, prevElements) : null;

  // Strictly show top temp pedestal ONLY when the current line is lifting, holding during a copy, dropping, or 1-step swapping
  const copyTempVar =
    transferInfo?.phase === 'copy'
      ? tempVar || prevTopVars.find((tv) => KNOWN_TEMP_NAME_RE.test(tv.name) && tv.kind !== 'null')
      : undefined;
  const showPedestalBox = Boolean(
    transferInfo?.phase === 'lift' ||
      transferInfo?.phase === 'drop' ||
      copyTempVar
  );
  const showTempStage = Boolean(swapPair || transferInfo);

  const dropVarVal =
    transferInfo?.phase === 'drop'
      ? topVars.find((tv) => tv.name === transferInfo.tempName)?.value ??
        prevTopVars.find((tv) => tv.name === transferInfo.tempName)?.value ??
        formatVal(elements[transferInfo.dstIdx])
      : '';
  const tempDisplayValue =
    transferInfo?.phase === 'lift'
      ? topVars.find((tv) => tv.name === transferInfo.tempName)?.value ??
        formatVal(elements[transferInfo.srcIdx])
      : transferInfo?.phase === 'drop'
      ? String(dropVarVal)
      : copyTempVar
      ? copyTempVar.value
      : swapPair
      ? formatVal(elements[Math.min(swapPair[0], swapPair[1])])
      : '';
  const tempColorNum = Number(tempDisplayValue);
  const tempGlassStyle = liquidGlassStyle(
    Number.isFinite(tempColorNum) ? Math.abs(Math.round(tempColorNum)) : 3,
    'swapped'
  );
  const tempLabel =
    transferInfo?.phase === 'lift' || transferInfo?.phase === 'drop'
      ? transferInfo.tempName
      : copyTempVar?.name || 'temp';

  // Compute safe horizontal anchor X for `temp` pedestal (midpoint of swap/copy or directly above lifted/dropped index)
  const tempCenterX = useMemo(() => {
    if (transferInfo && (transferInfo.phase === 'lift' || transferInfo.phase === 'drop')) {
      return transferInfo.dstIdx * (colWidth + gap) + colWidth / 2;
    }
    if (transferInfo && transferInfo.phase === 'copy') {
      return ((transferInfo.srcIdx + transferInfo.dstIdx) / 2) * (colWidth + gap) + colWidth / 2;
    }
    if (swapPair) {
      const i1 = Math.min(swapPair[0], swapPair[1]);
      const i2 = Math.max(swapPair[0], swapPair[1]);
      return ((i1 + i2) / 2) * (colWidth + gap) + colWidth / 2;
    }
    if (changedIndices.length > 0) {
      return changedIndices[0] * (colWidth + gap) + colWidth / 2;
    }
    return trackWidth / 2;
  }, [transferInfo, swapPair, changedIndices, colWidth, gap, trackWidth]);

  return (
    <div className="space-y-3 overflow-x-auto pb-2">
      {/* Status Chips — strictly reflecting the current executed statement only */}
      {(swapPair || transferInfo) && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {transferInfo?.phase === 'lift' && tempDisplayValue !== '' && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-200 text-[11px] font-mono">
              <span>Lifted</span>
              <strong className="text-white">
                {transferInfo.arrName}[{transferInfo.srcIdx}] ({tempDisplayValue}) -&gt; {tempLabel}
              </strong>
            </div>
          )}
          {transferInfo?.phase === 'copy' && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-500/15 border border-sky-400/40 text-sky-200 text-[11px] font-mono">
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>
                {transferInfo.srcIdx === transferInfo.dstIdx
                  ? `Reassigned ${transferInfo.arrName}[${transferInfo.dstIdx}] = ${transferInfo.arrName}[${transferInfo.srcIdx}] (${formatVal(elements[transferInfo.dstIdx])})`
                  : `Copied ${transferInfo.arrName}[${transferInfo.srcIdx}] (${formatVal(elements[transferInfo.srcIdx])}) -> ${transferInfo.arrName}[${transferInfo.dstIdx}]`}
              </span>
            </div>
          )}
          {transferInfo?.phase === 'drop' && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-[11px] font-mono">
              <span>Placed safely</span>
              <strong className="text-white">
                {tempLabel} ({tempDisplayValue}) -&gt; {transferInfo.arrName}[{transferInfo.dstIdx}]
              </strong>
            </div>
          )}
          {swapPair && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-[11px] font-mono">
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>
                Swapped [{swapPair[0]}] &lt;-&gt; [{swapPair[1]}]
              </span>
            </div>
          )}
        </div>
      )}

      {/* Centered Stage Wrapper so bars sit centered cleanly inside any card width */}
      <div className="min-w-full flex justify-center px-2">
        <div className="relative inline-flex flex-col items-center">
          {/* TOP TEMP SWAP PEDESTAL + ANIMATED DOTTED ARROWS */}
          {showTempStage && (
            <div className="relative mb-1" style={{ width: trackWidth, height: 84 }}>
              {/* Smoothly lifts straight UP from the exact source element via GPU translate */}
              {showPedestalBox &&
                tempDisplayValue !== '' &&
                (() => {
                  const tempTargetX = Math.max(0, Math.min(trackWidth - 78, tempCenterX - 39));
                  return (
                    <motion.div
                      initial={{ opacity: 0, x: tempTargetX, y: 82, scale: 0.85 }}
                      animate={{
                        opacity: 1,
                        x: tempTargetX,
                        y: 0,
                        scale: 1,
                      }}
                      transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                      style={{ ...tempGlassStyle, width: 78, left: 0, willChange: 'transform, opacity' }}
                      className="absolute top-0 z-10 rounded-xl border px-2 py-1.5 text-center font-mono shadow-lg"
                    >
                      <div className="text-[9px] uppercase tracking-wider text-amber-200/90 font-bold leading-none">
                        {tempLabel}
                      </div>
                      <div className="text-xs font-extrabold text-white mt-0.5">{tempDisplayValue}</div>
                    </motion.div>
                  );
                })()}

              <svg
                width={trackWidth}
                height={84}
                className="absolute inset-0 pointer-events-none overflow-visible"
              >
                <defs>
                  <marker id={`swap-end-${id}`} markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
                    <path d="M0,0 L7,3.5 L0,7 Z" fill="#fbbf24" />
                  </marker>
                  <marker id={`copy-end-${id}`} markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
                    <path d="M0,0 L7,3.5 L0,7 Z" fill="#38bdf8" />
                  </marker>
                  <marker id={`drop-end-${id}`} markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
                    <path d="M0,0 L7,3.5 L0,7 Z" fill="#34d399" />
                  </marker>
                  <marker id={`swap-start-${id}`} markerWidth="7" markerHeight="7" refX="2" refY="3.5" orient="auto-start-reverse">
                    <path d="M0,0 L7,3.5 L0,7 Z" fill="#38bdf8" />
                  </marker>
                </defs>
                {transferInfo?.phase === 'lift' &&
                  (() => {
                    const sx = transferInfo.srcIdx * (colWidth + gap) + colWidth / 2;
                    const tx = Math.max(39, Math.min(trackWidth - 39, tempCenterX));
                    return (
                      <path
                        d={`M ${sx} 82 Q ${(sx + tx) / 2 - 14} 62 ${tx} 48`}
                        fill="none"
                        stroke="#fbbf24"
                        strokeWidth="2.4"
                        strokeDasharray="6 4"
                        className="animate-dash-flow"
                        markerEnd={`url(#swap-end-${id})`}
                      />
                    );
                  })()}
                {transferInfo?.phase === 'copy' &&
                  (() => {
                    const sx = transferInfo.srcIdx * (colWidth + gap) + colWidth / 2;
                    const dx = transferInfo.dstIdx * (colWidth + gap) + colWidth / 2;
                    if (sx === dx) {
                      return (
                        <path
                          d={`M ${sx - 12} 80 C ${sx - 24} 52, ${sx + 24} 52, ${sx + 12} 78`}
                          fill="none"
                          stroke="#38bdf8"
                          strokeWidth="2.3"
                          strokeDasharray="5 4"
                          className="animate-dash-flow"
                          markerEnd={`url(#copy-end-${id})`}
                        />
                      );
                    }
                    return (
                      <path
                        d={`M ${sx} 80 Q ${(sx + dx) / 2} 44 ${dx} 78`}
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="2.4"
                        strokeDasharray="6 4"
                        className="animate-dash-flow"
                        markerEnd={`url(#copy-end-${id})`}
                      />
                    );
                  })()}
                {transferInfo?.phase === 'drop' &&
                  (() => {
                    const dx = transferInfo.dstIdx * (colWidth + gap) + colWidth / 2;
                    const tx = Math.max(39, Math.min(trackWidth - 39, tempCenterX));
                    return (
                      <path
                        d={`M ${tx} 46 Q ${(tx + dx) / 2 + 12} 62 ${dx} 78`}
                        fill="none"
                        stroke="#34d399"
                        strokeWidth="2.4"
                        strokeDasharray="6 4"
                        className="animate-dash-flow"
                        markerEnd={`url(#drop-end-${id})`}
                      />
                    );
                  })()}
                {!transferInfo &&
                  swapPair &&
                  (() => {
                    const i1 = Math.min(swapPair[0], swapPair[1]);
                    const i2 = Math.max(swapPair[0], swapPair[1]);
                    const x1 = i1 * (colWidth + gap) + colWidth / 2;
                    const x2 = i2 * (colWidth + gap) + colWidth / 2;
                    return (
                      <path
                        d={`M ${x1} 80 Q ${(x1 + x2) / 2} 46 ${x2} 80`}
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="2.2"
                        strokeDasharray="6 4"
                        className="animate-swap-arc"
                        markerStart={`url(#swap-start-${id})`}
                        markerEnd={`url(#swap-end-${id})`}
                      />
                    );
                  })()}
              </svg>
            </div>
          )}

          {/* ARRAY BARS & BOXES ROW */}
          <div className="flex items-end" style={{ gap }}>
            {elements.map((val, idx) => {
              const changed = prevElements && formatVal(prevElements[idx]) !== formatVal(val);
              const isSwapped = swapPair ? swapPair[0] === idx || swapPair[1] === idx : false;
              const isTransferTarget =
                transferInfo &&
                ((transferInfo.phase === 'copy' && transferInfo.dstIdx === idx) ||
                  (transferInfo.phase === 'drop' && transferInfo.dstIdx === idx));
              const isTransferSource =
                transferInfo &&
                ((transferInfo.phase === 'lift' && transferInfo.srcIdx === idx) ||
                  (transferInfo.phase === 'copy' && transferInfo.srcIdx === idx));
              const ptrList = pointers.get(idx) || [];
              const inWindow =
                lens === 'sliding-window' &&
                winL !== null &&
                winR !== null &&
                idx >= Math.min(winL, winR) &&
                idx <= Math.max(winL, winR);

              const num = numericValues[idx];
              const barH =
                num !== null ? Math.max(14, Math.round((Math.abs(num) / maxAbs) * 116)) : 14;
              const visualState = isSwapped || transferInfo?.phase === 'lift' && isTransferSource
                ? 'swapped'
                : changed || transferInfo?.phase === 'drop' && isTransferTarget
                ? 'changed'
                : isTransferTarget || isTransferSource || inWindow || ptrList.length > 0
                ? 'active'
                : 'normal';
              const colorIdx = num !== null ? Math.abs(Math.round(num)) : idx;
              const glassStyle = liquidGlassStyle(colorIdx, visualState);

              const otherSwapIdx =
                isSwapped && swapPair ? (swapPair[0] === idx ? swapPair[1] : swapPair[0]) : null;
              const copyOffsetPx =
                transferInfo?.phase === 'copy' &&
                transferInfo.dstIdx === idx &&
                transferInfo.srcIdx !== transferInfo.dstIdx
                  ? (transferInfo.srcIdx - idx) * (colWidth + gap)
                  : 0;
              const dropOffsetX =
                transferInfo?.phase === 'drop' && transferInfo.dstIdx === idx
                  ? tempCenterX - (idx * (colWidth + gap) + colWidth / 2)
                  : 0;
              const swapOffsetPx =
                otherSwapIdx !== null ? (otherSwapIdx - idx) * (colWidth + gap) : 0;
              const isLeftSwap =
                isSwapped && swapPair ? idx === Math.min(swapPair[0], swapPair[1]) : false;

              let motionInitial: false | { x: number; y: number; scale: number } = false;
              let motionAnimate: { x: number | number[]; y: number | number[]; scale: number | number[] } = {
                x: 0,
                y: 0,
                scale: 1,
              };
              let motionDuration = 0.72;
              let motionEase: 'linear' | [number, number, number, number] = [0.22, 1, 0.36, 1];
              let motionKey = `col-${idx}`;
              if (transferInfo?.phase === 'drop' && transferInfo.dstIdx === idx) {
                motionKey = `drop-${step.step}-${idx}`;
                motionInitial = { x: dropOffsetX, y: -76, scale: 1.04 };
                const arc = sampleQuadBezier(dropOffsetX, -76, dropOffsetX * 0.45, -28, 0, 0, 20);
                motionAnimate = {
                  x: arc.xs,
                  y: arc.ys,
                  scale: arc.xs.map((_, k) => (k === 0 ? 1.04 : k === arc.xs.length - 1 ? 1 : 1.07)),
                };
                motionDuration = 0.92;
                motionEase = 'linear';
              } else if (
                transferInfo?.phase === 'copy' &&
                transferInfo.dstIdx === idx &&
                transferInfo.srcIdx !== transferInfo.dstIdx
              ) {
                motionKey = `copy-${step.step}-${idx}`;
                motionInitial = { x: copyOffsetPx, y: 0, scale: 1.03 };
                const arc = sampleQuadBezier(copyOffsetPx, 0, copyOffsetPx * 0.5, -34, 0, 0, 20);
                motionAnimate = {
                  x: arc.xs,
                  y: arc.ys,
                  scale: arc.xs.map((_, k) => (k === 0 ? 1.03 : k === arc.xs.length - 1 ? 1 : 1.08)),
                };
                motionDuration = 0.92;
                motionEase = 'linear';
              } else if (isSwapped && !transferInfo) {
                motionKey = `sw-${step.step}-${idx}`;
                motionInitial = { x: swapOffsetPx, y: 0, scale: 1.03 };
                const arc = sampleQuadBezier(
                  swapOffsetPx,
                  0,
                  swapOffsetPx * 0.5,
                  isLeftSwap ? -42 : 24,
                  0,
                  0,
                  20
                );
                motionAnimate = {
                  x: arc.xs,
                  y: arc.ys,
                  scale: arc.xs.map((_, k) => (k === 0 ? 1.03 : k === arc.xs.length - 1 ? 1 : 1.08)),
                };
                motionDuration = 0.96;
                motionEase = 'linear';
              }

              return (
                <div
                  key={idx}
                  style={{ width: colWidth }}
                  className="flex flex-col items-center shrink-0"
                >
                  <motion.div
                    key={motionKey}
                    initial={motionInitial}
                    animate={motionAnimate}
                    transition={{ duration: motionDuration, ease: motionEase }}
                    style={{ willChange: 'transform' }}
                    className="w-full flex flex-col items-center"
                  >
                    {/* BARS or BARS+BOXES upper liquid-glass glowing proportional bar */}
                    {(effectiveDisplay === 'bars' || effectiveDisplay === 'bars-boxes') && (
                      <div className="w-full h-[132px] flex flex-col items-center justify-end pb-1">
                        {effectiveDisplay === 'bars' && (
                          <span className="text-[11px] font-mono font-bold text-white drop-shadow mb-1">
                            {formatVal(val)}
                          </span>
                        )}
                        <div
                          style={{
                            ...glassStyle,
                            height: barH,
                          }}
                          className="w-[74%] rounded-t-xl border relative overflow-hidden transition-[height,box-shadow] duration-700 ease-out"
                          title={`[${idx}] = ${formatVal(val)}`}
                        >
                          <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-white/25 to-transparent pointer-events-none" />
                        </div>
                      </div>
                    )}

                    {/* BOXES or BARS+BOXES liquid-glass translucent glowing value cell */}
                    {(effectiveDisplay === 'boxes' || effectiveDisplay === 'bars-boxes') && (
                      <div
                        data-el-anchor={`${id}:${idx}`}
                        style={glassStyle}
                        className="w-full rounded-xl border px-1.5 py-2 text-center font-mono transition-shadow duration-300 ease-out"
                      >
                        <div className="text-xs font-bold truncate drop-shadow-sm">
                          {formatVal(val)}
                        </div>
                        <div className="text-[10px] text-white/70 mt-0.5">[{idx}]</div>
                      </div>
                    )}

                    {effectiveDisplay === 'bars' && (
                      <div
                        data-el-anchor={`${id}:${idx}`}
                        className="text-[10px] font-mono text-slate-400 mt-1"
                      >
                        [{idx}]
                      </div>
                    )}
                  </motion.div>
                </div>
              );
            })}
          </div>

          {/* Smooth Gliding Index Pointer Track */}
          <div
            className="relative mt-1.5"
            style={{ width: trackWidth, height: pointerTrackHeight }}
          >
            {glidingPointers.map((ptr) => (
              <div
                key={ptr.name}
                style={{
                  left: 0,
                  top: 0,
                  transform: `translate3d(${ptr.index * (colWidth + gap)}px, ${ptr.stackSlot * 24}px, 0)`,
                  width: colWidth,
                  willChange: 'transform',
                  transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="absolute flex justify-center"
              >
                <span
                  className={`px-2 py-0.5 rounded-md border text-[10px] font-mono font-bold leading-none shadow-sm whitespace-nowrap ${ptr.colorClass}`}
                >
                  ^ {ptr.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// Sub-Renderer: Binary Heap Tree (for int[] or PriorityQueue)
// ============================================================================
const BinaryHeapTreeView: React.FC<{ elements: HeapValue[]; prevElements?: HeapValue[] }> = ({
  elements,
  prevElements,
}) => {
  const n = Math.min(elements.length, 31);
  if (n === 0) {
    return <div className="text-xs font-mono text-slate-500 py-4">Empty Heap</div>;
  }
  const levels = Math.floor(Math.log2(n)) + 1;
  const width = Math.max(340, Math.pow(2, levels - 1) * 68);
  const height = levels * 76 + 24;

  const coords = new Map<number, { x: number; y: number }>();
  for (let i = 0; i < n; i++) {
    const d = Math.floor(Math.log2(i + 1));
    const offset = i - (Math.pow(2, d) - 1);
    const countInLevel = Math.pow(2, d);
    const x = ((offset + 0.5) / countInLevel) * width;
    const y = 30 + d * 74;
    coords.set(i, { x, y });
  }

  return (
    <div className="overflow-x-auto">
      <div className="relative mx-auto" style={{ width, height }}>
        <svg width={width} height={height} className="absolute inset-0 pointer-events-none">
          {Array.from({ length: n }).map((_, i) => {
            if (i === 0) return null;
            const p = Math.floor((i - 1) / 2);
            const c1 = coords.get(p)!;
            const c2 = coords.get(i)!;
            return (
              <line
                key={`e-${p}-${i}`}
                x1={c1.x}
                y1={c1.y}
                x2={c2.x}
                y2={c2.y}
                stroke="#38bdf8"
                strokeOpacity="0.45"
                strokeWidth="2"
              />
            );
          })}
        </svg>
        {Array.from({ length: n }).map((_, i) => {
          const { x, y } = coords.get(i)!;
          const changed = prevElements && formatVal(prevElements[i]) !== formatVal(elements[i]);
          return (
            <div
              key={i}
              style={{
                ...liquidGlassStyle(i, changed ? 'changed' : 'normal'),
                left: x - 22,
                top: y - 22,
                width: 44,
                height: 44,
              }}
              className="absolute rounded-full border flex flex-col items-center justify-center font-mono transition-all duration-300"
            >
              <span className="text-xs font-bold leading-none">{formatVal(elements[i])}</span>
              <span className="text-[9px] text-white/65">[{i}]</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// Sub-Renderer: Union-Find (DSU) Forest from parent[] array
// ============================================================================
const DsuForestView: React.FC<{ elements: HeapValue[] }> = ({ elements }) => {
  const n = Math.min(elements.length, 24);
  if (n === 0) return <div className="text-xs text-slate-500">Empty array</div>;
  const parents = elements.slice(0, n).map((e) => {
    const v = numericVal(e);
    return v !== null && v >= 0 && v < n ? v : null;
  });

  const width = Math.max(360, n * 64);
  const height = 140;
  const xFor = (i: number) => 36 + ((i + 0.5) / n) * (width - 72);

  return (
    <div className="overflow-x-auto">
      <div className="relative" style={{ width, height }}>
        <svg width={width} height={height} className="absolute inset-0 pointer-events-none">
          <defs>
            <marker id="dsu-arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,0 L7,3.5 L0,7 Z" fill="#a855f7" />
            </marker>
          </defs>
          {parents.map((p, i) => {
            if (p === null || p === i) return null;
            const x1 = xFor(i);
            const x2 = xFor(p);
            const span = Math.abs(x2 - x1);
            const ctrlY = Math.max(12, 82 - span * 0.25);
            return (
              <path
                key={`dsu-${i}-${p}`}
                d={`M ${x1} 82 Q ${(x1 + x2) / 2} ${ctrlY} ${x2} 80`}
                fill="none"
                stroke="#a855f7"
                strokeWidth="2.2"
                strokeDasharray="6 4"
                strokeOpacity="0.85"
                className="animate-dash-flow"
                markerEnd="url(#dsu-arr)"
              />
            );
          })}
        </svg>
        {parents.map((p, i) => {
          const isRoot = p === i || p === null;
          return (
            <div
              key={i}
              style={{
                ...liquidGlassStyle(i, isRoot ? 'changed' : 'normal'),
                left: xFor(i) - 22,
                top: 84,
                width: 44,
              }}
              className="absolute rounded-xl border py-1.5 text-center font-mono transition-all duration-300"
            >
              <div className="text-xs font-bold">{i}</div>
              <div className="text-[9px] text-white/70">
                {isRoot ? 'ROOT' : `p=${p}`}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// Sub-Renderer: Stack (LIFO) & Queue (FIFO) with Strict 1-Step Diff Badges
// ============================================================================
const StackVesselView: React.FC<{
  id: string;
  elements: HeapValue[];
  prevElements?: HeapValue[];
  stepNum?: number;
}> = ({ id, elements, prevElements, stepNum = 0 }) => {
  const pushed =
    prevElements && elements.length === prevElements.length + 1
      ? elements[elements.length - 1]
      : undefined;
  const popped =
    prevElements && elements.length + 1 === prevElements.length
      ? prevElements[prevElements.length - 1]
      : undefined;

  return (
    <div className="flex flex-col items-center py-2 space-y-2">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <div className="text-[10px] font-mono uppercase tracking-wider text-purple-300">
          TOP ({elements.length} {elements.length === 1 ? 'item' : 'items'})
        </div>
        {pushed !== undefined && (
          <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/45 text-[10px] font-mono font-bold text-emerald-200">
            Pushed +{formatVal(pushed)}
          </span>
        )}
        {popped !== undefined && (
          <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/45 text-[10px] font-mono font-bold text-amber-200">
            Popped -{formatVal(popped)}
          </span>
        )}
      </div>
      <div
        data-el-anchor={`${id}:vessel`}
        className="min-w-[175px] max-w-[270px] w-full min-h-[128px] rounded-b-2xl border-x-2 border-b-2 border-purple-400/60 bg-purple-950/15 backdrop-blur-xl shadow-[0_0_32px_rgba(168,85,247,0.18)] p-2.5 flex flex-col-reverse gap-1.5"
      >
        {elements.length === 0 ? (
          <div className="text-center text-[11px] font-mono text-slate-400 my-auto">Stack Empty</div>
        ) : (
          elements.map((el, i) => {
            const isTop = i === elements.length - 1;
            const justPushed = isTop && pushed !== undefined;
            return (
              <motion.div
                key={justPushed ? `push-${stepNum}-${i}` : `st-${i}`}
                data-el-anchor={isTop ? `${id}:top` : undefined}
                initial={justPushed ? { opacity: 0, y: -18, scale: 0.92 } : false}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                style={liquidGlassStyle(i, justPushed ? 'changed' : isTop ? 'active' : 'normal')}
                className="px-3 py-1.5 rounded-xl border font-mono text-xs flex items-center justify-between transition-shadow duration-300"
              >
                <span className="font-bold">{formatVal(el)}</span>
                {isTop && (
                  <span className="text-[9px] uppercase tracking-wider opacity-90">
                    {justPushed ? 'PUSHED' : 'TOP'}
                  </span>
                )}
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};

const QueueChannelView: React.FC<{
  id: string;
  elements: HeapValue[];
  prevElements?: HeapValue[];
  stepNum?: number;
}> = ({ id, elements, prevElements, stepNum = 0 }) => {
  const enqueued =
    prevElements && elements.length === prevElements.length + 1
      ? elements[elements.length - 1]
      : undefined;
  const dequeued =
    prevElements && elements.length + 1 === prevElements.length
      ? prevElements[0]
      : undefined;

  return (
    <div className="space-y-2 py-2">
      {(enqueued !== undefined || dequeued !== undefined) && (
        <div className="flex flex-wrap items-center gap-2">
          {enqueued !== undefined && (
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/45 text-[10px] font-mono font-bold text-emerald-200">
              Enqueued +{formatVal(enqueued)}
            </span>
          )}
          {dequeued !== undefined && (
            <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/45 text-[10px] font-mono font-bold text-amber-200">
              Dequeued -{formatVal(dequeued)}
            </span>
          )}
        </div>
      )}
      <div className="overflow-x-auto">
        <div
          data-el-anchor={`${id}:vessel`}
          className="inline-flex items-center gap-2 min-w-full px-3 py-3 rounded-2xl border-y-2 border-cyan-400/50 bg-cyan-950/15 backdrop-blur-xl shadow-[0_0_28px_rgba(6,182,212,0.16)]"
        >
          <span className="text-[10px] font-mono font-bold text-emerald-200 shrink-0 px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/45 shadow-[0_0_12px_rgba(16,185,129,0.25)]">
            FRONT -&gt;
          </span>
          {elements.length === 0 ? (
            <span className="text-xs font-mono text-slate-400 px-4">Queue Empty</span>
          ) : (
            elements.map((el, i) => {
              const justAdded = i === elements.length - 1 && enqueued !== undefined;
              return (
                <motion.div
                  key={justAdded ? `enq-${stepNum}-${i}` : `q-${i}`}
                  initial={justAdded ? { opacity: 0, x: 22, scale: 0.92 } : false}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  style={liquidGlassStyle(i, justAdded ? 'changed' : i === 0 ? 'active' : 'normal')}
                  className="px-3 py-1.5 rounded-xl border font-mono text-xs font-bold shrink-0 transition-shadow duration-300"
                >
                  {formatVal(el)}
                </motion.div>
              );
            })
          )}
          <span className="text-[10px] font-mono font-bold text-amber-200 shrink-0 px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/45 shadow-[0_0_12px_rgba(245,158,11,0.25)] ml-auto">
            &lt;- REAR
          </span>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// Sub-Renderer: 2D Matrix (DP Table / Maze / Adjacency Matrix Graph)
// ============================================================================
const Matrix2DView: React.FC<{
  rows: HeapValue[][];
  prevRows?: HeapValue[][];
  step: TraceStep;
  lens: StructureLens;
}> = ({ rows, prevRows, step, lens }) => {
  const topVars = getTopVars(step);
  const findInt = (names: string[]) => {
    const v = topVars.find((tv) => names.includes(tv.name.toLowerCase()) && tv.kind === 'primitive');
    const n = v ? Number(v.value) : NaN;
    return Number.isInteger(n) ? n : null;
  };
  const activeR = findInt(['i', 'r', 'row']);
  const activeC = findInt(['j', 'c', 'col']);

  if (lens === 'adj-matrix') {
    const n = Math.min(rows.length, 10);
    const edges: { u: number; v: number; w: string }[] = [];
    for (let u = 0; u < n; u++) {
      const row = rows[u] || [];
      for (let v = 0; v < Math.min(row.length, n); v++) {
        const num = numericVal(row[v]);
        if (num !== null && num !== 0 && u !== v) {
          edges.push({ u, v, w: String(num) });
        }
      }
    }
    return <GraphRingSvg nodeIds={Array.from({ length: n }, (_, i) => String(i))} edges={edges} />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="border-separate border-spacing-1.5 font-mono text-xs">
        <thead>
          <tr>
            <th className="w-8 text-[10px] text-slate-500" />
            {(rows[0] || []).map((_, cIdx) => (
              <th
                key={cIdx}
                className={`px-2 py-0.5 text-[10px] ${
                  activeC === cIdx ? 'text-cyan-300 font-bold' : 'text-slate-400'
                }`}
              >
                c={cIdx}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rIdx) => (
            <tr key={rIdx}>
              <td
                className={`pr-2 text-[10px] text-right ${
                  activeR === rIdx ? 'text-cyan-300 font-bold' : 'text-slate-400'
                }`}
              >
                r={rIdx}
              </td>
              {row.map((cell, cIdx) => {
                const changed =
                  prevRows?.[rIdx]?.[cIdx] !== undefined &&
                  formatVal(prevRows[rIdx][cIdx]) !== formatVal(cell);
                const isCursor = activeR === rIdx && activeC === cIdx;
                const isDep =
                  lens === 'dp-table' &&
                  activeR !== null &&
                  activeC !== null &&
                  ((rIdx === activeR - 1 && cIdx === activeC) ||
                    (rIdx === activeR && cIdx === activeC - 1));

                const cellState = changed
                  ? 'changed'
                  : isCursor
                  ? 'swapped'
                  : isDep || (lens === 'maze' && String(cell) === '1')
                  ? 'active'
                  : 'normal';
                const glassCell = liquidGlassStyle(rIdx * 5 + cIdx, cellState);
                return (
                  <td
                    key={cIdx}
                    style={glassCell}
                    className={`min-w-[46px] h-10 px-2 rounded-xl border text-center transition-all duration-300 ${
                      isCursor ? 'scale-[1.06] ring-2 ring-cyan-300/50 font-bold' : ''
                    }`}
                  >
                    {formatVal(cell)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// ============================================================================
// Sub-Renderer: Linked List + Binary Tree + Graph SVG Builders
// ============================================================================
const GraphRingSvg: React.FC<{
  nodeIds: string[];
  edges: { u: number; v: number; w?: string }[];
  visitedNodes?: Set<string>;
}> = ({ nodeIds, edges, visitedNodes }) => {
  const n = nodeIds.length;
  if (n === 0) return <div className="text-xs text-slate-500">Empty Graph</div>;
  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const radius = Math.min(104, 48 + n * 10);

  const pos = nodeIds.map((_, i) => {
    const ang = (2 * Math.PI * i) / n - Math.PI / 2;
    return { x: cx + radius * Math.cos(ang), y: cy + radius * Math.sin(ang) };
  });

  return (
    <div className="flex justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="absolute inset-0 pointer-events-none">
          <defs>
            <marker id="gr-arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,0 L7,3.5 L0,7 Z" fill="#38bdf8" fillOpacity="0.8" />
            </marker>
          </defs>
          {edges.map((e, idx) => {
            const p1 = pos[e.u];
            const p2 = pos[e.v];
            if (!p1 || !p2) return null;
            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const len = Math.hypot(dx, dy) || 1;
            const rNode = 20;
            const x1 = p1.x + (dx / len) * rNode;
            const y1 = p1.y + (dy / len) * rNode;
            const x2 = p2.x - (dx / len) * (rNode + 3);
            const y2 = p2.y - (dy / len) * (rNode + 3);
            return (
              <line
                key={idx}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#38bdf8"
                strokeOpacity="0.55"
                strokeWidth="1.8"
                markerEnd="url(#gr-arr)"
              />
            );
          })}
        </svg>
        {nodeIds.map((label, i) => {
          const isVisited = visitedNodes?.has(label);
          return (
            <div
              key={label}
              style={{
                ...liquidGlassStyle(i, isVisited ? 'changed' : 'normal'),
                left: pos[i].x - 19,
                top: pos[i].y - 19,
                width: 38,
                height: 38,
              }}
              className="absolute rounded-full border flex items-center justify-center font-mono text-xs font-bold transition-all duration-300"
            >
              {label}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const LinkedListGroupView: React.FC<{
  step: TraceStep;
  rootIds: string[];
}> = ({ step, rootIds }) => {
  // Collect chains of unique list_node objects
  const chains: { nodes: HeapObject[]; cycleTargetIdx: number | null }[] = [];
  const consumed = new Set<string>();

  for (const rid of rootIds) {
    if (consumed.has(rid)) continue;
    const chain: HeapObject[] = [];
    const seenIdx = new Map<string, number>();
    let curId: string | null = rid;
    let cycleIdx: number | null = null;
    while (curId && step.heap[curId] && step.heap[curId].shape === 'list_node' && chain.length < 30) {
      if (seenIdx.has(curId)) {
        cycleIdx = seenIdx.get(curId)!;
        break;
      }
      seenIdx.set(curId, chain.length);
      const node: HeapObject = step.heap[curId];
      chain.push(node);
      consumed.add(curId);
      const nextVal: HeapValue | undefined = node.fields?.next;
      curId = nextVal && isHeapRef(nextVal) ? nextVal.$ref : null;
    }
    if (chain.length > 0) chains.push({ nodes: chain, cycleTargetIdx: cycleIdx });
  }

  // Map heapId -> pointing variable names across active frames (prioritizing current frame 0)
  const ptrMap = new Map<string, string[]>();
  for (const frame of step.frames || []) {
    for (const v of frame.vars) {
      if (v.kind === 'ref' && v.heapId) {
        const list = ptrMap.get(v.heapId) || [];
        if (!list.includes(v.name)) list.push(v.name);
        ptrMap.set(v.heapId, list);
      }
    }
  }

  return (
    <div className="space-y-4">
      {chains.map((ch, cIdx) => (
        <div key={cIdx} className="overflow-x-auto pb-2">
          <div className="inline-flex items-center gap-3 pt-6 px-2">
            {ch.nodes.map((node, idx) => {
              const ptrs = ptrMap.get(node.id) || [];
              const valField =
                node.fields?.val ?? node.fields?.data ?? node.fields?.value ?? node.fields?.key ?? `#${node.id}`;
              return (
                <React.Fragment key={node.id}>
                  <div className="relative flex flex-col items-center">
                    {ptrs.length > 0 && (
                      <div className="absolute -top-6 flex items-center gap-1 whitespace-nowrap">
                        {ptrs.map((pn) => (
                          <span
                            key={pn}
                            className="px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 text-[10px] font-mono font-bold"
                          >
                            {pn}
                          </span>
                        ))}
                      </div>
                    )}
                    <div
                      style={liquidGlassStyle(idx, ptrs.length > 0 ? 'active' : 'normal')}
                      className="rounded-xl border px-3.5 py-2 font-mono text-center min-w-[68px] transition-all duration-300"
                    >
                      <div className="text-sm font-bold">{formatVal(valField)}</div>
                      <div className="text-[9px] text-white/65">#{node.id}</div>
                    </div>
                  </div>
                  {idx < ch.nodes.length - 1 ? (
                    <span className="text-sky-400 font-mono font-bold text-sm">---&gt;</span>
                  ) : ch.cycleTargetIdx !== null ? (
                    <span className="text-amber-300 font-mono text-xs px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/40">
                      cycle -&gt; idx {ch.cycleTargetIdx}
                    </span>
                  ) : (
                    <span className="text-slate-500 font-mono text-xs">-&gt; null</span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

const BinaryTreeSvgView: React.FC<{ step: TraceStep; rootId: string }> = ({ step, rootId }) => {
  interface TNode {
    id: string;
    label: string;
    x: number;
    y: number;
    left: TNode | null;
    right: TNode | null;
  }

  const visited = new Set<string>();
  function build(hid: string, depth: number): TNode | null {
    if (!hid || visited.has(hid) || depth > 7) return null;
    const obj = step.heap[hid];
    if (!obj || !obj.fields) return null;
    visited.add(hid);
    const val = obj.fields.val ?? obj.fields.data ?? obj.fields.value ?? obj.fields.key ?? `#${hid}`;
    const lRef = obj.fields.left && isHeapRef(obj.fields.left) ? obj.fields.left.$ref : null;
    const rRef = obj.fields.right && isHeapRef(obj.fields.right) ? obj.fields.right.$ref : null;
    return {
      id: hid,
      label: formatVal(val),
      x: 0,
      y: 34 + depth * 72,
      left: lRef ? build(lRef, depth + 1) : null,
      right: rRef ? build(rRef, depth + 1) : null,
    };
  }

  const root = build(rootId, 0);
  if (!root) return <div className="text-xs text-slate-500">Empty Tree</div>;

  let leafCounter = 0;
  let maxY = 120;
  const nodes: TNode[] = [];
  const edges: { from: TNode; to: TNode; side: 'L' | 'R' }[] = [];

  function assignX(n: TNode): number {
    maxY = Math.max(maxY, n.y + 42);
    if (!n.left && !n.right) {
      n.x = 36 + leafCounter * 68;
      leafCounter++;
    } else if (n.left && n.right) {
      const lx = assignX(n.left);
      const rx = assignX(n.right);
      n.x = (lx + rx) / 2;
      edges.push({ from: n, to: n.left, side: 'L' }, { from: n, to: n.right, side: 'R' });
    } else if (n.left) {
      n.x = assignX(n.left) + 28;
      edges.push({ from: n, to: n.left, side: 'L' });
    } else if (n.right) {
      n.x = Math.max(36, assignX(n.right) - 28);
      edges.push({ from: n, to: n.right, side: 'R' });
    }
    nodes.push(n);
    return n.x;
  }
  assignX(root);
  const width = Math.max(260, ...nodes.map((n) => n.x + 48));

  const ptrMap = new Map<string, string[]>();
  for (const frame of step.frames || []) {
    for (const v of frame.vars) {
      if (v.kind === 'ref' && v.heapId) {
        const arr = ptrMap.get(v.heapId) || [];
        if (!arr.includes(v.name)) arr.push(v.name);
        ptrMap.set(v.heapId, arr);
      }
    }
  }

  return (
    <div className="overflow-x-auto">
      <div className="relative mx-auto" style={{ width, height: maxY }}>
        <svg width={width} height={maxY} className="absolute inset-0 pointer-events-none">
          {edges.map((e) => (
            <line
              key={`${e.from.id}-${e.to.id}-${e.side}`}
              x1={e.from.x}
              y1={e.from.y}
              x2={e.to.x}
              y2={e.to.y}
              stroke={e.side === 'L' ? '#38bdf8' : '#a855f7'}
              strokeOpacity="0.6"
              strokeWidth="2"
            />
          ))}
        </svg>
        {nodes.map((n, nIdx) => {
          const ptrs = ptrMap.get(n.id) || [];
          return (
            <div
              key={n.id}
              style={{
                ...liquidGlassStyle(nIdx, ptrs.length > 0 ? 'active' : 'normal'),
                left: n.x - 21,
                top: n.y - 21,
                width: 42,
                height: 42,
              }}
              className="absolute rounded-full border flex items-center justify-center font-mono text-xs font-bold transition-all duration-300"
            >
              {n.label}
              {ptrs.length > 0 && (
                <span className="absolute -bottom-5 px-1.5 py-0.5 rounded bg-cyan-500/25 border border-cyan-400 text-[9px] text-cyan-200 whitespace-nowrap">
                  {ptrs.join(',')}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// Live Liquid-Glass Variable Telemetry Cards Row (strictly reflects active scope)
// ============================================================================
const VariableCardsRow: React.FC<{
  step: TraceStep;
  prevStep?: TraceStep | null;
}> = ({ step, prevStep }) => {
  const topFrame = step.frames?.[0];
  const vars = useMemo(() => topFrame?.vars || [], [topFrame]);
  const prevVars = useMemo(() => prevStep?.frames?.[0]?.vars || [], [prevStep]);
  const prevMap = useMemo(() => {
    const m = new Map<string, VariableSnapshot>();
    for (const v of prevVars) m.set(v.name, v);
    return m;
  }, [prevVars]);

  // Filter out empty `args` array so user variables stay prominent
  const visibleVars = useMemo(() => {
    return vars.filter((v) => {
      if (v.name === 'args' && v.kind === 'ref' && v.heapId) {
        const obj = step.heap[v.heapId];
        if (obj && (obj.elements?.length || 0) === 0) return false;
      }
      return true;
    });
  }, [vars, step.heap]);

  // Collect 1D arrays/lists in scope to enrich index pointers like `arr[4] = 11`
  const linearArrays = useMemo(() => {
    const list: { name: string; elements: HeapValue[] }[] = [];
    for (const v of visibleVars) {
      if (v.kind === 'ref' && v.heapId) {
        const obj = step.heap[v.heapId];
        if (obj && (obj.shape === 'array1d' || obj.shape === 'list') && obj.elements) {
          list.push({ name: v.name, elements: obj.elements });
        }
      }
    }
    return list;
  }, [visibleVars, step.heap]);

  if (visibleVars.length === 0) return null;

  return (
    <div className="rounded-2xl border border-white/15 bg-[#091124]/65 backdrop-blur-xl p-3.5 space-y-2.5 shadow-[0_12px_36px_rgba(6,182,212,0.06),inset_0_1px_0_rgba(255,255,255,0.07)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
            Live Variables
          </span>
          {topFrame && (
            <span className="px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-[10px] font-mono text-slate-300">
              {topFrame.className}.{topFrame.method}()
            </span>
          )}
        </div>
        <span className="text-[10px] font-mono text-slate-400">
          {visibleVars.length} {visibleVars.length === 1 ? 'variable' : 'variables'} in scope
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5">
        {visibleVars.map((v, idx) => {
          const prev = prevMap.get(v.name);
          const changed =
            prevStep !== null &&
            prevStep !== undefined &&
            (!prev || prev.value !== v.value || prev.heapId !== v.heapId || prev.kind !== v.kind);

          let displayVal = v.value;
          let subCaption: string = v.type;

          if (v.kind === 'ref' && v.heapId) {
            const obj = step.heap[v.heapId];
            if (obj) {
              displayVal = `#${v.heapId}`;
              subCaption = `${obj.type} (${obj.elemCount})`;
            }
          } else if (
            v.kind === 'primitive' &&
            ['int', 'long', 'short', 'byte'].includes(v.type) &&
            linearArrays.length > 0
          ) {
            const n = Number(v.value);
            const isIndexLike =
              POINTER_NAME_REGEX.test(v.name) ||
              Object.values(step.lineHints || {}).some((names) => names.includes(v.name));
            if (isIndexLike && Number.isInteger(n)) {
              const targetArr = linearArrays.find((a) => n >= 0 && n < a.elements.length);
              if (targetArr) {
                subCaption = `${targetArr.name}[${n}] = ${formatVal(targetArr.elements[n])}`;
              }
            }
          }

          const cardStyle = liquidGlassStyle(idx, changed ? 'changed' : v.kind === 'ref' ? 'active' : 'normal');

          return (
            <div
              key={v.name}
              style={cardStyle}
              className="rounded-xl border px-3 py-2 flex flex-col justify-between transition-all duration-300"
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[11px] font-mono font-bold text-white truncate">
                  {v.name}
                </span>
                {changed ? (
                  <span className="px-1.5 py-0.5 rounded bg-emerald-400/25 border border-emerald-300/60 text-[8px] font-mono font-bold uppercase text-emerald-100 shrink-0">
                    UPDATED
                  </span>
                ) : (
                  <span className="text-[9px] font-mono text-white/65 truncate">{v.type}</span>
                )}
              </div>
              <div className="text-sm font-mono font-extrabold text-white mt-1 truncate">
                {displayVal}
              </div>
              <div className="text-[10px] font-mono text-white/75 mt-0.5 truncate">
                {subCaption}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// Strict Cross-Structure Transfer Detection & Coordinate Overlay Helpers
// ============================================================================
interface CrossTransferEvent {
  srcObjId: string;
  dstObjId: string;
  srcAnchorKey: string;
  dstAnchorKey: string;
  srcLabel: string;
  dstLabel: string;
  movedValue: string;
  description: string;
}

interface CardRectBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

function buildVarToHeapMap(step: TraceStep): Map<string, string> {
  const map = new Map<string, string>();
  for (const frame of step.frames || []) {
    for (const v of frame.vars) {
      if (v.kind === 'ref' && v.heapId && !map.has(v.name)) {
        map.set(v.name, v.heapId);
      }
    }
  }
  return map;
}

function didHeapObjectChange(curr?: HeapObject, prev?: HeapObject): boolean {
  if (!curr) return false;
  if (!prev) return curr.elemCount > 0;
  if (curr.elemCount !== prev.elemCount) return true;
  if (curr.elements && prev.elements) {
    if (curr.elements.length !== prev.elements.length) return true;
    for (let i = 0; i < curr.elements.length; i++) {
      if (formatVal(curr.elements[i]) !== formatVal(prev.elements[i])) return true;
    }
  }
  if (curr.entries && prev.entries) {
    if (curr.entries.length !== prev.entries.length) return true;
    for (let i = 0; i < curr.entries.length; i++) {
      if (
        formatVal(curr.entries[i].key) !== formatVal(prev.entries[i].key) ||
        formatVal(curr.entries[i].value) !== formatVal(prev.entries[i].value)
      ) {
        return true;
      }
    }
  }
  return false;
}

function findDiffedValue(curr?: HeapObject, prev?: HeapObject): string {
  if (!curr) return '';
  if (curr.elements) {
    if (!prev?.elements) {
      return curr.elements.length > 0 ? formatVal(curr.elements[curr.elements.length - 1]) : '';
    }
    if (curr.elements.length > prev.elements.length) {
      // Check prepend vs append strictly
      const shiftedPrepended =
        prev.elements.length > 0 &&
        formatVal(curr.elements[curr.elements.length - 1]) ===
          formatVal(prev.elements[prev.elements.length - 1]);
      return formatVal(
        shiftedPrepended ? curr.elements[0] : curr.elements[curr.elements.length - 1]
      );
    }
    for (let i = 0; i < curr.elements.length; i++) {
      if (formatVal(curr.elements[i]) !== formatVal(prev.elements[i])) {
        return formatVal(curr.elements[i]);
      }
    }
  }
  if (curr.entries) {
    const prevMap = new Map<string, string>();
    for (const en of prev?.entries || []) prevMap.set(formatVal(en.key), formatVal(en.value));
    for (const en of curr.entries) {
      const k = formatVal(en.key);
      const v = formatVal(en.value);
      if (prevMap.get(k) !== v) return `${k}: ${v}`;
    }
  }
  return '';
}

function resolveSourceFromExpr(
  expr: string,
  varToHeap: Map<string, string>,
  renderedIds: Set<string>,
  dstObjId: string,
  step: TraceStep,
  prevStep: TraceStep
): { srcObjId: string; srcAnchorKey: string; srcLabel: string; readVal: string } | null {
  const vars = step.frames?.[0]?.vars || [];
  // 1. Check array index read: arrVar[idxExpr]
  const arrMatch = expr.match(/\b([A-Za-z_]\w*)\s*\[\s*([^\]]+)\s*\]/);
  if (arrMatch) {
    const varName = arrMatch[1];
    const hid = varToHeap.get(varName);
    if (hid && hid !== dstObjId && renderedIds.has(hid)) {
      const obj = step.heap[hid] || prevStep.heap[hid];
      const len = obj?.elements?.length || 0;
      const idx = evalSimpleIndexExpr(arrMatch[2], vars, len);
      const val =
        idx !== null && obj?.elements
          ? formatVal(obj.elements[idx])
          : '';
      return {
        srcObjId: hid,
        srcAnchorKey: idx !== null ? `${hid}:${idx}` : `${hid}:vessel`,
        srcLabel: idx !== null ? `${varName}[${idx}]` : varName,
        readVal: val,
      };
    }
  }

  // 2. Check collection pop/poll/remove/peek/get call: srcVar.pop(), q.poll(), list.get(i)
  const callMatch = expr.match(
    /\b([A-Za-z_]\w*)\s*\.\s*(pop|poll|pollFirst|pollLast|remove|removeFirst|removeLast|peek|peekFirst|peekLast|element|get)\s*\(([^)]*)\)/
  );
  if (callMatch) {
    const varName = callMatch[1];
    const method = callMatch[2];
    const hid = varToHeap.get(varName);
    if (hid && hid !== dstObjId && renderedIds.has(hid)) {
      const prevObj = prevStep.heap[hid];
      const currObj = step.heap[hid];
      const isRemoval = /^(pop|poll|pollFirst|pollLast|remove|removeFirst|removeLast)$/.test(method);
      // Strict check: if method removes from source, source count/content MUST actually have decreased on this step
      if (isRemoval && (!prevObj || !currObj || currObj.elemCount >= prevObj.elemCount)) {
        return null;
      }
      let readVal = '';
      if (isRemoval && prevObj?.elements?.length) {
        readVal =
          method === 'pop' || method.endsWith('Last')
            ? formatVal(prevObj.elements[prevObj.elements.length - 1])
            : formatVal(prevObj.elements[0]);
      } else if (method === 'get' && currObj?.elements) {
        const idx = evalSimpleIndexExpr(callMatch[3], vars, currObj.elements.length);
        if (idx !== null) readVal = formatVal(currObj.elements[idx]);
      }
      return {
        srcObjId: hid,
        srcAnchorKey: currObj?.shape === 'stack' && currObj.elemCount > 0 ? `${hid}:top` : `${hid}:vessel`,
        srcLabel: `${varName}.${method}()`,
        readVal,
      };
    }
  }

  return null;
}

function findChangedElementAnchor(dstObjId: string, curr?: HeapObject, prev?: HeapObject): string {
  if (!curr) return `${dstObjId}:vessel`;
  if (curr.shape === 'stack') return `${dstObjId}:top`;
  if (curr.shape === 'map') {
    const prevMap = new Map<string, string>();
    for (const en of prev?.entries || []) prevMap.set(formatVal(en.key), formatVal(en.value));
    for (const en of curr.entries || []) {
      const k = formatVal(en.key);
      if (prevMap.get(k) !== formatVal(en.value)) return `${dstObjId}:map:${k}`;
    }
  }
  if (curr.shape === 'set' && curr.elements) {
    const prevSet = new Set((prev?.elements || []).map(formatVal));
    for (const el of curr.elements) {
      const v = formatVal(el);
      if (!prevSet.has(v)) return `${dstObjId}:set:${v}`;
    }
  }
  if (curr.elements) {
    for (let i = 0; i < curr.elements.length; i++) {
      if (!prev?.elements || formatVal(curr.elements[i]) !== formatVal(prev.elements[i])) {
        return `${dstObjId}:${i}`;
      }
    }
  }
  return `${dstObjId}:vessel`;
}

// Strictly detects verified movement between two DIFFERENT structure cards on THIS exact single step.
function detectCrossStructureTransfer(
  step: TraceStep,
  prevStep: TraceStep | null | undefined,
  cards: HeapObject[]
): CrossTransferEvent | null {
  if (!prevStep || cards.length < 2) return null;
  const lineCode = (step.code || '').trim();
  if (!lineCode) return null;

  const renderedIds = new Set(cards.map((c) => c.id));
  const varToHeap = buildVarToHeapMap(step);

  // Pattern A: Collection write: dst.push/offer/add/addLast/addFirst/set(...)
  const mCol = lineCode.match(
    /^([A-Za-z_]\w*)\s*\.\s*(push|offer|offerLast|offerFirst|add|addLast|addFirst|set)\s*\((.+)\)\s*;?$/
  );
  if (mCol) {
    const dstName = mCol[1];
    const dstObjId = varToHeap.get(dstName);
    if (dstObjId && renderedIds.has(dstObjId)) {
      const currDst = step.heap[dstObjId];
      const prevDst = prevStep.heap[dstObjId];
      if (didHeapObjectChange(currDst, prevDst)) {
        const src = resolveSourceFromExpr(mCol[3], varToHeap, renderedIds, dstObjId, step, prevStep);
        if (src) {
          const movedValue = src.readVal || findDiffedValue(currDst, prevDst);
          if (movedValue !== '') {
            return {
              srcObjId: src.srcObjId,
              dstObjId,
              srcAnchorKey: src.srcAnchorKey,
              dstAnchorKey: findChangedElementAnchor(dstObjId, currDst, prevDst),
              srcLabel: src.srcLabel,
              dstLabel: dstName,
              movedValue,
              description: `${src.srcLabel} (${movedValue}) -> ${dstName}.${mCol[2]}()`,
            };
          }
        }
      }
    }
  }

  // Pattern B: Map write: map.put(k, v) or map.merge(k, ...)
  const mMap = lineCode.match(/^([A-Za-z_]\w*)\s*\.\s*(put|merge)\s*\((.+)\)\s*;?$/);
  if (mMap) {
    const dstName = mMap[1];
    const dstObjId = varToHeap.get(dstName);
    if (dstObjId && renderedIds.has(dstObjId)) {
      const currDst = step.heap[dstObjId];
      const prevDst = prevStep.heap[dstObjId];
      if (didHeapObjectChange(currDst, prevDst)) {
        const src = resolveSourceFromExpr(mMap[3], varToHeap, renderedIds, dstObjId, step, prevStep);
        if (src) {
          const movedValue = src.readVal || findDiffedValue(currDst, prevDst);
          if (movedValue !== '') {
            return {
              srcObjId: src.srcObjId,
              dstObjId,
              srcAnchorKey: src.srcAnchorKey,
              dstAnchorKey: findChangedElementAnchor(dstObjId, currDst, prevDst),
              srcLabel: src.srcLabel,
              dstLabel: dstName,
              movedValue,
              description: `${src.srcLabel} (${movedValue}) -> ${dstName}.${mMap[2]}()`,
            };
          }
        }
      }
    }
  }

  // Pattern C: Array element write from a DIFFERENT structure: dstArr[idx] = srcArr[j] / srcCol.pop()
  const mArrWrite = lineCode.match(/^([A-Za-z_]\w*)\s*\[\s*([^\]]+)\s*\]\s*=\s*(.+?)\s*;?$/);
  if (mArrWrite) {
    const dstName = mArrWrite[1];
    const dstObjId = varToHeap.get(dstName);
    if (dstObjId && renderedIds.has(dstObjId)) {
      const currDst = step.heap[dstObjId];
      const prevDst = prevStep.heap[dstObjId];
      if (didHeapObjectChange(currDst, prevDst)) {
        const src = resolveSourceFromExpr(mArrWrite[3], varToHeap, renderedIds, dstObjId, step, prevStep);
        if (src) {
          const movedValue = findDiffedValue(currDst, prevDst) || src.readVal;
          if (movedValue !== '') {
            return {
              srcObjId: src.srcObjId,
              dstObjId,
              srcAnchorKey: src.srcAnchorKey,
              dstAnchorKey: findChangedElementAnchor(dstObjId, currDst, prevDst),
              srcLabel: src.srcLabel,
              dstLabel: dstName,
              movedValue,
              description: `${src.srcLabel} (${movedValue}) -> ${dstName}[]`,
            };
          }
        }
      }
    }
  }

  return null;
}

// Horizontal structures (arrays, queues, matrices, linked lists, trees, graphs) span full width;
// Vertical/compact structures (stacks, compact maps/sets/objects) pack side-by-side cleanly.
function isCompactVerticalCard(obj: HeapObject, activeLens: StructureLens): boolean {
  if (activeLens === 'stack') return true;
  if (activeLens === 'map-table') {
    const cnt = obj.shape === 'set' ? obj.elements?.length || 0 : obj.entries?.length || 0;
    return cnt <= 8;
  }
  if (activeLens === 'raw') return true;
  return false;
}

// ============================================================================
// Main Unified Data Structure Renderer Panel
// ============================================================================
export const StructureVisualizers: React.FC<Props> = ({
  step,
  prevStep,
  sourceCode,
  globalArrayDisplay,
  lensOverrides,
  displayOverrides,
  onChangeLens,
  onChangeDisplay,
}) => {
  const heapEntries = useMemo(() => Object.entries(step.heap || {}), [step.heap]);
  const gridRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const [cardBoxes, setCardBoxes] = useState<Record<string, CardRectBox>>({});

  // Identify linked list / tree roots so sub-nodes don't duplicate as dozens of noisy cards
  const { cardsToRender } = useMemo(() => {
    const childListIds = new Set<string>();
    const childTreeIds = new Set<string>();
    for (const [, obj] of heapEntries) {
      if (obj.shape === 'list_node' && obj.fields?.next && isHeapRef(obj.fields.next)) {
        childListIds.add(obj.fields.next.$ref);
      }
      if (obj.shape === 'tree_node') {
        if (obj.fields?.left && isHeapRef(obj.fields.left)) childTreeIds.add(obj.fields.left.$ref);
        if (obj.fields?.right && isHeapRef(obj.fields.right)) childTreeIds.add(obj.fields.right.$ref);
      }
    }

    const cards: HeapObject[] = [];
    for (const [, obj] of heapEntries) {
      if (obj.shape === 'list_node' && childListIds.has(obj.id)) continue;
      if (obj.shape === 'tree_node' && childTreeIds.has(obj.id)) continue;
      // Hide empty main(String[] args) so it doesn't clutter the visual stage
      const refs = getVarNamesForHeapId(step, obj.id);
      if (refs.length === 1 && refs[0] === 'args' && (obj.elements?.length || 0) === 0) continue;
      cards.push(obj);
    }
    return { cardsToRender: cards };
  }, [heapEntries, step]);

  const crossTransfer = useMemo(
    () => detectCrossStructureTransfer(step, prevStep, cardsToRender),
    [step, prevStep, cardsToRender]
  );

  // Measure exact source/destination element (or vessel) bounding boxes relative to multi-structure grid
  useEffect(() => {
    if (!crossTransfer) return;
    let rafId = 0;
    const resolveBox = (anchorKey: string, fallbackObjId: string, root: HTMLDivElement, rootRect: DOMRect): CardRectBox | null => {
      const el =
        root.querySelector<HTMLElement>(`[data-el-anchor="${CSS.escape(anchorKey)}"]`) ||
        root.querySelector<HTMLElement>(`[data-el-anchor="${CSS.escape(`${fallbackObjId}:vessel`)}"]`) ||
        cardRefs.current.get(fallbackObjId);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        left: r.left - rootRect.left,
        top: r.top - rootRect.top,
        width: r.width,
        height: r.height,
      };
    };

    const measure = () => {
      const root = gridRef.current;
      if (!root) return;
      const rootRect = root.getBoundingClientRect();
      const sBox = resolveBox(crossTransfer.srcAnchorKey, crossTransfer.srcObjId, root, rootRect);
      const dBox = resolveBox(crossTransfer.dstAnchorKey, crossTransfer.dstObjId, root, rootRect);
      const next: Record<string, CardRectBox> = {};
      if (sBox) next.src = sBox;
      if (dBox) next.dst = dBox;

      setCardBoxes((prev) => {
        const sSame =
          prev.src?.left === next.src?.left &&
          prev.src?.top === next.src?.top &&
          prev.src?.width === next.src?.width &&
          prev.src?.height === next.src?.height;
        const dSame =
          prev.dst?.left === next.dst?.left &&
          prev.dst?.top === next.dst?.top &&
          prev.dst?.width === next.dst?.width &&
          prev.dst?.height === next.dst?.height;
        return sSame && dSame ? prev : next;
      });
    };

    rafId = window.requestAnimationFrame(measure);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => measure()) : null;
    if (ro && gridRef.current) ro.observe(gridRef.current);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [crossTransfer, step.step, cardsToRender.length]);

  const useSideBySideGrid = cardsToRender.length >= 2;
  const resolvedCards = useMemo(() => {
    const entries = cardsToRender.map((obj) => {
      const varNames = getVarNamesForHeapId(step, obj.id);
      const autoLens = resolveDefaultLens(obj, varNames, step);
      const activeLens =
        lensOverrides[obj.id] && lensOverrides[obj.id] !== 'auto'
          ? lensOverrides[obj.id]
          : autoLens;
      return {
        obj,
        varNames,
        activeLens,
        compact: isCompactVerticalCard(obj, activeLens),
      };
    });
    const compactIndices = entries
      .map((e, i) => (e.compact ? i : -1))
      .filter((i) => i >= 0);
    const compactCount = compactIndices.length;

    return entries.map((e, i) => {
      let spanClass = 'lg:col-span-6';
      if (useSideBySideGrid && e.compact) {
        if (compactCount === 1) {
          spanClass = 'lg:col-span-6';
        } else if (compactCount % 3 === 0) {
          spanClass = 'lg:col-span-2';
        } else if (compactCount % 2 === 1 && i === compactIndices[compactCount - 1]) {
          spanClass = 'lg:col-span-6';
        } else {
          spanClass = 'lg:col-span-3';
        }
      }
      return { ...e, spanClass };
    });
  }, [cardsToRender, step, lensOverrides, useSideBySideGrid]);

  const isGcEligibleStep =
    step.frames.length === 0 && (step.event || '').includes('GC Eligible');
  const isCrashUnwoundStep = isGcEligibleStep && (step.event || '').includes('unwound');

  if (cardsToRender.length === 0) {
    return (
      <div className="space-y-4">
        <VariableCardsRow step={step} prevStep={prevStep} />
        <div
          className={`rounded-2xl border p-5 text-center text-xs ${
            isGcEligibleStep
              ? 'border-amber-400/35 bg-amber-950/20 text-amber-200'
              : 'border-white/10 bg-[#070b16]/80 text-slate-400'
          }`}
        >
          {isCrashUnwoundStep
            ? 'Exception Unwound — call stack aborted (0 active refs, no connections).'
            : isGcEligibleStep
            ? 'Execution Complete — main() stack popped (0 active refs, no connections).'
            : 'No arrays or collection heap objects allocated at this step yet — inspect the Variable Cards above or click Next to trace allocations.'}
        </div>
      </div>
    );
  }

  const srcBox = crossTransfer ? cardBoxes.src : undefined;
  const dstBox = crossTransfer ? cardBoxes.dst : undefined;

  let transferGeom: {
    x1: number;
    y1: number;
    cx: number;
    cy: number;
    x2: number;
    y2: number;
  } | null = null;
  if (crossTransfer && srcBox && dstBox) {
    const srcMidX = srcBox.left + srcBox.width / 2;
    const srcMidY = srcBox.top + srcBox.height / 2;
    const dstMidX = dstBox.left + dstBox.width / 2;
    const dstMidY = dstBox.top + dstBox.height / 2;
    const sameRow = Math.abs(srcMidY - dstMidY) < Math.max(srcBox.height, dstBox.height) * 0.7;
    if (sameRow) {
      const leftToRight = srcMidX <= dstMidX;
      const x1 = leftToRight ? srcBox.left + srcBox.width - 2 : srcBox.left + 2;
      const y1 = srcMidY;
      const x2 = leftToRight ? dstBox.left + 2 : dstBox.left + dstBox.width - 2;
      const y2 = dstMidY;
      transferGeom = { x1, y1, cx: (x1 + x2) / 2, cy: Math.min(y1, y2) - 42, x2, y2 };
    } else {
      const topToBottom = srcMidY <= dstMidY;
      const x1 = srcMidX;
      const y1 = topToBottom ? srcBox.top + srcBox.height - 2 : srcBox.top + 2;
      const x2 = dstMidX;
      const y2 = topToBottom ? dstBox.top + 2 : dstBox.top + dstBox.height - 2;
      const dx = x2 - x1;
      transferGeom = {
        x1,
        y1,
        cx: (x1 + x2) / 2 + (Math.abs(dx) < 30 ? 44 : 0),
        cy: (y1 + y2) / 2 - 14,
        x2,
        y2,
      };
    }
  }

  return (
    <div className="space-y-4">
      <VariableCardsRow step={step} prevStep={prevStep} />

      {isGcEligibleStep && (
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/45 text-amber-200 text-xs font-mono">
            <span>
              {isCrashUnwoundStep
                ? 'Exception Unwound — stack aborted; all heap structures below are unreachable (0 connections, GC Eligible)'
                : 'Execution Exited — main() stack popped; all heap structures below are unreachable (0 connections, GC Eligible)'}
            </span>
          </div>
        </div>
      )}

      {/* Verified Cross-Structure Transfer Chip — strictly reflects current line */}
      {crossTransfer && (
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-400/45 text-cyan-200 text-xs font-mono shadow-[0_0_20px_rgba(6,182,212,0.2)]">
            <ArrowRightLeft className="w-3.5 h-3.5 text-amber-300" />
            <span>Moved across structures:</span>
            <strong className="text-white">{crossTransfer.description}</strong>
          </div>
        </div>
      )}

      <div
        ref={gridRef}
        className={`relative ${
          useSideBySideGrid
            ? 'grid grid-cols-1 lg:grid-cols-6 grid-flow-row-dense gap-4 items-start'
            : 'space-y-4'
        }`}
      >
        {/* Cross-Structure Animated Dotted Arrow + Smooth Flying Element Pill */}
        {crossTransfer && transferGeom && (
          <div className="absolute inset-0 pointer-events-none z-20 overflow-visible">
            <svg className="w-full h-full overflow-visible">
              <defs>
                <marker
                  id="cross-transfer-arrow"
                  markerWidth="8"
                  markerHeight="8"
                  refX="6"
                  refY="4"
                  orient="auto"
                >
                  <path d="M0,0 L8,4 L0,8 Z" fill="#22d3ee" />
                </marker>
              </defs>
              <path
                d={`M ${transferGeom.x1} ${transferGeom.y1} Q ${transferGeom.cx} ${transferGeom.cy} ${transferGeom.x2} ${transferGeom.y2}`}
                fill="none"
                stroke="#22d3ee"
                strokeWidth="2.6"
                strokeDasharray="6 4"
                className="animate-dash-flow"
                markerEnd="url(#cross-transfer-arrow)"
              />
            </svg>
            {(() => {
              const arc = sampleQuadBezier(
                transferGeom.x1 - 24,
                transferGeom.y1 - 14,
                transferGeom.cx - 24,
                transferGeom.cy - 14,
                transferGeom.x2 - 24,
                transferGeom.y2 - 14,
                22
              );
              return (
                <motion.div
                  key={`xf-${step.step}-${crossTransfer.srcObjId}-${crossTransfer.dstObjId}`}
                  initial={{
                    x: arc.xs[0],
                    y: arc.ys[0],
                    opacity: 0.95,
                    scale: 1.04,
                  }}
                  animate={{
                    x: arc.xs,
                    y: arc.ys,
                    opacity: 1,
                    scale: arc.xs.map((_, k) =>
                      k === 0 ? 1.04 : k === arc.xs.length - 1 ? 1 : 1.1
                    ),
                  }}
                  transition={{ duration: 0.92, ease: 'linear' }}
                  style={{ ...liquidGlassStyle(step.step, 'changed'), left: 0, top: 0, willChange: 'transform, opacity' }}
                  className="absolute px-2.5 py-1 rounded-lg border font-mono text-[11px] font-extrabold shadow-xl whitespace-nowrap"
                >
                  {crossTransfer.movedValue}
                </motion.div>
              );
            })()}
          </div>
        )}

        {resolvedCards.map(({ obj, varNames, activeLens, spanClass }) => {
          const activeDisplay = displayOverrides[obj.id] ?? globalArrayDisplay;
          const lensOpts = lensOptionsFor(obj);
          const prevObj = prevStep?.heap?.[obj.id];
          const canDisplayBars =
            DISPLAY_SUPPORTS_LINEAR.has(obj.shape) &&
            (activeLens === 'array' || activeLens === 'sliding-window');
          const isTransferSrc = crossTransfer?.srcObjId === obj.id;
          const isTransferDst = crossTransfer?.dstObjId === obj.id;

          return (
            <div
              key={obj.id}
              ref={(el) => {
                if (el) cardRefs.current.set(obj.id, el);
                else cardRefs.current.delete(obj.id);
              }}
              className={`min-w-0 rounded-2xl border backdrop-blur-xl p-4 space-y-3 transition-shadow duration-300 ${
                useSideBySideGrid ? spanClass : ''
              } ${
                isGcEligibleStep
                  ? 'border-dashed border-amber-400/45 bg-[#091124]/55 opacity-85'
                  : isTransferDst
                  ? 'border-emerald-400/55 bg-[#091124]/75 shadow-[0_0_28px_rgba(16,185,129,0.2)]'
                  : isTransferSrc
                  ? 'border-cyan-400/55 bg-[#091124]/75 shadow-[0_0_28px_rgba(6,182,212,0.2)]'
                  : 'border-white/15 bg-[#091124]/65 shadow-[0_12px_36px_rgba(6,182,212,0.08),inset_0_1px_0_rgba(255,255,255,0.08)]'
              }`}
            >
            {/* Header + Structure Lens & Bars/Boxes Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 border border-cyan-400/35 text-cyan-200 text-[11px] font-mono font-bold">
                  {varNames.length > 0 ? varNames.join(', ') : `#${obj.id}`}
                </span>
                <span className="text-xs font-bold text-white font-mono">{obj.type}</span>
                <span className="text-[10px] font-mono text-slate-400">
                  {obj.elemCount} {obj.elemCount === 1 ? 'item' : 'items'}
                </span>
                {isGcEligibleStep && (
                  <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/45 text-[9px] font-mono font-bold text-amber-200">
                    GC ELIGIBLE · 0 REFS
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Boxes | Bars | Bars + Boxes Selector */}
                {canDisplayBars && (
                  <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-white/[0.04] border border-white/10">
                    {(
                      [
                        { id: 'boxes', label: 'Boxes', Icon: Grid3X3 },
                        { id: 'bars', label: 'Bars', Icon: BarChart3 },
                        { id: 'bars-boxes', label: 'Bars + Boxes', Icon: Columns },
                      ] as const
                    ).map(({ id, label, Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onChangeDisplay(obj.id, id)}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-semibold transition-all cursor-pointer ${
                          activeDisplay === id
                            ? 'bg-cyan-600 text-white shadow'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Icon className="w-3 h-3" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Structure View Lens Selector */}
                {lensOpts.length > 1 && (
                  <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-white/[0.04] border border-white/10">
                    {lensOpts.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChangeLens(obj.id, opt.id)}
                        className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-all cursor-pointer ${
                          activeLens === opt.id
                            ? 'bg-indigo-600 text-white shadow'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Body by Active Lens */}
            {(activeLens === 'array' || activeLens === 'sliding-window') && (
              <LinearArrayView
                id={obj.id}
                elements={obj.elements || []}
                prevElements={prevObj?.elements}
                prevStep={prevStep}
                sourceCode={sourceCode}
                step={step}
                varNames={varNames}
                displayMode={activeDisplay}
                lens={activeLens}
              />
            )}

            {activeLens === 'heap-tree' && (
              <div className="space-y-3">
                <BinaryHeapTreeView elements={obj.elements || []} prevElements={prevObj?.elements} />
                <div className="pt-2 border-t border-white/10">
                  <div className="text-[10px] font-mono uppercase text-slate-400 mb-1 flex items-center gap-1">
                    <ListTree className="w-3 h-3" /> Backing Array
                  </div>
                  <LinearArrayView
                    id={obj.id}
                    elements={obj.elements || []}
                    prevElements={prevObj?.elements}
                    prevStep={prevStep}
                    sourceCode={sourceCode}
                    step={step}
                    varNames={varNames}
                    displayMode={activeDisplay}
                    lens="array"
                  />
                </div>
              </div>
            )}

            {activeLens === 'dsu' && <DsuForestView elements={obj.elements || []} />}

            {activeLens === 'stack' && (
              <StackVesselView
                id={obj.id}
                elements={obj.elements || []}
                prevElements={prevObj?.elements}
                stepNum={step.step}
              />
            )}

            {activeLens === 'queue' && (
              <QueueChannelView
                id={obj.id}
                elements={obj.elements || []}
                prevElements={prevObj?.elements}
                stepNum={step.step}
              />
            )}

            {(activeLens === 'dp-table' || activeLens === 'maze' || activeLens === 'adj-matrix') && (
              <Matrix2DView
                rows={obj.rows || []}
                prevRows={prevObj?.rows}
                step={step}
                lens={activeLens}
              />
            )}

            {activeLens === 'map-table' && (
              <div className="overflow-x-auto">
                {obj.shape === 'set' ? (
                  <div className="flex flex-wrap gap-2">
                    {(obj.elements || []).map((el, i) => {
                      const prevSetVals = new Set((prevObj?.elements || []).map(formatVal));
                      const valStr = formatVal(el);
                      const isNew = prevObj !== undefined && !prevSetVals.has(valStr);
                      return (
                        <span
                          key={i}
                          data-el-anchor={`${obj.id}:set:${valStr}`}
                          style={liquidGlassStyle(i, isNew ? 'changed' : 'normal')}
                          className="px-2.5 py-1 rounded-lg border font-mono text-xs transition-all duration-300"
                        >
                          {valStr}
                        </span>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-xs">
                    {(obj.entries || []).length === 0 ? (
                      <div className="text-slate-500 text-[11px]">Empty Map</div>
                    ) : (
                      (obj.entries || []).map((en, i) => {
                        const keyStr = formatVal(en.key);
                        const prevMatch = (prevObj?.entries || []).find(
                          (pe) => formatVal(pe.key) === keyStr
                        );
                        const isUpdated =
                          prevObj !== undefined &&
                          (!prevMatch || formatVal(prevMatch.value) !== formatVal(en.value));
                        return (
                          <div
                            key={i}
                            data-el-anchor={`${obj.id}:map:${keyStr}`}
                            style={isUpdated ? liquidGlassStyle(i, 'changed') : undefined}
                            className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border transition-all duration-300 ${
                              isUpdated ? '' : 'bg-white/[0.03] border-white/10'
                            }`}
                          >
                            <span className="text-cyan-300 font-bold truncate">{keyStr}</span>
                            <span className="text-slate-400">-&gt;</span>
                            <span className="text-emerald-200 font-bold truncate">{formatVal(en.value)}</span>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            )}

            {activeLens === 'graph' && (() => {
              const nodeSet = new Set<string>();
              const rawEdges: { from: string; to: string }[] = [];
              if (obj.shape === 'graph_node') {
                const seen = new Set<string>();
                const queue: string[] = [obj.id];
                while (queue.length > 0 && seen.size < 25) {
                  const cid = queue.shift()!;
                  if (seen.has(cid)) continue;
                  seen.add(cid);
                  const cur: HeapObject | undefined = step.heap[cid];
                  if (!cur) continue;
                  const lbl = String(cur.fields?.val ?? cur.fields?.data ?? `#${cid}`);
                  nodeSet.add(lbl);
                  const nbVal: HeapValue | undefined = cur.fields?.neighbors ?? cur.fields?.children ?? cur.fields?.adj;
                  if (nbVal && isHeapRef(nbVal)) {
                    const listObj: HeapObject | undefined = step.heap[nbVal.$ref];
                    for (const childRef of listObj?.elements || []) {
                      if (isHeapRef(childRef) && step.heap[childRef.$ref]) {
                        const childObj = step.heap[childRef.$ref];
                        const cLbl = String(childObj.fields?.val ?? childObj.fields?.data ?? `#${childRef.$ref}`);
                        nodeSet.add(cLbl);
                        rawEdges.push({ from: lbl, to: cLbl });
                        queue.push(childRef.$ref);
                      }
                    }
                  }
                }
              } else {
                for (const en of obj.entries || []) {
                  const u = formatVal(en.key);
                  nodeSet.add(u);
                  if (en.value && isHeapRef(en.value)) {
                    const listObj = step.heap[en.value.$ref];
                    for (const tgt of listObj?.elements || []) {
                      const v = formatVal(tgt);
                      nodeSet.add(v);
                      rawEdges.push({ from: u, to: v });
                    }
                  }
                }
              }
              const nodes = Array.from(nodeSet);
              const idxMap = new Map(nodes.map((id, i) => [id, i]));
              const edges = rawEdges
                .filter((e) => idxMap.has(e.from) && idxMap.has(e.to))
                .map((e) => ({ u: idxMap.get(e.from)!, v: idxMap.get(e.to)! }));
              return <GraphRingSvg nodeIds={nodes} edges={edges} />;
            })()}

            {activeLens === 'linked-list' && (
              <LinkedListGroupView step={step} rootIds={[obj.id]} />
            )}

            {activeLens === 'binary-tree' && (
              <BinaryTreeSvgView step={step} rootId={obj.id} />
            )}

            {activeLens === 'raw' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-xs">
                {Object.entries(obj.fields || {}).map(([k, v]) => (
                  <div
                    key={k}
                    className="px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 flex items-center justify-between gap-2"
                  >
                    <span className="text-slate-400">{k}</span>
                    <span className="text-sky-300 font-bold truncate">{formatVal(v)}</span>
                  </div>
                ))}
              </div>
            )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
