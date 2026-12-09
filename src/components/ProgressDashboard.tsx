import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  CircleDashed,
  Download,
  Upload,
  RotateCcw,
  Trophy,
  Layers,
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Code2,
  Database,
} from 'lucide-react';
import { exportUserData, importUserData } from '../utils/storage';
import { RadarWebChart, DonutPieChart } from './AnalyticsCharts';
import {
  UNIFIED_CATEGORIES,
  UNIFIED_CATALOG_TOTAL_ITEMS,
  UNIFIED_DIFFICULTY_TOTALS,
} from '../data/unifiedCatalogSummary';

const UNIQUE_CATEGORY_COLORS: Record<string, string> = {
  arrays: '#38bdf8',
  strings: '#a855f7',
  hashing: '#ec4899',
  'two-pointers': '#06b6d4',
  'sliding-window': '#10b981',
  'binary-search': '#6366f1',
  sorting: '#f59e0b',
  'linked-lists': '#14b8a6',
  stacks: '#f97316',
  queues: '#84cc16',
  trees: '#22c55e',
  'binary-search-trees': '#34d399',
  graphs: '#3b82f6',
  'dynamic-programming': '#8b5cf6',
  greedy: '#eab308',
  backtracking: '#f43f5e',
  heaps: '#d946ef',
  tries: '#2dd4bf',
  'bit-manipulation': '#c084fc',
  math: '#fb7185',
  'sql-databases': '#0ea5e9',
  'online-assessments': '#facc15',
};

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export interface UnifiedCodingTrack {
  id: 'problems' | 'infosys' | 'companies' | 'oa' | 'sql';
  label: string;
  subtitle: string;
  solved: number;
  total: number;
  percentage: number;
  barClass: string;
  badgeClass: string;
  targetTab: 'problems' | 'infosys' | 'companies' | 'sql';
}

export interface UnifiedCodingStats {
  totalSolved: number;
  totalItems: number;
  completionPercentage: number;
  tracks: UnifiedCodingTrack[];
  infosysPlanSolved: number;
  infosysPlanTotal: number;
}

interface Props {
  solvedIds: Set<string>;
  sqlCompletedIds: Set<string>;
  unifiedStats?: UnifiedCodingStats;
  onSelectTab?: (tab: 'problems' | 'infosys' | 'companies' | 'sql') => void;
  onResetProgress: () => void;
  onSelectCategory: (catId: string) => void;
  onRefreshData: () => void;
}

interface UnifiedCatalogData {
  categories: string[];
  items: Record<string, [number, number[]]>;
}

let cachedCatalogData: UnifiedCatalogData | null = null;

function formatPctLabel(solved: number, total: number): string {
  if (solved <= 0 || total <= 0) return '0%';
  const raw = (solved / total) * 100;
  if (raw < 1) return `${Math.max(0.01, raw).toFixed(2)}%`;
  return `${Math.min(100, Math.round(raw))}%`;
}

function visualPctWidth(solved: number, total: number): number {
  if (solved <= 0 || total <= 0) return 0;
  const raw = (solved / total) * 100;
  return Math.min(100, Math.max(1.5, raw));
}

const TRACK_ICONS: Record<UnifiedCodingTrack['id'], React.ElementType> = {
  problems: BookOpen,
  infosys: Briefcase,
  companies: Building2,
  oa: Code2,
  sql: Database,
};

export const ProgressDashboard: React.FC<Props> = ({
  solvedIds,
  sqlCompletedIds,
  unifiedStats,
  onSelectTab,
  onResetProgress,
  onSelectCategory,
  onRefreshData,
}) => {
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [catalogData, setCatalogData] = useState<UnifiedCatalogData | null>(cachedCatalogData);

  useEffect(() => {
    if (cachedCatalogData) return;
    let cancelled = false;
    fetch('/data/unified-coding-catalog.json')
      .then((res) => (res.ok ? (res.json() as Promise<UnifiedCatalogData>) : null))
      .then((data) => {
        if (!cancelled && data) {
          cachedCatalogData = data;
          setCatalogData(data);
        }
      })
      .catch(() => {
        // Fallback to static totals if catalog metadata fails to load
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const unifiedAnalytics = useMemo(() => {
    const diffSolved = { Easy: 0, Medium: 0, Hard: 0, PracticeModule: 0 };
    const catSolved = new Array<number>(UNIFIED_CATEGORIES.length).fill(0);

    if (catalogData) {
      for (const id of solvedIds) {
        const entry = catalogData.items[id];
        if (!entry) continue;
        const [diffCode, catIdxs] = entry;
        if (diffCode === 0) diffSolved.Easy++;
        else if (diffCode === 1) diffSolved.Medium++;
        else if (diffCode === 2) diffSolved.Hard++;
        else diffSolved.PracticeModule++;
        for (const ci of catIdxs) {
          if (ci >= 0 && ci < catSolved.length) catSolved[ci]++;
        }
      }
      for (const slug of sqlCompletedIds) {
        const entry = catalogData.items[`sql:${slug}`];
        if (!entry) continue;
        diffSolved.PracticeModule++;
        for (const ci of entry[1]) {
          if (ci >= 0 && ci < catSolved.length) catSolved[ci]++;
        }
      }
    }

    const pct = (done: number, tot: number) => (tot > 0 ? Math.round((done / tot) * 100) : 0);
    const easy = {
      solved: diffSolved.Easy,
      total: UNIFIED_DIFFICULTY_TOTALS.Easy,
      percentage: pct(diffSolved.Easy, UNIFIED_DIFFICULTY_TOTALS.Easy),
    };
    const medium = {
      solved: diffSolved.Medium,
      total: UNIFIED_DIFFICULTY_TOTALS.Medium,
      percentage: pct(diffSolved.Medium, UNIFIED_DIFFICULTY_TOTALS.Medium),
    };
    const hard = {
      solved: diffSolved.Hard,
      total: UNIFIED_DIFFICULTY_TOTALS.Hard,
      percentage: pct(diffSolved.Hard, UNIFIED_DIFFICULTY_TOTALS.Hard),
    };
    const practiceModules = {
      solved: diffSolved.PracticeModule,
      total: UNIFIED_DIFFICULTY_TOTALS.PracticeModule,
      percentage: pct(diffSolved.PracticeModule, UNIFIED_DIFFICULTY_TOTALS.PracticeModule),
    };

    const categories = UNIFIED_CATEGORIES.map((c, idx) => {
      const solved = catSolved[idx] || 0;
      return {
        ...c,
        color: UNIQUE_CATEGORY_COLORS[c.id] || c.color,
        solved,
        percentage: pct(solved, c.total),
      };
    });

    const solvedTotal =
      diffSolved.Easy + diffSolved.Medium + diffSolved.Hard + diffSolved.PracticeModule;
    const pieCategories = [...categories].sort((a, b) =>
      b.solved !== a.solved ? b.solved - a.solved : b.total - a.total,
    );

    return {
      easy,
      medium,
      hard,
      practiceModules,
      solvedTotal,
      categories,
      pieCategories,
    };
  }, [catalogData, solvedIds, sqlCompletedIds]);

  const handleExport = () => {
    const json = exportUserData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dsa-atlas-progress-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const success = importUserData(content);
      if (success) {
        onRefreshData();
        setImportNotice('Progress imported successfully!');
        setTimeout(() => setImportNotice(null), 3500);
      } else {
        setImportNotice('Failed to import file. Invalid JSON format.');
        setTimeout(() => setImportNotice(null), 3500);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-8 space-y-8">
      {/* Dashboard Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Unified Coding &amp; SQL Progress Dashboard
            </h2>
          </div>
          <p className="text-sm text-slate-400">
            Combined progress across all {UNIFIED_CATALOG_TOTAL_ITEMS.toLocaleString()} items in Core DSA Cards, Infosys Prep, Company Prep, OA Code Bank, and SQL Zero to Hero · Aptitude stays separate in Aptitude → Progress Report.
          </p>
        </div>

        {/* Data persistence actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300 hover:text-white hover:bg-white/10 transition-all"
            title="Export your progress as JSON"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Progress</span>
          </button>

          <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Import</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </label>

          <button
            onClick={() => setShowResetConfirm(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 hover:bg-rose-500/20 transition-all"
            title="Reset progress"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {importNotice && (
        <div className="p-3 rounded-xl bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 text-xs font-semibold">
          {importNotice}
        </div>
      )}

      {/* Confirmation dialog for reset */}
      {showResetConfirm && (
        <div className="glass-card rounded-2xl p-4 border border-rose-500/40 bg-rose-950/20 flex items-center justify-between gap-4">
          <span className="text-xs text-rose-200">
            Are you sure you want to reset solved status and bookmarks across Core DSA, Infosys, Company Prep, OA Code Bank, and SQL? (Aptitude stays separate.)
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                onResetProgress();
                setShowResetConfirm(false);
              }}
              className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-500"
            >
              Yes, Reset
            </button>
            <button
              onClick={() => setShowResetConfirm(false)}
              className="px-3 py-1 rounded-lg bg-white/10 text-slate-300 text-xs hover:bg-white/20"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Unified All-Coding & SQL Progress Overview */}
      {unifiedStats && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 glass-card rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-center justify-between gap-2 mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                All Coding &amp; SQL Combined
              </span>
              <span className="px-2.5 py-1 rounded-full bg-cyan-500/15 text-cyan-300 font-mono text-xs font-bold border border-cyan-500/25">
                {unifiedStats.totalSolved.toLocaleString()} / {unifiedStats.totalItems.toLocaleString()}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6 my-2">
              <div className="relative w-44 h-44 shrink-0 flex items-center justify-center rounded-full bg-white/[0.025] border border-white/10 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_12px_32px_rgba(0,0,0,0.45)]">
                <svg className="w-full h-full transform -rotate-90 p-1.5" viewBox="0 0 120 120">
                  <circle
                    cx="60"
                    cy="60"
                    r="48"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="10"
                    fill="rgba(255,255,255,0.015)"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="48"
                    stroke="url(#unified-progress-gradient)"
                    strokeWidth="10"
                    fill="transparent"
                    strokeDasharray="301.59"
                    strokeDashoffset={
                      301.59 -
                      (301.59 * visualPctWidth(unifiedStats.totalSolved, unifiedStats.totalItems)) / 100
                    }
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                  />
                  <defs>
                    <linearGradient id="unified-progress-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="rgba(16, 185, 129, 0.85)" />
                      <stop offset="100%" stopColor="rgba(34, 211, 238, 0.72)" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute text-center">
                  <span
                    className={`${
                      unifiedStats.totalSolved > 0 && unifiedStats.completionPercentage < 1
                        ? 'text-2xl'
                        : 'text-3xl'
                    } font-black text-white font-mono leading-none`}
                  >
                    {formatPctLabel(unifiedStats.totalSolved, unifiedStats.totalItems)}
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mt-1">
                    Unified
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2 text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span className="font-semibold">
                    {unifiedStats.totalSolved.toLocaleString()} Unique Solved
                  </span>
                </div>
                <div className="flex items-center gap-2 text-amber-400">
                  <CircleDashed className="w-4 h-4" />
                  <span className="font-semibold">
                    {Math.max(0, unifiedStats.totalItems - unifiedStats.totalSolved).toLocaleString()} Remaining
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 pt-1 border-t border-white/5">
                  Deduplicated across all 5 coding &amp; SQL tracks
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-400 mt-2">
              Linked problems across Core DSA, Infosys, and Company Prep sync automatically.
            </div>
          </div>

          <div className="lg:col-span-8 glass-card rounded-3xl p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Progress Across Every Coding &amp; SQL Header
              </span>
              <span className="text-xs text-slate-400">Click any track to jump in</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {unifiedStats.tracks.map((track) => {
                const Icon = TRACK_ICONS[track.id];
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => onSelectTab?.(track.targetTab)}
                    className="text-left rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] hover:border-cyan-400/40 p-3.5 transition-all cursor-pointer group flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`p-1.5 rounded-lg border shrink-0 ${track.badgeClass}`}>
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate group-hover:text-cyan-300 transition-colors">
                            {track.label}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">{track.subtitle}</div>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-300 group-hover:translate-x-0.5 transition-all shrink-0 mt-0.5" />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-slate-200 font-semibold">
                          {track.solved.toLocaleString()} / {track.total.toLocaleString()}
                        </span>
                        <span className="text-slate-400">
                          {formatPctLabel(track.solved, track.total)}
                        </span>
                      </div>
                      <div className="w-full bg-white/[0.05] border border-white/[0.08] rounded-full h-2 overflow-hidden p-[1px]">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${visualPctWidth(track.solved, track.total)}%`,
                            background: `linear-gradient(90deg, ${hexToRgba(
                              track.id === 'problems'
                                ? '#818cf8'
                                : track.id === 'infosys'
                                ? '#38bdf8'
                                : track.id === 'companies'
                                ? '#34d399'
                                : track.id === 'oa'
                                ? '#fbbf24'
                                : '#22d3ee',
                              0.82,
                            )}, ${hexToRgba(
                              track.id === 'problems'
                                ? '#6366f1'
                                : track.id === 'infosys'
                                ? '#0284c7'
                                : track.id === 'companies'
                                ? '#10b981'
                                : track.id === 'oa'
                                ? '#f59e0b'
                                : '#06b6d4',
                              0.45,
                            )})`,
                          }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Visual Analytics: Large Liquid-Glass Pop-Out Pie & All-22-Topics Mastery Web */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <RadarWebChart
          title={`All ${unifiedAnalytics.categories.length} Topics Mastery Web (Solved %)`}
          subtitle={`Your solved % across every DSA, SQL & OA topic in the ${UNIFIED_CATALOG_TOTAL_ITEMS.toLocaleString()}-item catalog`}
          axes={unifiedAnalytics.categories.map((c) => c.name)}
          series={[
            {
              name: 'Solved %',
              color: '#22d3ee',
              fill: 'rgba(34, 211, 238, 0.25)',
              values: unifiedAnalytics.categories.map((c) => c.percentage),
              rawLabels: unifiedAnalytics.categories.map(
                (c) => `${c.solved.toLocaleString()}/${c.total.toLocaleString()} (${formatPctLabel(c.solved, c.total)})`,
              ),
            },
          ]}
        />

        <DonutPieChart
          title="Solved Difficulty Mix"
          subtitle="Liquid-glass pie breakdown of problems & modules you completed · Hover any slice"
          centerValue={unifiedAnalytics.solvedTotal.toLocaleString()}
          centerLabel="Solved"
          large
          slices={[
            {
              label: 'Easy',
              value: unifiedAnalytics.easy.solved,
              totalHint: unifiedAnalytics.easy.total,
              color: '#34d399',
            },
            {
              label: 'Medium',
              value: unifiedAnalytics.medium.solved,
              totalHint: unifiedAnalytics.medium.total,
              color: '#fbbf24',
            },
            {
              label: 'Hard',
              value: unifiedAnalytics.hard.solved,
              totalHint: unifiedAnalytics.hard.total,
              color: '#fb7185',
            },
            {
              label: 'OA & SQL Modules',
              value: unifiedAnalytics.practiceModules.solved,
              totalHint: unifiedAnalytics.practiceModules.total,
              color: '#22d3ee',
            },
          ]}
        />
      </div>

      {/* All 22 Categories & Topics Solved Interactive Liquid-Glass Pie Chart */}
      <DonutPieChart
        title={`All ${unifiedAnalytics.categories.length} Categories & Topics Solved (Pie Breakdown)`}
        subtitle="Each category has a unique translucent liquid-glass hue · Hover any slice or topic row to pop it out"
        centerValue={unifiedAnalytics.solvedTotal.toLocaleString()}
        centerLabel="Solved"
        large
        slices={unifiedAnalytics.pieCategories.map((c) => ({
          label: c.name,
          value: c.solved,
          totalHint: c.total,
          color: c.color,
        }))}
      />

      {/* Category Mastery Grid */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="text-lg font-bold text-white">Unified Topic &amp; Category Completion</h3>
              <p className="text-xs text-slate-400">
                Track coverage across all {unifiedAnalytics.categories.length} DSA, SQL, and OA topics ({UNIFIED_CATALOG_TOTAL_ITEMS.toLocaleString()} unique items)
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {unifiedAnalytics.categories.map((cat) => (
            <div
              key={cat.id}
              onClick={() => {
                if (cat.id === 'sql-databases') onSelectTab?.('sql');
                else if (cat.id === 'online-assessments') onSelectTab?.('companies');
                else onSelectCategory(cat.id);
              }}
              className="glass-card rounded-2xl p-4 cursor-pointer hover:border-indigo-500/40 transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-white group-hover:text-indigo-300 transition-colors flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-full border border-white/30"
                    style={{
                      backgroundColor: hexToRgba(cat.color, 0.72),
                      boxShadow: `0 0 8px ${hexToRgba(cat.color, 0.5)}`,
                    }}
                  />
                  <span>{cat.name}</span>
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {cat.solved.toLocaleString()}/{cat.total.toLocaleString()}
                </span>
              </div>
              <div className="w-full bg-white/[0.05] border border-white/[0.08] rounded-full h-2 overflow-hidden mb-2 p-[1px]">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${visualPctWidth(cat.solved, cat.total)}%`,
                    background: `linear-gradient(90deg, ${hexToRgba(
                      cat.solved === cat.total && cat.total > 0 ? '#10b981' : cat.color,
                      0.82,
                    )}, ${hexToRgba(
                      cat.solved === cat.total && cat.total > 0 ? '#34d399' : cat.color,
                      0.42,
                    )})`,
                    boxShadow: cat.solved > 0 ? `0 0 10px ${hexToRgba(cat.color, 0.45)}` : undefined,
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span>{formatPctLabel(cat.solved, cat.total)} solved</span>
                <span className="flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform text-indigo-400">
                  View <ArrowRight className="w-2.5 h-2.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
