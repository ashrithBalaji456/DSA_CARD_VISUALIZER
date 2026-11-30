import React, { useState, useEffect } from 'react';
import {
  Layers,
  CheckCircle2,
  CircleDashed,
  Bookmark,
  Search,
  Percent,
  ArrowRight,
  Play,
  Pause,
  SkipBack,
  SkipForward,
} from 'lucide-react';

interface Props {
  totalCount: number;
  solvedCount: number;
  unsolvedCount: number;
  bookmarkedCount: number;
  completionPercentage: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSelectFilter?: (status: 'all' | 'solved' | 'unsolved' | 'bookmarked') => void;
  onBrowseProblems?: () => void;
  onTryVisualizer?: (url?: string) => void;
}

export const Hero: React.FC<Props> = ({
  totalCount,
  solvedCount,
  unsolvedCount,
  bookmarkedCount,
  completionPercentage,
  searchQuery,
  onSearchChange,
  onSelectFilter,
  onBrowseProblems,
  onTryVisualizer,
}) => {
  // Interactive multi-DSA visualizer simulation inside monitor screen (loops BST -> Linked List -> Stack -> Array -> HashMap -> 2D Matrix -> BST)
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlayingTree, setIsPlayingTree] = useState(true);

  type DemoMode = 'bst' | 'linkedlist' | 'stack' | 'array' | 'hashmap' | 'matrix';
  interface DemoStep {
    mode: DemoMode;
    title: string;
    badge: string;
    line: number;
    label: string;
    activeNode?: number;
    path?: number[];
    llNodes?: number[];
    llActive?: number;
    llNewIdx?: number;
    stackItems?: number[];
    stackHighlight?: 'push' | 'pop';
    arrItems?: number[];
    arrL?: number;
    arrR?: number;
    arrCrossed?: boolean;
    hashRows?: { idx: number; key: string; val: number }[];
    hashActive?: number;
    matrixVisited?: [number, number][];
    matrixCurrent?: [number, number];
  }

  const searchSteps: DemoStep[] = [
    // 1. BST Search (Full root -> left -> right -> match)
    { mode: 'bst', title: 'BST Search Visualizer', badge: 'Target = 6', activeNode: 8, path: [8], line: 2, label: 'BST: root = 8, 6 < 8 (Go Left)' },
    { mode: 'bst', title: 'BST Search Visualizer', badge: 'Target = 6', activeNode: 3, path: [8, 3], line: 5, label: 'BST: node = 3, 6 > 3 (Go Right)' },
    { mode: 'bst', title: 'BST Search Visualizer', badge: 'Target = 6', activeNode: 6, path: [8, 3, 6], line: 3, label: 'BST: Match Found at node 6 ✓' },

    // 2. Linked List (Traverse + Insert Middle + Traverse Tail + Append End)
    { mode: 'linkedlist', title: 'Linked List Visualizer', badge: 'Insert Mid & End', llNodes: [2, 5, 9], llActive: 0, line: 1, label: 'List: Start at head(2) → next' },
    { mode: 'linkedlist', title: 'Linked List Visualizer', badge: 'Insert Mid & End', llNodes: [2, 5, 9], llActive: 1, line: 2, label: 'List: At node(5), insert 7 in middle' },
    { mode: 'linkedlist', title: 'Linked List Visualizer', badge: 'Insert Mid & End', llNodes: [2, 5, 7, 9], llActive: 2, llNewIdx: 2, line: 3, label: 'List: Inserted 7 in middle ✓' },
    { mode: 'linkedlist', title: 'Linked List Visualizer', badge: 'Insert Mid & End', llNodes: [2, 5, 7, 9], llActive: 3, line: 5, label: 'List: Traverse to tail(9), append 12' },
    { mode: 'linkedlist', title: 'Linked List Visualizer', badge: 'Insert Mid & End', llNodes: [2, 5, 7, 9, 12], llActive: 4, llNewIdx: 4, line: 3, label: 'List: Appended 12 at end ✓' },

    // 3. Stack (Full Push 10, 24, 42 -> Pop until empty)
    { mode: 'stack', title: 'Stack LIFO Visualizer', badge: 'Push / Pop', stackItems: [10], stackHighlight: 'push', line: 2, label: 'Stack: push(10) → top = 10' },
    { mode: 'stack', title: 'Stack LIFO Visualizer', badge: 'Push / Pop', stackItems: [10, 24], stackHighlight: 'push', line: 2, label: 'Stack: push(24) → top = 24' },
    { mode: 'stack', title: 'Stack LIFO Visualizer', badge: 'Push / Pop', stackItems: [10, 24, 42], stackHighlight: 'push', line: 3, label: 'Stack: push(42) → top = 42' },
    { mode: 'stack', title: 'Stack LIFO Visualizer', badge: 'Push / Pop', stackItems: [10, 24], stackHighlight: 'pop', line: 5, label: 'Stack: pop() → 42 (top = 24)' },
    { mode: 'stack', title: 'Stack LIFO Visualizer', badge: 'Push / Pop', stackItems: [10], stackHighlight: 'pop', line: 5, label: 'Stack: pop() → 24 (top = 10)' },
    { mode: 'stack', title: 'Stack LIFO Visualizer', badge: 'Push / Pop', stackItems: [], stackHighlight: 'pop', line: 3, label: 'Stack: pop() → 10 (Empty ✓)' },

    // 4. Array Two Pointers (Full Reverse till L > R)
    { mode: 'array', title: 'Array Two-Pointer Visualizer', badge: 'While L <= R', arrItems: [2, 4, 5, 7, 11], arrL: 0, arrR: 4, line: 2, label: 'Array: L=0, R=4 → swap(2, 11)' },
    { mode: 'array', title: 'Array Two-Pointer Visualizer', badge: 'While L <= R', arrItems: [11, 4, 5, 7, 2], arrL: 1, arrR: 3, line: 5, label: 'Array: L=1, R=3 → swap(4, 7)' },
    { mode: 'array', title: 'Array Two-Pointer Visualizer', badge: 'While L <= R', arrItems: [11, 7, 5, 4, 2], arrL: 2, arrR: 2, line: 2, label: 'Array: L=2, R=2 → mid(5), L++, R--' },
    { mode: 'array', title: 'Array Two-Pointer Visualizer', badge: 'L > R Done', arrItems: [11, 7, 5, 4, 2], arrL: 3, arrR: 1, arrCrossed: true, line: 3, label: 'Array: L=3 > R=1 → Reversed ✓' },

    // 5. HashMap (Full Put, Update, Get)
    { mode: 'hashmap', title: 'HashMap Lookup Visualizer', badge: 'O(1) Map', hashRows: [{ idx: 0, key: '"a"', val: 3 }], hashActive: 0, line: 2, label: 'HashMap: put("a", 3) → bucket[0]' },
    { mode: 'hashmap', title: 'HashMap Lookup Visualizer', badge: 'O(1) Map', hashRows: [{ idx: 0, key: '"a"', val: 3 }, { idx: 1, key: '"b"', val: 7 }], hashActive: 1, line: 2, label: 'HashMap: put("b", 7) → bucket[1]' },
    { mode: 'hashmap', title: 'HashMap Lookup Visualizer', badge: 'O(1) Map', hashRows: [{ idx: 0, key: '"a"', val: 3 }, { idx: 1, key: '"b"', val: 7 }, { idx: 2, key: '"c"', val: 12 }], hashActive: 2, line: 2, label: 'HashMap: put("c", 12) → bucket[2]' },
    { mode: 'hashmap', title: 'HashMap Lookup Visualizer', badge: 'O(1) Map', hashRows: [{ idx: 0, key: '"a"', val: 3 }, { idx: 1, key: '"b"', val: 9 }, { idx: 2, key: '"c"', val: 12 }], hashActive: 1, line: 5, label: 'HashMap: put("b", 9) → updated' },
    { mode: 'hashmap', title: 'HashMap Lookup Visualizer', badge: 'O(1) Map', hashRows: [{ idx: 0, key: '"a"', val: 3 }, { idx: 1, key: '"b"', val: 9 }, { idx: 2, key: '"c"', val: 12 }], hashActive: 2, line: 3, label: 'HashMap: get("c") → Hit 12 ✓' },

    // 6. 2D Matrix (Full 3x3 Spiral Traversal -> loops back to BST)
    { mode: 'matrix', title: '2D Matrix Spiral Visualizer', badge: '3×3 Spiral', matrixVisited: [[0, 0], [0, 1], [0, 2]], matrixCurrent: [0, 2], line: 2, label: '2D Matrix: Top row [1 → 2 → 3]' },
    { mode: 'matrix', title: '2D Matrix Spiral Visualizer', badge: '3×3 Spiral', matrixVisited: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], matrixCurrent: [2, 2], line: 5, label: '2D Matrix: Right col [6 → 9]' },
    { mode: 'matrix', title: '2D Matrix Spiral Visualizer', badge: '3×3 Spiral', matrixVisited: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0]], matrixCurrent: [2, 0], line: 2, label: '2D Matrix: Bottom row [8 → 7]' },
    { mode: 'matrix', title: '2D Matrix Spiral Visualizer', badge: '3×3 Spiral', matrixVisited: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0], [1, 0]], matrixCurrent: [1, 0], line: 5, label: '2D Matrix: Left col [4]' },
    { mode: 'matrix', title: '2D Matrix Spiral Visualizer', badge: '9/9 Done', matrixVisited: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0], [1, 0], [1, 1]], matrixCurrent: [1, 1], line: 3, label: '2D Matrix: Center (1,1)=5 ✓ → BST ↺' },
  ];

  useEffect(() => {
    if (!isPlayingTree) return;
    const timer = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % searchSteps.length);
    }, 1250);
    return () => clearInterval(timer);
  }, [isPlayingTree, searchSteps.length]);

  const stepInfo = searchSteps[currentStep];

  return (
    <section className="relative pt-6 sm:pt-10 pb-8 px-4 sm:px-6 lg:px-8 xl:px-12 max-w-[1720px] mx-auto overflow-hidden">
      {/* Dynamic Background Neon Waves & Lighting */}
      <div className="absolute top-10 left-10 w-[550px] h-[350px] bg-gradient-to-tr from-blue-600/15 via-indigo-600/15 to-transparent blur-[140px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-1/4 right-5 w-[500px] h-[380px] bg-gradient-to-bl from-purple-600/18 via-fuchsia-600/12 to-transparent blur-[140px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-1/2 left-1/3 w-[300px] h-[200px] bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none -z-10" />

      {/* TOP HERO BANNER: 2-COLUMN LAYOUT (HEADLINE & BUTTONS on Left, 3D LAPTOP on Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center mb-12 sm:mb-16">
        
        {/* Left Column: Headline, Subtitle, and CTAs */}
        <div className="lg:col-span-6 xl:col-span-7 flex flex-col items-start text-left">
          {/* Main Headline matching reference */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[46px] xl:text-[52px] font-extrabold tracking-tight text-white leading-[1.15] mb-4">
            Master <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300 drop-shadow-[0_0_30px_rgba(99,102,241,0.45)]">DSA</span> with
            <br />
            <span className="text-white">Interactive Cards &amp; Visualizations</span>
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base text-slate-300/90 leading-relaxed font-normal max-w-xl mb-7">
            A curated, interactive DSA library to practice, visualize algorithms, and track your progress — all in one place.
          </p>

          {/* Action Buttons Row */}
          <div className="flex flex-wrap items-center gap-3.5">
            {/* Primary Button: Browse Problems */}
            <button
              onClick={() => onBrowseProblems?.()}
              className="group flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 hover:from-indigo-400 hover:to-violet-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/35 hover:shadow-indigo-500/50 transition-all cursor-pointer active:scale-95 select-none"
            >
              <span>Browse Problems</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            {/* Secondary Button: Try Visualizer */}
            <button
              onClick={() => onTryVisualizer?.('/visualizers/count_number_of_nice_subarrays_visualizer.html')}
              className="flex items-center gap-2.5 px-5 py-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/15 hover:border-cyan-400/50 text-white text-sm font-medium backdrop-blur-xl shadow-md transition-all cursor-pointer active:scale-95 group select-none"
              title="Launch interactive algorithm visualizer"
            >
              <div className="w-5 h-5 rounded-full bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-400 group-hover:scale-110 group-hover:bg-cyan-500/30 transition-all">
                <Play className="w-2.5 h-2.5 fill-cyan-400 ml-0.5" />
              </div>
              <span>Try Visualizer</span>
            </button>
          </div>
        </div>

        {/* Right Column: Sleek 3D Glowing Laptop with Interactive Tree Visualizer */}
        <div className="lg:col-span-6 xl:col-span-5 flex justify-center lg:justify-end relative">
          {/* Ambient Glow behind Laptop */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-indigo-500/20 to-purple-500/20 rounded-3xl blur-2xl transform -rotate-2 scale-95 pointer-events-none" />

          {/* Laptop Container with gentle perspective styling */}
          <div className="relative w-full max-w-[540px] group select-none">
            
            {/* Laptop Screen Bezel */}
            <div className="relative rounded-2xl bg-gradient-to-b from-[#161d31] via-[#0d1424] to-[#0a0f1d] p-3 sm:p-3.5 border border-indigo-400/30 shadow-[0_15px_45px_-10px_rgba(99,102,241,0.35)] backdrop-blur-2xl">
              
              {/* Webcam dot */}
              <div className="w-1.5 h-1.5 rounded-full bg-slate-700 mx-auto mb-2 ring-1 ring-white/10" />

              {/* Inside Screen Glass */}
              <div className="relative rounded-xl bg-[#070b15] border border-white/10 p-3 sm:p-4 overflow-hidden flex flex-col justify-between min-h-[260px] sm:min-h-[285px] shadow-inner">
                
                {/* Top Window Navigation Bar */}
                <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.08] text-[10px]">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block shrink-0" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block shrink-0" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block shrink-0" />
                    <span className="text-slate-300 font-mono text-[11px] ml-2 font-medium truncate">{stepInfo.title}</span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 shrink-0">
                    {stepInfo.badge}
                  </span>
                </div>

                {/* Screen Center: Left Code Snapshot & Right Interactive BST */}
                <div className="grid grid-cols-12 gap-2 items-center my-auto py-2">
                  
                  {/* Left sub-panel: Visual code lines */}
                  <div className="col-span-5 flex flex-col gap-1.5 font-mono text-[10px] sm:text-[11px] text-slate-400 pl-1">
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400/60" />
                      <div className={`h-2 rounded ${stepInfo.line === 1 ? 'w-16 bg-cyan-400' : 'w-12 bg-slate-700/80'}`} />
                    </div>
                    <div className={`px-1.5 py-0.5 rounded border transition-all ${
                      stepInfo.line === 2 ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200' : 'border-transparent'
                    }`}>
                      <div className="h-2 w-20 bg-indigo-400/70 rounded" />
                    </div>
                    <div className={`px-1.5 py-0.5 rounded border transition-all ${
                      stepInfo.line === 3 ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200' : 'border-transparent'
                    }`}>
                      <div className="h-2 w-14 bg-emerald-400/70 rounded" />
                    </div>
                    <div className={`px-1.5 py-0.5 rounded border transition-all ${
                      stepInfo.line === 5 ? 'bg-purple-500/20 border-purple-400/50 text-purple-200' : 'border-transparent'
                    }`}>
                      <div className="h-2 w-16 bg-purple-400/70 rounded" />
                    </div>
                    <div className="h-2 w-10 bg-slate-700/60 rounded" />
                  </div>

                  {/* Right sub-panel: Multi-DSA Live Visualizer (BST -> Linked List -> Stack -> Array -> HashMap -> 2D Matrix -> BST) */}
                  <div className="col-span-7 flex justify-center items-center relative min-h-[144px]">
                    {stepInfo.mode === 'bst' && (
                      <svg className="w-full h-36 max-w-[210px] overflow-visible" viewBox="0 0 210 140">
                        <defs>
                          <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
                            <feGaussianBlur stdDeviation="2.5" result="blur" />
                            <feMerge>
                              <feMergeNode in="blur" />
                              <feMergeNode in="SourceGraphic" />
                            </feMerge>
                          </filter>
                        </defs>
                        <line x1="105" y1="20" x2="55" y2="65" stroke={stepInfo.path?.includes(3) ? '#38bdf8' : '#334155'} strokeWidth={stepInfo.path?.includes(3) ? '2.5' : '1.5'} filter={stepInfo.path?.includes(3) ? 'url(#neonGlow)' : undefined} className="transition-all duration-300" />
                        <line x1="105" y1="20" x2="155" y2="65" stroke="#334155" strokeWidth="1.5" />
                        <line x1="55" y1="65" x2="25" y2="115" stroke="#334155" strokeWidth="1.5" />
                        <line x1="55" y1="65" x2="85" y2="115" stroke={stepInfo.path?.includes(6) ? '#34d399' : '#334155'} strokeWidth={stepInfo.path?.includes(6) ? '2.5' : '1.5'} filter={stepInfo.path?.includes(6) ? 'url(#neonGlow)' : undefined} className="transition-all duration-300" />
                        <line x1="155" y1="65" x2="185" y2="115" stroke="#334155" strokeWidth="1.5" />

                        <g className="cursor-pointer" onClick={() => setCurrentStep(0)}>
                          <circle cx="105" cy="20" r="14" className={`transition-all duration-300 ${stepInfo.activeNode === 8 ? 'fill-indigo-600 stroke-cyan-300' : 'fill-indigo-900/80 stroke-indigo-400/50'}`} strokeWidth="2" />
                          <text x="105" y="24" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold" fontFamily="monospace">8</text>
                        </g>
                        <g className="cursor-pointer" onClick={() => setCurrentStep(1)}>
                          <circle cx="55" cy="65" r="13" className={`transition-all duration-300 ${stepInfo.activeNode === 3 ? 'fill-purple-600 stroke-cyan-300' : 'fill-purple-900/80 stroke-purple-400/50'}`} strokeWidth="2" />
                          <text x="55" y="69" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="bold" fontFamily="monospace">3</text>
                        </g>
                        <g>
                          <circle cx="155" cy="65" r="13" fill="rgba(30, 58, 138, 0.7)" stroke="rgba(56, 189, 248, 0.4)" strokeWidth="2" />
                          <text x="155" y="69" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="bold" fontFamily="monospace">10</text>
                        </g>
                        <g>
                          <circle cx="25" cy="115" r="11" fill="rgba(88, 28, 135, 0.7)" stroke="rgba(192, 132, 252, 0.4)" strokeWidth="1.5" />
                          <text x="25" y="119" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="bold" fontFamily="monospace">1</text>
                        </g>
                        <g className="cursor-pointer" onClick={() => setCurrentStep(2)}>
                          <circle cx="85" cy="115" r="12" className={`transition-all duration-300 ${stepInfo.activeNode === 6 ? 'fill-emerald-600 stroke-emerald-300' : 'fill-blue-900/70 stroke-blue-400/40'}`} strokeWidth="2" />
                          <text x="85" y="119" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="bold" fontFamily="monospace">6</text>
                        </g>
                        <g>
                          <circle cx="185" cy="115" r="11" fill="rgba(14, 116, 144, 0.7)" stroke="rgba(34, 211, 238, 0.4)" strokeWidth="1.5" />
                          <text x="185" y="119" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="bold" fontFamily="monospace">14</text>
                        </g>
                      </svg>
                    )}

                    {stepInfo.mode === 'linkedlist' && (
                      <div className="flex items-center justify-center gap-1 w-full px-1">
                        {(stepInfo.llNodes || []).map((val, idx, arr) => {
                          const active = stepInfo.llActive === idx;
                          const isNew = stepInfo.llNewIdx === idx;
                          return (
                            <React.Fragment key={`${val}-${idx}`}>
                              <div className={`flex flex-col items-center transition-all duration-300 ${active ? 'scale-110' : 'opacity-80'}`}>
                                <div className={`w-8 h-8 rounded-lg border flex items-center justify-center font-mono text-[11px] font-bold ${
                                  isNew
                                    ? 'bg-emerald-600/85 border-emerald-300 text-white shadow-[0_0_14px_rgba(52,211,153,0.65)]'
                                    : active
                                      ? 'bg-cyan-600/75 border-cyan-300 text-white shadow-[0_0_12px_rgba(56,189,248,0.5)]'
                                      : 'bg-indigo-950/80 border-indigo-400/40 text-slate-200'
                                }`}>
                                  {val}
                                </div>
                                <span className={`text-[7.5px] font-mono mt-1 ${isNew ? 'text-emerald-300 font-bold' : 'text-slate-400'}`}>
                                  {isNew ? 'new!' : idx === 0 ? 'head' : idx === arr.length - 1 ? 'tail' : `n${idx}`}
                                </span>
                              </div>
                              {idx < arr.length - 1 && (
                                <span className={`font-mono text-[11px] mb-3 ${active ? 'text-cyan-300' : 'text-slate-600'}`}>→</span>
                              )}
                            </React.Fragment>
                          );
                        })}
                        <span className="font-mono text-[9px] text-slate-500 mb-3 ml-0.5">→∅</span>
                      </div>
                    )}

                    {stepInfo.mode === 'stack' && (
                      <div className="flex flex-col items-center justify-end w-full h-32">
                        <div className="w-24 border-x-2 border-b-2 border-indigo-400/50 rounded-b-xl px-2 pb-2 pt-3 flex flex-col-reverse gap-1.5 bg-indigo-950/20 min-h-[104px]">
                          {(stepInfo.stackItems || []).length === 0 ? (
                            <span className="m-auto font-mono text-[9px] text-slate-500 uppercase tracking-wider">empty</span>
                          ) : (
                            (stepInfo.stackItems || []).map((val, idx, arr) => {
                              const isTop = idx === arr.length - 1;
                              return (
                                <div
                                  key={`${val}-${idx}`}
                                  className={`h-6 rounded-md border flex items-center justify-between px-2 font-mono text-[11px] font-bold transition-all duration-300 ${
                                    isTop
                                      ? stepInfo.stackHighlight === 'pop'
                                        ? 'bg-amber-500/30 border-amber-300 text-amber-100 shadow-[0_0_10px_rgba(251,191,36,0.4)]'
                                        : 'bg-emerald-500/35 border-emerald-300 text-white shadow-[0_0_12px_rgba(52,211,153,0.45)]'
                                      : 'bg-slate-800/80 border-slate-600/60 text-slate-300'
                                  }`}
                                >
                                  <span>{val}</span>
                                  {isTop && <span className="text-[8px] uppercase tracking-wider text-cyan-200">top</span>}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}

                    {stepInfo.mode === 'array' && (
                      <div className="flex flex-col items-center gap-2 w-full">
                        <div className="flex items-center justify-center gap-1.5 w-full">
                          {(stepInfo.arrItems || []).map((val, idx) => {
                            const isL = stepInfo.arrL === idx;
                            const isR = stepInfo.arrR === idx;
                            const done = stepInfo.arrCrossed;
                            return (
                              <div key={idx} className="flex flex-col items-center gap-1">
                                <div className={`w-8 h-9 rounded-lg border flex items-center justify-center font-mono text-xs font-bold transition-all duration-300 ${
                                  done
                                    ? 'bg-emerald-600/75 border-emerald-300 text-white shadow-[0_0_10px_rgba(52,211,153,0.45)]'
                                    : isL || isR
                                      ? 'bg-cyan-600/70 border-cyan-300 text-white scale-105 shadow-[0_0_10px_rgba(56,189,248,0.45)]'
                                      : 'bg-slate-800/80 border-slate-600/60 text-slate-300'
                                }`}>
                                  {val}
                                </div>
                                <span className={`text-[8.5px] font-mono font-bold h-3 ${
                                  isL && isR ? 'text-emerald-300' : isL ? 'text-cyan-300' : isR ? 'text-purple-300' : 'text-slate-600'
                                }`}>
                                  {isL && isR ? 'L,R' : isL ? 'L' : isR ? 'R' : idx}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                        {stepInfo.arrCrossed && (
                          <span className="text-[9px] font-mono text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 px-2 py-0.5 rounded-full">
                            L &gt; R → Loop Terminated ✓
                          </span>
                        )}
                      </div>
                    )}

                    {stepInfo.mode === 'hashmap' && (
                      <div className="flex flex-col gap-1.5 w-full max-w-[190px] font-mono text-[10px]">
                        {(stepInfo.hashRows || []).map((row) => {
                          const active = stepInfo.hashActive === row.idx;
                          return (
                            <div
                              key={row.idx}
                              className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border transition-all duration-300 ${
                                active
                                  ? 'bg-emerald-500/25 border-emerald-300 text-white shadow-[0_0_12px_rgba(52,211,153,0.4)]'
                                  : 'bg-slate-900/80 border-white/10 text-slate-300'
                              }`}
                            >
                              <span className="text-slate-400">[{row.idx}]</span>
                              <span className="text-cyan-300">{row.key}</span>
                              <span className="text-slate-500">→</span>
                              <span className="font-bold text-amber-300">{row.val}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {stepInfo.mode === 'matrix' && (
                      <div className="grid grid-cols-3 gap-1.5 p-2 rounded-xl bg-slate-900/70 border border-white/10">
                        {[
                          [1, 2, 3],
                          [4, 5, 6],
                          [7, 8, 9],
                        ].map((row, r) =>
                          row.map((val, c) => {
                            const isVisited = stepInfo.matrixVisited?.some(([mr, mc]) => mr === r && mc === c);
                            const isCurr = stepInfo.matrixCurrent?.[0] === r && stepInfo.matrixCurrent?.[1] === c;
                            return (
                              <div
                                key={`${r}-${c}`}
                                className={`w-8 h-8 rounded-lg border flex items-center justify-center font-mono text-xs font-bold transition-all duration-300 ${
                                  isCurr
                                    ? 'bg-emerald-500/50 border-emerald-300 text-white shadow-[0_0_12px_rgba(52,211,153,0.6)] scale-105'
                                    : isVisited
                                      ? 'bg-cyan-500/30 border-cyan-400/70 text-cyan-100'
                                      : 'bg-slate-800/70 border-slate-700/80 text-slate-500'
                                }`}
                              >
                                {val}
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Media Controls Bar matching image */}
                <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-mono truncate max-w-[200px]">
                    {stepInfo.label}
                  </span>

                  {/* Playback step pills */}
                  <div className="flex items-center gap-1.5 bg-white/[0.06] border border-white/10 rounded-lg p-1">
                    <button
                      onClick={() => setCurrentStep((prev) => (prev - 1 + searchSteps.length) % searchSteps.length)}
                      className="p-1 rounded text-slate-400 hover:text-white transition-colors cursor-pointer"
                      title="Previous Step"
                    >
                      <SkipBack className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => setIsPlayingTree(!isPlayingTree)}
                      className="p-1 px-1.5 rounded bg-indigo-600/80 text-white hover:bg-indigo-500 transition-colors cursor-pointer"
                      title={isPlayingTree ? 'Pause' : 'Play'}
                    >
                      {isPlayingTree ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-white" />}
                    </button>
                    <button
                      onClick={() => setCurrentStep((prev) => (prev + 1) % searchSteps.length)}
                      className="p-1 rounded text-slate-400 hover:text-white transition-colors cursor-pointer"
                      title="Next Step"
                    >
                      <SkipForward className="w-3 h-3" />
                    </button>
                  </div>
                </div>

              </div>
            </div>

            {/* Monitor Proper Curved-Edge Stand */}
            <div className="relative flex justify-center -mt-px pointer-events-none">
              <svg className="w-40 h-9 overflow-visible drop-shadow-[0_10px_18px_rgba(2,6,23,0.85)]" viewBox="0 0 180 40" fill="none">
                <defs>
                  <linearGradient id="standBodyGrad" x1="90" y1="0" x2="90" y2="40" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#0f172a" />
                    <stop offset="48%" stopColor="#1e293b" />
                    <stop offset="82%" stopColor="#2b395c" />
                    <stop offset="100%" stopColor="#121a2f" />
                  </linearGradient>
                  <linearGradient id="standRimGrad" x1="18" y1="30" x2="162" y2="30" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="rgba(148,163,184,0.12)" />
                    <stop offset="50%" stopColor="rgba(199,210,254,0.45)" />
                    <stop offset="100%" stopColor="rgba(148,163,184,0.12)" />
                  </linearGradient>
                </defs>
                {/* Continuous curved-edge neck flaring smoothly into rounded base */}
                <path
                  d="M 68 0 L 112 0 C 112 17, 120 23, 148 26 C 157 27, 162 30, 162 33.5 C 162 36.8, 156 38.5, 144 38.5 L 36 38.5 C 24 38.5, 18 36.8, 18 33.5 C 18 30, 23 27, 32 26 C 60 23, 68 17, 68 0 Z"
                  fill="url(#standBodyGrad)"
                  stroke="url(#standRimGrad)"
                  strokeWidth="1.2"
                />
                {/* Subtle specular edge highlight along base */}
                <path
                  d="M 28 33.5 Q 90 35.5 152 33.5"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="1"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* Monitor Underglow Reflection */}
            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-40 h-4 bg-indigo-500/25 blur-xl rounded-full pointer-events-none" />
            <div className="absolute -bottom-4 left-10 w-28 h-5 bg-cyan-400/15 blur-xl rounded-full pointer-events-none" />
            <div className="absolute -bottom-4 right-10 w-28 h-5 bg-purple-500/20 blur-xl rounded-full pointer-events-none" />
          </div>
        </div>

      </div>

      {/* GLOBAL SEARCH BAR */}
      <div className="w-full max-w-4xl lg:max-w-5xl mx-auto mb-10">
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500/30 to-violet-500/30 rounded-2xl blur-sm opacity-60 group-hover:opacity-100 transition duration-300" />
          <div className="relative flex items-center bg-[#101727]/90 border border-white/15 rounded-xl shadow-2xl backdrop-blur-xl px-4 py-3.5 transition-all focus-within:border-indigo-400/80">
            <Search className="w-5 h-5 text-indigo-400 shrink-0 mr-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search problems by name, topic, #number, or date (e.g. Nov 24, Sliding Window)..."
              className="w-full bg-transparent text-sm sm:text-base text-white placeholder-slate-400 outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded bg-white/5 border border-white/10 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* STATS CARDS ROW */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4 w-full mx-auto">
        {/* Total Problems */}
        <div
          onClick={() => onSelectFilter && onSelectFilter('all')}
          className="cursor-pointer active:scale-95 select-none glass-card rounded-2xl p-4 flex flex-col justify-between group hover:border-indigo-500/40 transition-all"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Total Problems</span>
            <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
              <Layers className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white font-mono">{totalCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">Curated in library</div>
        </div>

        {/* Solved Problems */}
        <div
          onClick={() => onSelectFilter && onSelectFilter('solved')}
          className="cursor-pointer active:scale-95 select-none glass-card rounded-2xl p-4 flex flex-col justify-between group hover:border-emerald-500/40 transition-all"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Solved</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-400 font-mono">{solvedCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">Completed problems</div>
        </div>

        {/* Unsolved Problems */}
        <div
          onClick={() => onSelectFilter && onSelectFilter('unsolved')}
          className="cursor-pointer active:scale-95 select-none glass-card rounded-2xl p-4 flex flex-col justify-between group hover:border-amber-500/40 transition-all"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Remaining</span>
            <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
              <CircleDashed className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-amber-400 font-mono">{unsolvedCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">Needs solution</div>
        </div>

        {/* Bookmarked Problems */}
        <div
          onClick={() => onSelectFilter && onSelectFilter('bookmarked')}
          className="cursor-pointer active:scale-95 select-none glass-card rounded-2xl p-4 flex flex-col justify-between group hover:border-purple-500/40 transition-all"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Bookmarked</span>
            <div className="w-7 h-7 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
              <Bookmark className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-purple-400 font-mono">{bookmarkedCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">Saved for revision</div>
        </div>

        {/* Completion % */}
        <div className="col-span-2 sm:col-span-1 glass-card rounded-2xl p-4 flex flex-col justify-between group hover:border-sky-500/40 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Completion</span>
            <div className="w-7 h-7 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 group-hover:scale-110 transition-transform">
              <Percent className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-sky-400 font-mono">{completionPercentage}%</div>
          {/* Progress bar */}
          <div className="w-full bg-white/10 rounded-full h-1.5 mt-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-sky-400 to-indigo-500 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
