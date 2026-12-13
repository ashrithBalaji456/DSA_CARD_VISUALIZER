import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  GraduationCap,
  Search,
  CheckCircle2,
  Star,
  Check,
  ChevronDown,
  Loader2,
  Eye,
  EyeOff,
  BarChart3,
  BookOpen,
  RotateCcw,
  Trash2,
  Cpu,
  Brain,
  ArrowRight,
  Shuffle,
  Layers,
  RefreshCw,
} from 'lucide-react';
import {
  APTITUDE_COMPANY_INDEX,
  APTITUDE_TOTAL_QUESTIONS,
  type AptitudeCompanyMeta,
  type AptitudeQuestion,
  type AptitudeSection,
} from '../data/aptitudeIndex';
import {
  classifyCompanyQuestionTopic,
  shuffleByTopic,
  type AptitudeCompanyTopicFilter,
} from '../utils/aptitudeTopics';
import { useAptitudeProgress } from '../hooks/useAptitudeProgress';
import { RadarWebChart, DonutPieChart, StackedBarChart } from './AnalyticsCharts';
import { AptitudeTopicsView } from './AptitudeTopicsView';
import { APTITUDE_TOPICS_TOTAL_QUESTIONS } from '../data/aptitudeTopicsIndex';

interface Props {
  selectedCompanySlug?: string;
  onCompanyChange?: (slug: string) => void;
  subTab?: 'practice' | 'topics' | 'report';
  onSubTabChange?: (sub: 'practice' | 'topics' | 'report') => void;
}

const POPULAR_APTITUDE_SLUGS = [
  'tcs',
  'infosys',
  'amcat',
  'wipro',
  'cognizant',
  'ibm',
  'cocubes',
  'capgemini',
  'accenture',
  'deloitte',
  'zoho',
  'tech-mahindra',
];

const aptitudeCache = new Map<string, AptitudeQuestion[]>();

type EnrichedAptitudeQuestion = AptitudeQuestion & {
  companyName: string;
  companySlug: string;
  topic: Exclude<AptitudeCompanyTopicFilter, 'All Topics'>;
};

export const AptitudeDashboard: React.FC<Props> = ({
  selectedCompanySlug: controlledSlug,
  onCompanyChange,
  subTab: controlledSubTab,
  onSubTabChange,
}) => {
  // Completely isolated progress & bookmarks from coding website
  const {
    solvedIds,
    bookmarkedIds,
    solvedCount: totalSolvedGlobal,
    bookmarkedCount: totalBookmarkedGlobal,
    solvedList,
    bookmarkedList,
    toggleSolved,
    toggleBookmark,
    resetAptitudeProgress,
  } = useAptitudeProgress();

  const [localSubTab, setLocalSubTab] = useState<'practice' | 'topics' | 'report'>('practice');
  const activeSubTab = controlledSubTab || localSubTab;
  const setSubTab = (tab: 'practice' | 'topics' | 'report') => {
    setLocalSubTab(tab);
    onSubTabChange?.(tab);
  };

  const [localCompanySlug, setLocalCompanySlug] = useState<string>(
    APTITUDE_COMPANY_INDEX[0]?.slug || 'tcs'
  );
  const activeCompanySlug =
    controlledSlug &&
    (controlledSlug === 'all' || APTITUDE_COMPANY_INDEX.some((c) => c.slug === controlledSlug))
      ? controlledSlug
      : localCompanySlug;

  const setActiveCompanySlug = (slug: string) => {
    setLocalCompanySlug(slug);
    onCompanyChange?.(slug);
  };

  const isAllCompanies = activeCompanySlug === 'all';

  const activeCompany: AptitudeCompanyMeta | undefined = useMemo(
    () =>
      isAllCompanies
        ? {
            slug: 'all',
            name: 'All Companies (All Aptitude)',
            placementCount: APTITUDE_COMPANY_INDEX.reduce((acc, c) => acc + c.placementCount, 0),
            technicalCount: APTITUDE_COMPANY_INDEX.reduce((acc, c) => acc + c.technicalCount, 0),
            totalCount: APTITUDE_TOTAL_QUESTIONS,
          }
        : APTITUDE_COMPANY_INDEX.find((c) => c.slug === activeCompanySlug) ||
          APTITUDE_COMPANY_INDEX[0],
    [activeCompanySlug, isAllCompanies]
  );

  // Company dropdown state
  const [pickerOpen, setPickerOpen] = useState(false);
  const [companyFilter, setCompanyFilter] = useState('');
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    };
    if (pickerOpen) document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [pickerOpen]);

  const filteredCompanies = useMemo(() => {
    const q = companyFilter.trim().toLowerCase();
    if (!q) return APTITUDE_COMPANY_INDEX;
    return APTITUDE_COMPANY_INDEX.filter(
      (c) => c.name.toLowerCase().includes(q) || c.slug.includes(q)
    );
  }, [companyFilter]);

  const popularCompanies = useMemo(
    () =>
      POPULAR_APTITUDE_SLUGS.map((s) =>
        APTITUDE_COMPANY_INDEX.find((c) => c.slug === s)
      ).filter((c): c is AptitudeCompanyMeta => Boolean(c)),
    []
  );

  // Fetch per-company aptitude JSON (or all companies at once) on demand
  const [questions, setQuestions] = useState<EnrichedAptitudeQuestion[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeCompany) return;
    let cancelled = false;

    const enrichList = (list: AptitudeQuestion[], meta: AptitudeCompanyMeta): EnrichedAptitudeQuestion[] =>
      list.map((q) => ({
        ...q,
        companyName: meta.name,
        companySlug: meta.slug,
        topic: classifyCompanyQuestionTopic(q),
      }));

    if (activeCompany.slug === 'all') {
      const missing = APTITUDE_COMPANY_INDEX.filter((c) => !aptitudeCache.has(c.slug));
      if (missing.length === 0) {
        const merged = APTITUDE_COMPANY_INDEX.flatMap((c) =>
          enrichList(aptitudeCache.get(c.slug) || [], c)
        );
        setQuestions(merged);
        setLoading(false);
        setLoadError(null);
        return;
      }
      setLoading(true);
      setLoadError(null);
      Promise.all(
        APTITUDE_COMPANY_INDEX.map(async (c) => {
          const hit = aptitudeCache.get(c.slug);
          if (hit) return enrichList(hit, c);
          const res = await fetch(`/data/aptitude/${c.slug}.json`);
          if (!res.ok) throw new Error(`HTTP ${res.status} (${c.slug})`);
          const data = (await res.json()) as AptitudeQuestion[];
          aptitudeCache.set(c.slug, data);
          return enrichList(data, c);
        })
      )
        .then((chunks) => {
          if (cancelled) return;
          setQuestions(chunks.flat());
          setLoading(false);
        })
        .catch((err) => {
          if (cancelled) return;
          setLoadError(err instanceof Error ? err.message : 'Failed to load all aptitude data');
          setLoading(false);
        });
      return () => {
        cancelled = true;
      };
    }

    const cached = aptitudeCache.get(activeCompany.slug);
    if (cached) {
      setQuestions(enrichList(cached, activeCompany));
      setLoading(false);
      setLoadError(null);
      return;
    }
    setLoading(true);
    setLoadError(null);
    fetch(`/data/aptitude/${activeCompany.slug}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<AptitudeQuestion[]>;
      })
      .then((data) => {
        if (cancelled) return;
        aptitudeCache.set(activeCompany.slug, data);
        setQuestions(enrichList(data, activeCompany));
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'Failed to load aptitude data');
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeCompany]);

  // Filters, topic shuffle, show-all, & answer reveal state
  const [sectionFilter, setSectionFilter] = useState<'all' | AptitudeSection>('all');
  const [topicFilter, setTopicFilter] = useState<AptitudeCompanyTopicFilter>('All Topics');
  const [shuffleEnabled, setShuffleEnabled] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState<number>(1337);
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyUnsolved, setOnlyUnsolved] = useState(false);
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [onlyWithAnswer, setOnlyWithAnswer] = useState(false);
  const [showAllAtOnce, setShowAllAtOnce] = useState(false);
  const [visibleCount, setVisibleCount] = useState(40);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setVisibleCount(40);
    setShowAllAtOnce(false);
    setSectionFilter('all');
    setTopicFilter('All Topics');
  }, [activeCompanySlug]);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const companySolvedCount = useMemo(
    () => questions.filter((q) => solvedIds.has(q.id)).length,
    [questions, solvedIds]
  );

  const topicBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    for (const q of questions) {
      if (sectionFilter !== 'all' && q.section !== sectionFilter) continue;
      counts.set(q.topic, (counts.get(q.topic) || 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [questions, sectionFilter]);

  const filteredQuestions = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    const matched = questions.filter((item) => {
      if (sectionFilter !== 'all' && item.section !== sectionFilter) return false;
      if (topicFilter !== 'All Topics' && item.topic !== topicFilter) return false;
      if (onlyUnsolved && solvedIds.has(item.id)) return false;
      if (onlyBookmarked && !bookmarkedIds.has(item.id)) return false;
      if (onlyWithAnswer && !item.answer.trim()) return false;
      if (qLower) {
        const hay = `${item.question} ${item.answer} ${item.topic} ${item.companyName} q${item.number}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });

    if (!shuffleEnabled) return matched;
    return shuffleByTopic(matched, (item) => item.topic, shuffleSeed);
  }, [
    questions,
    sectionFilter,
    topicFilter,
    searchQuery,
    onlyUnsolved,
    onlyBookmarked,
    onlyWithAnswer,
    solvedIds,
    bookmarkedIds,
    shuffleEnabled,
    shuffleSeed,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    sectionFilter !== 'all' ||
    topicFilter !== 'All Topics' ||
    shuffleEnabled ||
    onlyUnsolved ||
    onlyBookmarked ||
    onlyWithAnswer ||
    showAllAtOnce;

  const resetFilters = () => {
    setSearchQuery('');
    setSectionFilter('all');
    setTopicFilter('All Topics');
    setShuffleEnabled(false);
    setOnlyUnsolved(false);
    setOnlyBookmarked(false);
    setOnlyWithAnswer(false);
    setShowAllAtOnce(false);
    setVisibleCount(40);
  };

  // Per-company breakdown for the separate Aptitude Progress Report
  const perCompanyProgress = useMemo(() => {
    const solvedByCompany = new Map<string, number>();
    const bookmarkedByCompany = new Map<string, number>();

    for (const id of solvedList) {
      const m = id.match(/^(.+)-(placement|technical)-\d+$/);
      if (m) solvedByCompany.set(m[1], (solvedByCompany.get(m[1]) || 0) + 1);
    }
    for (const id of bookmarkedList) {
      const m = id.match(/^(.+)-(placement|technical)-\d+$/);
      if (m) bookmarkedByCompany.set(m[1], (bookmarkedByCompany.get(m[1]) || 0) + 1);
    }

    return APTITUDE_COMPANY_INDEX.map((c) => {
      const solved = solvedByCompany.get(c.slug) || 0;
      const bookmarked = bookmarkedByCompany.get(c.slug) || 0;
      const pct = c.totalCount > 0 ? Math.round((solved / c.totalCount) * 100) : 0;
      return { ...c, solved, bookmarked, pct };
    });
  }, [solvedList, bookmarkedList]);

  const companiesStarted = useMemo(
    () => perCompanyProgress.filter((c) => c.solved > 0).length,
    [perCompanyProgress]
  );

  const globalPct =
    APTITUDE_TOTAL_QUESTIONS > 0
      ? ((totalSolvedGlobal / APTITUDE_TOTAL_QUESTIONS) * 100).toFixed(2)
      : '0.00';

  const aptitudeCharts = useMemo(() => {
    let solvedPlacement = 0;
    let solvedTechnical = 0;
    let solvedTopics = 0;
    for (const id of solvedList) {
      const m = id.match(/^(.+)-(placement|technical)-\d+$/);
      if (m) {
        if (m[2] === 'placement') solvedPlacement++;
        else solvedTechnical++;
      } else {
        solvedTopics++;
      }
    }

    const top8 = perCompanyProgress.slice(0, 8);
    const solvedCompanies = [...perCompanyProgress]
      .filter((c) => c.solved > 0)
      .sort((a, b) => b.solved - a.solved);
    const top5Solved =
      solvedCompanies.length > 0 ? solvedCompanies.slice(0, 5) : perCompanyProgress.slice(0, 5);
    const restSolvedSum =
      solvedCompanies.length > 5
        ? solvedCompanies.slice(5).reduce((acc, c) => acc + c.solved, 0)
        : 0;
    return {
      top8,
      top5Solved,
      restSolvedSum,
      solvedPlacement,
      solvedTechnical,
      solvedTopics,
    };
  }, [perCompanyProgress, solvedList]);

  return (
    <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 pt-8 space-y-6 animate-fade-in">
      {/* Top Mode Banner */}
      <div className="relative overflow-visible rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-[#0b1924] via-[#0b1020] to-[#111827] p-6 sm:p-7 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>
                ISOLATED APTITUDE &amp; TECHNICAL WORKSPACE · {APTITUDE_COMPANY_INDEX.length}{' '}
                COMPANIES
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {activeSubTab === 'report'
                ? 'Aptitude Progress Report'
                : activeSubTab === 'topics'
                ? 'Topic-Wise Aptitude & Study Notes'
                : `${activeCompany?.name || 'Company'} Aptitude & Technical Prep`}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Practice {APTITUDE_TOTAL_QUESTIONS.toLocaleString()} company Questions &amp; Answers (Q&amp;As) +{' '}
              {APTITUDE_TOPICS_TOTAL_QUESTIONS.toLocaleString()} topic problems — stored{' '}
              <span className="text-emerald-300 font-semibold">completely separately</span> from
              your coding problems.
            </p>
          </div>

          {/* Sub-view switcher: Company Q&As vs Topic-Wise Prep vs Separate Progress Report */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSubTab('practice')}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-2 ${
                activeSubTab === 'practice'
                  ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200 shadow-md shadow-emerald-500/10'
                  : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Company Q&amp;As</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('topics')}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-2 ${
                activeSubTab === 'topics'
                  ? 'bg-purple-500/20 border-purple-400/60 text-purple-200 shadow-md shadow-purple-500/10'
                  : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              <Brain className="w-4 h-4" />
              <span>Topic-Wise &amp; Formulas</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('report')}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-2 ${
                activeSubTab === 'report'
                  ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200 shadow-md shadow-cyan-500/10'
                  : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Progress Report</span>
              <span className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-[10px]">
                {totalSolvedGlobal}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* SUB-VIEW 1: SEPARATE APTITUDE PROGRESS REPORT */}
      {activeSubTab === 'report' && (
        <div className="space-y-6">
          {/* Global Aptitude Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-emerald-500/20 bg-[#0b1020]/90 p-5">
              <div className="text-xs text-slate-400">Aptitude Questions Solved</div>
              <div className="mt-2 text-3xl font-bold font-mono text-emerald-300">
                {totalSolvedGlobal}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                of {APTITUDE_TOTAL_QUESTIONS.toLocaleString()} total ({globalPct}%)
              </div>
            </div>

            <div className="rounded-2xl border border-amber-500/20 bg-[#0b1020]/90 p-5">
              <div className="text-xs text-slate-400">Aptitude Bookmarks</div>
              <div className="mt-2 text-3xl font-bold font-mono text-amber-300">
                {totalBookmarkedGlobal}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Saved for quick revision</div>
            </div>

            <div className="rounded-2xl border border-cyan-500/20 bg-[#0b1020]/90 p-5">
              <div className="text-xs text-slate-400">Companies Started</div>
              <div className="mt-2 text-3xl font-bold font-mono text-cyan-300">
                {companiesStarted}{' '}
                <span className="text-base text-slate-500 font-normal">
                  / {APTITUDE_COMPANY_INDEX.length}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Tracked independently</div>
            </div>

            <div className="rounded-2xl border border-rose-500/20 bg-[#0b1020]/90 p-5 flex flex-col justify-between">
              <div className="text-xs text-slate-400">Aptitude Data Isolation</div>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="mt-3 px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-semibold text-rose-300 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Reset Aptitude Progress
                </button>
              ) : (
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      resetAptitudeProgress();
                      setConfirmReset(false);
                    }}
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-2.5 py-1.5 rounded-lg bg-white/10 text-slate-300 text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
              <div className="text-[10px] text-slate-500 mt-1.5">
                Never affects coding progress
              </div>
            </div>
          </div>

          {/* Visual Analytics: Web, Pie, & Company/Section Combination Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RadarWebChart
              title="Top 8 Companies Mastery Web (Solved %)"
              subtitle="Your solved % across the top 8 aptitude & hiring assessment banks"
              axes={aptitudeCharts.top8.map((c) => c.name)}
              series={[
                {
                  name: 'Solved %',
                  color: '#22d3ee',
                  fill: 'rgba(34, 211, 238, 0.25)',
                  values: aptitudeCharts.top8.map((c) => c.pct),
                  rawLabels: aptitudeCharts.top8.map(
                    (c) => `${c.solved}/${c.totalCount} (${c.pct}%)`
                  ),
                },
              ]}
            />

            <DonutPieChart
              title="Solved Section Split"
              subtitle="Distribution of your solved placement aptitude, technical & topic questions"
              centerValue={totalSolvedGlobal.toLocaleString()}
              centerLabel="Solved Q&As"
              slices={[
                {
                  label: 'Aptitude & Placement',
                  value: aptitudeCharts.solvedPlacement,
                  color: '#34d399',
                },
                {
                  label: 'Technical (CS / Lang)',
                  value: aptitudeCharts.solvedTechnical,
                  color: '#818cf8',
                },
                {
                  label: 'Topic-Wise Practice',
                  value: aptitudeCharts.solvedTopics,
                  color: '#f59e0b',
                },
              ]}
            />

            <DonutPieChart
              title="Most Practiced Companies (Solved)"
              subtitle="Share of your solved Q&As across company assessment banks"
              centerValue={(
                aptitudeCharts.solvedPlacement + aptitudeCharts.solvedTechnical
              ).toLocaleString()}
              centerLabel="Solved"
              slices={[
                ...aptitudeCharts.top5Solved.map((c, idx) => ({
                  label: c.name,
                  value: c.solved,
                  color: ['#10b981', '#06b6d4', '#6366f1', '#f59e0b', '#ec4899'][idx],
                })),
                ...(aptitudeCharts.restSolvedSum > 0
                  ? [
                      {
                        label: 'Other Solved Companies',
                        value: aptitudeCharts.restSolvedSum,
                        color: '#64748b',
                      },
                    ]
                  : []),
              ]}
            />

            <StackedBarChart
              title="Top 8 Companies: Solved vs Remaining"
              subtitle="Direct comparison of completed vs pending questions per company"
              primaryLabel="Solved"
              secondaryLabel="Remaining"
              primaryColor="#34d399"
              secondaryColor="rgba(255,255,255,0.12)"
              rows={aptitudeCharts.top8.map((c) => ({
                label: c.name,
                primary: c.solved,
                secondary: Math.max(0, c.totalCount - c.solved),
              }))}
            />
          </div>

          {/* Per-Company Breakdown Table */}
          <div className="rounded-2xl border border-white/10 bg-[#0b1020]/90 overflow-hidden">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">
                Company-Wise Aptitude Progress ({APTITUDE_COMPANY_INDEX.length} Companies)
              </h2>
              <span className="text-xs font-mono text-slate-400">
                Sorted by total questions
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[720px]">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.02] text-[11px] font-mono uppercase tracking-wider text-slate-400">
                    <th className="py-3 px-4 w-[28%]">Company</th>
                    <th className="py-3 px-4 w-[12%] text-center">Aptitude</th>
                    <th className="py-3 px-4 w-[12%] text-center">Technical</th>
                    <th className="py-3 px-4 w-[14%] text-center">Solved</th>
                    <th className="py-3 px-4 w-[22%]">Progress</th>
                    <th className="py-3 px-4 w-[12%] text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-xs">
                  {perCompanyProgress.map((c) => (
                    <tr key={c.slug} className="hover:bg-white/[0.03] transition-colors">
                      <td className="py-2.5 px-4 font-semibold text-slate-100">{c.name}</td>
                      <td className="py-2.5 px-4 text-center font-mono tabular-nums text-slate-300">
                        {c.placementCount}
                      </td>
                      <td className="py-2.5 px-4 text-center font-mono tabular-nums text-slate-300">
                        {c.technicalCount}
                      </td>
                      <td className="py-2.5 px-4 text-center font-mono tabular-nums text-emerald-300">
                        {c.solved} / {c.totalCount}
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full bg-emerald-400"
                              style={{ width: `${c.pct}%` }}
                            />
                          </div>
                          <span className="font-mono text-[11px] text-slate-400 w-9 text-right">
                            {c.pct}%
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveCompanySlug(c.slug);
                            setSubTab('practice');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-200 text-[11px] font-semibold cursor-pointer"
                        >
                          Practice
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 2: TOPIC-WISE APTITUDE, FORMULAS & NOTES */}
      {activeSubTab === 'topics' && (
        <AptitudeTopicsView
          solvedIds={solvedIds}
          bookmarkedIds={bookmarkedIds}
          onToggleSolved={toggleSolved}
          onToggleBookmark={toggleBookmark}
        />
      )}

      {/* SUB-VIEW 3: PRACTICE BANK */}
      {activeSubTab === 'practice' && (
        <>
          {/* Company Picker & Stats Card */}
          <div className="rounded-2xl border border-white/10 bg-[#0b1020]/90 p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              {/* Company Selector */}
              <div className="relative w-full lg:w-96" ref={pickerRef}>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  Select Company ({APTITUDE_COMPANY_INDEX.length})
                </label>
                <button
                  type="button"
                  onClick={() => setPickerOpen((o) => !o)}
                  className="w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-slate-900/90 border border-emerald-500/35 hover:border-emerald-400/60 text-left text-sm text-white transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GraduationCap className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="font-semibold truncate">{activeCompany?.name}</span>
                    <span className="text-[11px] font-mono text-slate-400 shrink-0">
                      ({activeCompany?.totalCount})
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      pickerOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {pickerOpen && (
                  <div className="absolute left-0 mt-2 w-full rounded-xl border border-white/15 bg-[#0c1222] shadow-2xl z-50 overflow-hidden">
                    <div className="p-2.5 border-b border-white/10">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          autoFocus
                          value={companyFilter}
                          onChange={(e) => setCompanyFilter(e.target.value)}
                          placeholder={`Search ${APTITUDE_COMPANY_INDEX.length} companies (e.g. TCS, Infosys)...`}
                          className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                        />
                      </div>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-white/[0.05]">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveCompanySlug('all');
                          setPickerOpen(false);
                          setCompanyFilter('');
                        }}
                        className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left text-xs transition-colors cursor-pointer ${
                          isAllCompanies
                            ? 'bg-cyan-500/20 text-cyan-200 font-semibold'
                            : 'text-cyan-200 hover:bg-white/[0.05] font-medium'
                        }`}
                      >
                        <span className="truncate">All Companies (See All Aptitude at Once)</span>
                        <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 font-mono text-[11px] text-cyan-200">
                          {APTITUDE_TOTAL_QUESTIONS}
                        </span>
                      </button>
                      {filteredCompanies.map((c) => {
                        const isSelected = c.slug === activeCompany?.slug;
                        return (
                          <button
                            key={c.slug}
                            type="button"
                            onClick={() => {
                              setActiveCompanySlug(c.slug);
                              setPickerOpen(false);
                              setCompanyFilter('');
                            }}
                            className={`w-full px-3.5 py-2 flex items-center justify-between gap-2 text-left text-xs transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-emerald-500/20 text-emerald-200'
                                : 'text-slate-200 hover:bg-white/[0.05]'
                            }`}
                          >
                            <span className="font-medium truncate">{c.name}</span>
                            <span className="px-1.5 py-0.5 rounded bg-white/[0.06] font-mono text-[11px] text-slate-300">
                              {c.totalCount}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Company Stats */}
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
                <div className="px-3 py-2 rounded-xl bg-white/[0.03] border border-white/10">
                  <span className="text-slate-400">Aptitude: </span>
                  <span className="text-white font-bold">
                    {activeCompany?.placementCount ?? 0}
                  </span>
                </div>
                <div className="px-3 py-2 rounded-xl bg-white/[0.03] border border-white/10">
                  <span className="text-slate-400">Technical: </span>
                  <span className="text-white font-bold">
                    {activeCompany?.technicalCount ?? 0}
                  </span>
                </div>
                <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                  <span className="text-emerald-300">Solved: </span>
                  <span className="text-white font-bold">
                    {companySolvedCount} / {questions.length}
                  </span>
                </div>
              </div>
            </div>

            {/* Popular Company Pills */}
            <div className="pt-3 border-t border-white/10 flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 mr-1">
                Quick Switch:
              </span>
              <button
                type="button"
                onClick={() => setActiveCompanySlug('all')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                  isAllCompanies
                    ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200 shadow-sm'
                    : 'bg-cyan-500/10 border-cyan-400/30 text-cyan-200 hover:bg-cyan-500/20'
                }`}
              >
                <Layers className="w-3 h-3" />
                <span>All Aptitude</span>
                <span className="text-[10px] font-mono opacity-80">{APTITUDE_TOTAL_QUESTIONS}</span>
              </button>
              {popularCompanies.map((c) => {
                const active = c.slug === activeCompany?.slug;
                return (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => setActiveCompanySlug(c.slug)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                      active
                        ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                        : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08] hover:text-white'
                    }`}
                  >
                    {c.name}
                    <span className="ml-1.5 text-[10px] font-mono opacity-70">{c.totalCount}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section Tabs + Search & Toggles */}
          <div className="rounded-2xl border border-white/10 bg-[#0b1020]/90 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'all', label: 'All Sections', count: questions.length },
                  {
                    id: 'placement',
                    label: 'Aptitude & Logical',
                    count: activeCompany?.placementCount ?? 0,
                  },
                  {
                    id: 'technical',
                    label: 'Technical (CS: OS, DBMS, CN & Code)',
                    count: activeCompany?.technicalCount ?? 0,
                  },
                ].map((tab) => {
                  const active = sectionFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setSectionFilter(tab.id as 'all' | AptitudeSection);
                        setVisibleCount(40);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer flex items-center gap-1.5 ${
                        active
                          ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                          : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span className="px-1.5 py-0.5 rounded bg-white/[0.07] font-mono text-[10px]">
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setVisibleCount(40);
                  }}
                  placeholder="Search questions or keywords (e.g. probability, SQL, pointer)..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            {/* Topic Filter Pills */}
            {topicBreakdown.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/[0.07]">
                <span className="text-[10.5px] font-mono uppercase tracking-wider text-slate-500 mr-1">
                  Topic:
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setTopicFilter('All Topics');
                    setVisibleCount(40);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                    topicFilter === 'All Topics'
                      ? 'bg-purple-500/20 border-purple-400/55 text-purple-200'
                      : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  All Topics ({questions.filter((q) => sectionFilter === 'all' || q.section === sectionFilter).length})
                </button>
                {topicBreakdown.map(([topicName, count]) => (
                  <button
                    key={topicName}
                    type="button"
                    onClick={() => {
                      setTopicFilter(topicName as AptitudeCompanyTopicFilter);
                      setVisibleCount(40);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                      topicFilter === topicName
                        ? 'bg-purple-500/20 border-purple-400/55 text-purple-200'
                        : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {topicName} <span className="opacity-70 font-mono">{count}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShuffleEnabled((v) => !v);
                    setShuffleSeed(Math.floor(Math.random() * 1_000_000_000) + 1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer flex items-center gap-1.5 ${
                    shuffleEnabled
                      ? 'bg-purple-500/20 border-purple-400/60 text-purple-200'
                      : 'bg-white/[0.03] border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>{shuffleEnabled ? 'Shuffled by Topic' : 'Shuffle by Topic'}</span>
                </button>

                {shuffleEnabled && (
                  <button
                    type="button"
                    onClick={() => setShuffleSeed(Math.floor(Math.random() * 1_000_000_000) + 1)}
                    title="Reshuffle questions within topics"
                    className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-purple-500/15 hover:bg-purple-500/25 border border-purple-400/40 text-purple-200 flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Reshuffle</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setOnlyUnsolved((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    onlyUnsolved
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  Unsolved Only
                </button>
                <button
                  type="button"
                  onClick={() => setOnlyBookmarked((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer flex items-center gap-1.5 ${
                    onlyBookmarked
                      ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                      : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  <Star className="w-3 h-3" />
                  Bookmarked
                </button>
                <button
                  type="button"
                  onClick={() => setOnlyWithAnswer((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    onlyWithAnswer
                      ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                      : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  With Answers Only
                </button>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-2.5 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAllAtOnce((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    showAllAtOnce
                      ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                      : 'bg-white/[0.04] border-white/15 text-slate-300 hover:text-white hover:border-cyan-400/40'
                  }`}
                >
                  {showAllAtOnce ? 'Compact View (40)' : `Show All (${filteredQuestions.length})`}
                </button>
                <span className="text-xs font-mono text-slate-400">
                  Showing {showAllAtOnce ? filteredQuestions.length : Math.min(visibleCount, filteredQuestions.length)} of{' '}
                  {filteredQuestions.length}
                </span>
              </div>
            </div>
          </div>

          {/* Question Cards List */}
          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-400 text-sm rounded-2xl border border-white/10 bg-[#0b1020]/90">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
              <span>Loading {activeCompany?.name} questions...</span>
            </div>
          ) : loadError ? (
            <div className="py-16 text-center text-rose-400 text-sm rounded-2xl border border-white/10 bg-[#0b1020]/90">
              Failed to load aptitude dataset ({loadError}).
            </div>
          ) : filteredQuestions.length === 0 ? (
            <div className="py-16 text-center text-slate-400 text-sm rounded-2xl border border-white/10 bg-[#0b1020]/90">
              No questions match the current filters.
            </div>
          ) : (
            <div className="space-y-4">
              {(showAllAtOnce ? filteredQuestions : filteredQuestions.slice(0, visibleCount)).map((item) => {
                const isSolved = solvedIds.has(item.id);
                const isBookmarked = bookmarkedIds.has(item.id);
                const isRevealed = revealedIds.has(item.id);

                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-5 transition-all bg-[#0b1020]/90 ${
                      isSolved
                        ? 'border-emerald-500/30 bg-emerald-950/10'
                        : 'border-white/10 hover:border-white/20'
                    }`}
                  >
                    {/* Card Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10 font-mono text-xs font-bold text-slate-200">
                          Q{item.number}
                        </span>
                        {isAllCompanies && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-cyan-500/15 border border-cyan-400/35 text-cyan-200">
                            {item.companyName}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-purple-500/15 border border-purple-400/30 text-purple-200">
                          {item.topic}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                            item.section === 'technical'
                              ? 'bg-indigo-500/15 border-indigo-400/30 text-indigo-300'
                              : 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                          }`}
                        >
                          {item.section === 'technical' ? (
                            <Cpu className="w-3 h-3" />
                          ) : (
                            <Brain className="w-3 h-3" />
                          )}
                          {item.section === 'technical' ? 'Technical' : 'Aptitude & Placement'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleSolved(item.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors cursor-pointer ${
                            isSolved
                              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                              : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white'
                          }`}
                        >
                          {isSolved ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                          ) : (
                            <Check className="w-3.5 h-3.5" />
                          )}
                          <span>{isSolved ? 'Solved' : 'Mark Solved'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleBookmark(item.id)}
                          title={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
                          className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                            isBookmarked
                              ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                              : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-amber-300'
                          }`}
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-400' : ''}`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Question Body */}
                    <div className="text-sm text-slate-200 whitespace-pre-line leading-relaxed">
                      {item.question}
                    </div>

                    {/* Answer Toggle & Reveal */}
                    <div className="mt-4 pt-3 border-t border-white/[0.07]">
                      {item.answer.trim() ? (
                        <>
                          <button
                            type="button"
                            onClick={() => toggleReveal(item.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/35 text-xs font-semibold text-cyan-200 transition-colors cursor-pointer"
                          >
                            {isRevealed ? (
                              <>
                                <EyeOff className="w-3.5 h-3.5" />
                                <span>Hide Answer</span>
                              </>
                            ) : (
                              <>
                                <Eye className="w-3.5 h-3.5" />
                                <span>Show Answer</span>
                              </>
                            )}
                          </button>

                          {isRevealed && (
                            <div className="mt-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-sm text-emerald-100 whitespace-pre-line leading-relaxed">
                              <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-300 mb-1">
                                Answer &amp; Explanation
                              </div>
                              {item.answer}
                            </div>
                          )}
                        </>
                      ) : (
                        <span className="text-xs text-slate-500 italic">
                          No separate answer key matched for this item in the PDF.
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              {!showAllAtOnce && visibleCount < filteredQuestions.length && (
                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((v) => v + 40)}
                    className="px-4 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-xs font-semibold text-emerald-200 transition-colors cursor-pointer"
                  >
                    Load 40 More ({filteredQuestions.length - visibleCount} remaining)
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAllAtOnce(true)}
                    className="px-4 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-xs font-semibold text-cyan-200 transition-colors cursor-pointer"
                  >
                    Show All {filteredQuestions.length} at Once
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
