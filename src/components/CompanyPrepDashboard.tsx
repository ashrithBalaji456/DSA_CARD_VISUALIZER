import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  Search,
  CheckCircle2,
  Sparkles,
  RotateCcw,
  ExternalLink,
  Clock,
  Star,
  Check,
  Play,
  Flame,
  Layers,
  ChevronDown,
  Loader2,
  Code2,
} from 'lucide-react';
import type { DSAProblem } from '../types/problem';
import {
  COMPANY_INDEX,
  COMPANY_UNIQUE_PROBLEMS,
  type CompanyMeta,
  type CompanyQuestion,
  type CompanyTimeframe,
} from '../data/companyIndex';
import { resolveCompanyItems, type CompanyResolvedItem } from '../data/companyProblems';
import { DifficultyBadge } from './DifficultyBadge';
import { CurvedSelect } from './CurvedSelect';
import { OaCodeBankView } from './OaCodeBankView';
import { OA_CODE_TOTAL } from '../data/oaCodeIndex';

interface Props {
  problems: DSAProblem[];
  solvedIds: Set<string>;
  bookmarkedIds: Set<string>;
  onToggleSolved: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onExplore: (problem: DSAProblem) => void;
  selectedCompanySlug?: string;
  onCompanyChange?: (slug: string) => void;
  searchQuery?: string;
  onSearchQueryChange?: (q: string, push?: boolean) => void;
}

type SortKey = 'frequency-desc' | 'recent-first' | 'acceptance-desc' | 'playcard-first' | 'difficulty' | 'name-asc';

const DIFF_ORDER: Record<string, number> = { Easy: 1, Medium: 2, Hard: 3 };

function getLatestTimeframe(freq: Partial<Record<CompanyTimeframe, number>>): {
  key: CompanyTimeframe;
  label: string;
  rank: number;
  badgeClass: string;
} {
  if (freq['30d'] !== undefined) {
    return {
      key: '30d',
      label: '30 Days',
      rank: 4,
      badgeClass: 'bg-amber-500/15 border-amber-400/40 text-amber-300',
    };
  }
  if (freq['3m'] !== undefined) {
    return {
      key: '3m',
      label: '3 Months',
      rank: 3,
      badgeClass: 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300',
    };
  }
  if (freq['6m'] !== undefined) {
    return {
      key: '6m',
      label: '6 Months',
      rank: 2,
      badgeClass: 'bg-indigo-500/15 border-indigo-400/40 text-indigo-300',
    };
  }
  if (freq.more6m !== undefined) {
    return {
      key: 'more6m',
      label: '> 6 Months',
      rank: 1,
      badgeClass: 'bg-white/[0.05] border-white/15 text-slate-300',
    };
  }
  return {
    key: 'all',
    label: 'All Time',
    rank: 0,
    badgeClass: 'bg-white/[0.04] border-white/10 text-slate-400',
  };
}

const TIMEFRAME_LABELS: { id: CompanyTimeframe; label: string }[] = [
  { id: 'all', label: 'All Time' },
  { id: '30d', label: '30 Days' },
  { id: '3m', label: '3 Months' },
  { id: '6m', label: '6 Months' },
  { id: 'more6m', label: '> 6 Months' },
];

const POPULAR_SLUGS = [
  'final-450-dsa-sheet',
  'all-sql-problems',
  'google',
  'amazon',
  'meta',
  'microsoft',
  'apple',
  'uber',
  'adobe',
  'goldman-sachs',
  'bloomberg',
  'netflix',
  'infosys',
  'tcs',
];

const companyCache = new Map<string, CompanyQuestion[]>();

export const CompanyPrepDashboard: React.FC<Props> = ({
  problems,
  solvedIds,
  bookmarkedIds,
  onToggleSolved,
  onToggleBookmark,
  onExplore,
  selectedCompanySlug: controlledCompanySlug,
  onCompanyChange,
  searchQuery: controlledSearch,
  onSearchQueryChange,
}) => {
  const [localCompanySlug, setLocalCompanySlug] = useState<string>(
    COMPANY_INDEX[0]?.slug || 'google'
  );
  const activeCompanySlug =
    controlledCompanySlug && COMPANY_INDEX.some((c) => c.slug === controlledCompanySlug)
      ? controlledCompanySlug
      : localCompanySlug;

  const setActiveCompanySlug = (slug: string) => {
    setLocalCompanySlug(slug);
    onCompanyChange?.(slug);
  };

  const activeCompany: CompanyMeta | undefined = useMemo(
    () => COMPANY_INDEX.find((c) => c.slug === activeCompanySlug) || COMPANY_INDEX[0],
    [activeCompanySlug]
  );

  // Company dropdown picker state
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
    if (!q) return COMPANY_INDEX;
    return COMPANY_INDEX.filter(
      (c) => c.name.toLowerCase().includes(q) || c.slug.includes(q)
    );
  }, [companyFilter]);

  const popularCompanies = useMemo(
    () =>
      POPULAR_SLUGS.map((s) => COMPANY_INDEX.find((c) => c.slug === s)).filter(
        (c): c is CompanyMeta => Boolean(c)
      ),
    []
  );

  // Fetch company JSON on demand
  const [rawQuestions, setRawQuestions] = useState<CompanyQuestion[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeCompany) return;
    let cancelled = false;
    const cached = companyCache.get(activeCompany.slug);
    if (cached) {
      setRawQuestions(cached);
      setLoading(false);
      setLoadError(null);
      return;
    }
    setLoading(true);
    setLoadError(null);
    fetch(`/data/companies/${activeCompany.slug}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<CompanyQuestion[]>;
      })
      .then((data) => {
        if (cancelled) return;
        companyCache.set(activeCompany.slug, data);
        setRawQuestions(data);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'Failed to load company data');
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeCompany]);

  // Filters
  const [localSearch, setLocalSearch] = useState('');
  const search = controlledSearch !== undefined ? controlledSearch : localSearch;
  const setSearch = (val: string) => {
    setLocalSearch(val);
    onSearchQueryChange?.(val);
  };

  const [timeframe, setTimeframe] = useState<CompanyTimeframe>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [selectedTopic, setSelectedTopic] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortKey>('frequency-desc');
  const [onlyHasPlayCard, setOnlyHasPlayCard] = useState<boolean>(false);
  const [onlyUnsolved, setOnlyUnsolved] = useState<boolean>(false);
  const [onlyBookmarked, setOnlyBookmarked] = useState<boolean>(false);
  const [visibleCount, setVisibleCount] = useState<number>(60);
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(new Set());

  const toggleExpandTopics = (slug: string) => {
    setExpandedTopics((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  // Reset topic & pagination when switching companies
  useEffect(() => {
    setSelectedTopic('All');
    setVisibleCount(60);
    setTimeframe('all');
  }, [activeCompanySlug]);

  const resolvedItems: CompanyResolvedItem[] = useMemo(
    () => resolveCompanyItems(rawQuestions, problems),
    [rawQuestions, problems]
  );

  // Items active in the chosen timeframe
  const timeframeItems = useMemo(() => {
    if (timeframe === 'all') return resolvedItems;
    return resolvedItems.filter(({ question }) => question.freq[timeframe] !== undefined);
  }, [resolvedItems, timeframe]);

  // Available topics for current company & timeframe
  const topicOptions = useMemo(() => {
    const counts = new Map<string, number>();
    timeframeItems.forEach(({ question }) => {
      question.topics.forEach((t) => counts.set(t, (counts.get(t) || 0) + 1));
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([t, c]) => ({
        value: t,
        label: t === 'Database' ? `Database / SQL (${c})` : `${t} (${c})`,
      }));
  }, [timeframeItems]);

  // Summary stats
  const totalInTimeframe = timeframeItems.length;
  const solvedCount = useMemo(
    () => timeframeItems.filter((it) => solvedIds.has(it.storageId)).length,
    [timeframeItems, solvedIds]
  );
  const playCardCount = useMemo(
    () => timeframeItems.filter((it) => Boolean(it.linkedProblem)).length,
    [timeframeItems]
  );

  // Filter + sort
  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = timeframeItems.filter((item) => {
      const { question, linkedProblem, storageId } = item;
      if (selectedDifficulty !== 'All' && question.difficulty !== selectedDifficulty) return false;
      if (selectedTopic !== 'All' && !question.topics.includes(selectedTopic)) return false;
      if (onlyHasPlayCard && !linkedProblem) return false;
      if (onlyUnsolved && solvedIds.has(storageId)) return false;
      if (onlyBookmarked && !bookmarkedIds.has(storageId)) return false;
      if (q) {
        const extraAlias = question.topics.includes('Database') ? ' sql dbms' : '';
        const hay = `${question.title} ${question.slug} ${question.topics.join(' ')}${extraAlias}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const getFreq = (it: CompanyResolvedItem) =>
      it.question.freq[timeframe] ??
      it.question.freq.all ??
      it.question.freq['6m'] ??
      it.question.freq['3m'] ??
      it.question.freq['30d'] ??
      0;

    list.sort((a, b) => {
      switch (sortBy) {
        case 'frequency-desc':
          return getFreq(b) - getFreq(a) || a.question.title.localeCompare(b.question.title);
        case 'recent-first': {
          const ar = getLatestTimeframe(a.question.freq).rank;
          const br = getLatestTimeframe(b.question.freq).rank;
          return br - ar || getFreq(b) - getFreq(a);
        }
        case 'acceptance-desc':
          return (
            b.question.acceptance - a.question.acceptance ||
            a.question.title.localeCompare(b.question.title)
          );
        case 'playcard-first': {
          const ap = a.linkedProblem ? 1 : 0;
          const bp = b.linkedProblem ? 1 : 0;
          return bp - ap || getFreq(b) - getFreq(a);
        }
        case 'difficulty':
          return (
            (DIFF_ORDER[a.question.difficulty] || 9) - (DIFF_ORDER[b.question.difficulty] || 9) ||
            getFreq(b) - getFreq(a)
          );
        case 'name-asc':
          return a.question.title.localeCompare(b.question.title);
        default:
          return 0;
      }
    });

    return list;
  }, [
    timeframeItems,
    timeframe,
    search,
    selectedDifficulty,
    selectedTopic,
    onlyHasPlayCard,
    onlyUnsolved,
    onlyBookmarked,
    solvedIds,
    bookmarkedIds,
    sortBy,
  ]);

  const hasActiveFilters =
    search.trim() !== '' ||
    selectedDifficulty !== 'All' ||
    selectedTopic !== 'All' ||
    onlyHasPlayCard ||
    onlyUnsolved ||
    onlyBookmarked;

  const resetFilters = () => {
    setSearch('');
    setSelectedDifficulty('All');
    setSelectedTopic('All');
    setOnlyHasPlayCard(false);
    setOnlyUnsolved(false);
    setOnlyBookmarked(false);
    setVisibleCount(60);
  };

  const [companyMode, setCompanyMode] = useState<'tracker' | 'oa-code'>('tracker');

  return (
    <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 pt-8 space-y-6 animate-fade-in">
      {/* Sub-mode Toggle: LeetCode Company Tracker vs OA Code Bank */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCompanyMode('tracker')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-2 ${
            companyMode === 'tracker'
              ? 'bg-indigo-500/20 border-indigo-400/60 text-indigo-200 shadow-sm'
              : 'bg-[#0b1020]/90 border-white/10 text-slate-400 hover:text-white'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>LeetCode Company Tracker ({COMPANY_INDEX.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setCompanyMode('oa-code')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-2 ${
            companyMode === 'oa-code'
              ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200 shadow-sm'
              : 'bg-[#0b1020]/90 border-white/10 text-slate-400 hover:text-white'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Online Assessment (OA) Code Bank ({OA_CODE_TOTAL})</span>
        </button>
      </div>

      {companyMode === 'oa-code' ? (
        <OaCodeBankView
          solvedIds={solvedIds}
          bookmarkedIds={bookmarkedIds}
          onToggleSolved={onToggleSolved}
          onToggleBookmark={onToggleBookmark}
        />
      ) : (
        <>
          {/* Hero Banner */}
      <div className="relative overflow-visible rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-[#0f172a] via-[#0b1020] to-[#111827] p-6 sm:p-7 shadow-xl">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-mono">
              <Building2 className="w-3.5 h-3.5" />
              <span>COMPANY-WISE LEETCODE TRACKER · {COMPANY_INDEX.length} COMPANIES</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {activeCompany ? `${activeCompany.name} Coding Problems` : 'Company Prep'}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Browse {COMPANY_UNIQUE_PROBLEMS.toLocaleString()} unique LeetCode problems across{' '}
              {COMPANY_INDEX.length} companies with frequency, timeframe windows, acceptance rate,
              and instant <span className="text-cyan-300 font-semibold">Play Card</span> links to
              interactive visualizers.
            </p>
          </div>

          {/* Company Selector Dropdown */}
          <div className="relative shrink-0 w-full lg:w-80" ref={pickerRef}>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
              Select Company ({COMPANY_INDEX.length})
            </label>
            <button
              type="button"
              onClick={() => setPickerOpen((o) => !o)}
              className="w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-slate-900/90 border border-indigo-500/35 hover:border-indigo-400/60 text-left text-sm text-white transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Building2 className="w-4 h-4 text-indigo-400 shrink-0" />
                <span className="font-semibold truncate">{activeCompany?.name}</span>
                <span className="text-[11px] font-mono text-slate-400 shrink-0">
                  ({activeCompany?.totalAll})
                </span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 transition-transform ${
                  pickerOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {pickerOpen && (
              <div className="absolute right-0 mt-2 w-full sm:w-96 rounded-xl border border-white/15 bg-[#0c1222] shadow-2xl z-50 overflow-hidden">
                <div className="p-2.5 border-b border-white/10">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      autoFocus
                      value={companyFilter}
                      onChange={(e) => setCompanyFilter(e.target.value)}
                      placeholder={`Search ${COMPANY_INDEX.length} companies (e.g. Google, Stripe)...`}
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400"
                    />
                  </div>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-white/[0.05]">
                  {filteredCompanies.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-500">
                      No matching companies found.
                    </div>
                  ) : (
                    filteredCompanies.map((c) => {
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
                              ? 'bg-indigo-500/20 text-indigo-200'
                              : 'text-slate-200 hover:bg-white/[0.05]'
                          }`}
                        >
                          <span className="font-medium truncate">{c.name}</span>
                          <div
                            className="flex items-center gap-2 shrink-0 font-mono text-[11px]"
                            title="Easy / Medium / Hard problem counts"
                          >
                            <span className="text-emerald-400" title="Easy">{c.easy}E</span>
                            <span className="text-amber-400" title="Medium">{c.medium}M</span>
                            <span className="text-rose-400" title="Hard">{c.hard}H</span>
                            <span className="px-1.5 py-0.5 rounded bg-white/[0.06] text-slate-300" title="Total problems">
                              {c.totalAll}
                            </span>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Popular Company Quick Pills */}
        <div className="mt-5 pt-4 border-t border-white/10 flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 mr-1">
            Popular:
          </span>
          {popularCompanies.map((c) => {
            const active = c.slug === activeCompany?.slug;
            return (
              <button
                key={c.slug}
                type="button"
                onClick={() => setActiveCompanySlug(c.slug)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                  active
                    ? 'bg-indigo-500/25 border-indigo-400/60 text-indigo-200'
                    : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                {c.name}
                <span className="ml-1.5 text-[10px] font-mono opacity-70">{c.totalAll}</span>
              </button>
            );
          })}
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-5">
          <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Problems ({TIMEFRAME_LABELS.find((t) => t.id === timeframe)?.label})</span>
              <Layers className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="mt-1.5 text-2xl font-bold font-mono text-white">
              {totalInTimeframe}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {activeCompany?.easy ?? 0} Easy · {activeCompany?.medium ?? 0} Med ·{' '}
              {activeCompany?.hard ?? 0} Hard
            </div>
          </div>

          <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Play Cards Ready</span>
              <Sparkles className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="mt-1.5 text-2xl font-bold font-mono text-cyan-300">
              {playCardCount}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Interactive HTML visualizers linked
            </div>
          </div>

          <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Solved Progress</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="mt-1.5 text-2xl font-bold font-mono text-emerald-300">
              {solvedCount}{' '}
              <span className="text-sm text-slate-500 font-normal">/ {totalInTimeframe}</span>
            </div>
            <div className="mt-1.5 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-emerald-400 transition-all duration-300"
                style={{
                  width: `${
                    totalInTimeframe > 0 ? Math.round((solvedCount / totalInTimeframe) * 100) : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>30-Day Hot</span>
              <Flame className="w-4 h-4 text-amber-400" />
            </div>
            <div className="mt-1.5 text-2xl font-bold font-mono text-amber-300">
              {activeCompany?.counts['30d'] ?? 0}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Asked in the last 30 days
            </div>
          </div>
        </div>
      </div>

      {/* Timeframe Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {TIMEFRAME_LABELS.map((tf) => {
          const count = activeCompany?.counts[tf.id] ?? 0;
          const isActive = timeframe === tf.id;
          return (
            <button
              key={tf.id}
              type="button"
              onClick={() => {
                setTimeframe(tf.id);
                setVisibleCount(60);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer flex items-center gap-2 ${
                isActive
                  ? 'bg-indigo-500/20 border-indigo-400/60 text-indigo-200 shadow-sm'
                  : 'bg-[#0b1020]/90 border-white/10 text-slate-400 hover:text-white hover:border-white/20'
              }`}
            >
              <span>{tf.label}</span>
              <span className="px-1.5 py-0.5 rounded bg-white/[0.07] font-mono text-[10px]">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filter & Sort Bar */}
      <div className="rounded-2xl border border-white/10 bg-[#0b1020]/90 p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(60);
              }}
              placeholder="Search title, slug, or topic (e.g. Dynamic Programming)..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400"
            />
          </div>

          <CurvedSelect
            value={selectedDifficulty}
            onChange={(v) => {
              setSelectedDifficulty(v);
              setVisibleCount(60);
            }}
            options={[
              { value: 'All', label: 'Difficulty: All' },
              { value: 'Easy', label: 'Easy' },
              { value: 'Medium', label: 'Medium' },
              { value: 'Hard', label: 'Hard' },
            ]}
          />

          <CurvedSelect
            value={selectedTopic}
            onChange={(v) => {
              setSelectedTopic(v);
              setVisibleCount(60);
            }}
            options={[{ value: 'All', label: 'Topic: All' }, ...topicOptions]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyHasPlayCard((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer flex items-center gap-1.5 ${
                onlyHasPlayCard
                  ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                  : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <Play className="w-3 h-3" />
              Play Card Ready
            </button>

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
            <CurvedSelect
              align="right"
              value={sortBy}
              onChange={(v) => setSortBy(v as SortKey)}
              options={[
                { value: 'frequency-desc', label: 'Sort: Frequency (high → low)' },
                { value: 'recent-first', label: 'Sort: Recently Asked' },
                { value: 'acceptance-desc', label: 'Sort: Acceptance (high → low)' },
                { value: 'playcard-first', label: 'Sort: Play Cards First' },
                { value: 'difficulty', label: 'Sort: Difficulty' },
                { value: 'name-asc', label: 'Sort: Title (A → Z)' },
              ]}
            />
            <span className="text-xs font-mono text-slate-400">
              {filteredItems.length} of {totalInTimeframe}
            </span>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-white/10 bg-[#0b1020]/90 overflow-hidden">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-400 text-sm">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
            <span>Loading {activeCompany?.name} problems...</span>
          </div>
        ) : loadError ? (
          <div className="py-16 text-center text-rose-400 text-sm">
            Failed to load company dataset ({loadError}).
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="py-16 text-center text-slate-400 text-sm">
            No problems match the current filters.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[1020px]">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.02] text-[11px] font-mono uppercase tracking-wider text-slate-400">
                    <th className="py-3 px-3 w-16">✓ ★</th>
                    <th className="py-3 px-4 w-[22%]">Problem</th>
                    <th className="py-3 px-3 w-[11%]">Play Card</th>
                    <th className="py-3 px-3 w-[9%]">Difficulty</th>
                    <th className="py-3 px-4 w-[23%]">Topics</th>
                    <th className="py-3 px-3 w-[10%]">When Asked</th>
                    <th className="py-3 px-3 w-[11%]">Frequency</th>
                    <th className="py-3 px-3 w-[8%] text-center">Acceptance</th>
                    <th className="py-3 px-4 w-[6%] text-right">LeetCode</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-xs">
                  {filteredItems.slice(0, visibleCount).map((item) => {
                    const { question: q, linkedProblem, storageId } = item;
                    const isSolved = solvedIds.has(storageId);
                    const isBookmarked = bookmarkedIds.has(storageId);
                    const solCount = linkedProblem?.solutions?.length || 0;
                    const freqVal =
                      q.freq[timeframe] ??
                      q.freq.all ??
                      q.freq['6m'] ??
                      q.freq['3m'] ??
                      q.freq['30d'] ??
                      0;
                    const latestTf = getLatestTimeframe(q.freq);
                    const tfTooltip = TIMEFRAME_LABELS.filter((t) => q.freq[t.id] !== undefined)
                      .map((t) => `${t.label}: ${q.freq[t.id]?.toFixed(1)}%`)
                      .join(' · ');

                    return (
                      <tr
                        key={q.slug}
                        onClick={() => {
                          if (linkedProblem) {
                            onExplore(linkedProblem);
                          } else {
                            window.open(q.link, '_blank', 'noopener,noreferrer');
                          }
                        }}
                        className={`hover:bg-white/[0.04] transition-colors cursor-pointer ${
                          isSolved ? 'opacity-70' : ''
                        }`}
                      >
                        {/* Mark */}
                        <td
                          className="py-2.5 px-3 whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => onToggleSolved(storageId)}
                              title={isSolved ? 'Mark unsolved' : 'Mark solved'}
                              className={`w-5 h-5 rounded flex items-center justify-center border transition-colors cursor-pointer ${
                                isSolved
                                  ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                                  : 'bg-white/[0.03] border-white/15 text-slate-500 hover:text-white'
                              }`}
                            >
                              <Check className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => onToggleBookmark(storageId)}
                              title={isBookmarked ? 'Remove bookmark' : 'Bookmark'}
                              className={`w-5 h-5 rounded flex items-center justify-center transition-colors cursor-pointer ${
                                isBookmarked
                                  ? 'text-amber-400'
                                  : 'text-slate-500 hover:text-amber-300'
                              }`}
                            >
                              <Star
                                className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-400' : ''}`}
                              />
                            </button>
                          </div>
                        </td>

                        {/* Title */}
                        <td className="py-2.5 px-3">
                          <div
                            className={`font-semibold ${
                              isSolved ? 'line-through text-slate-400' : 'text-slate-100'
                            }`}
                          >
                            {q.title}
                          </div>
                        </td>

                        {/* Play Card */}
                        <td
                          className="py-2.5 px-3 whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {linkedProblem ? (
                            <button
                              onClick={() => onExplore(linkedProblem)}
                              title={
                                solCount > 1
                                  ? `Open ${solCount} visualizers`
                                  : 'Open interactive visualizer'
                              }
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 border border-cyan-400/40 text-cyan-200 hover:border-cyan-300 text-[11px] font-semibold transition-all cursor-pointer"
                            >
                              <Play className="w-3 h-3 fill-cyan-300 text-cyan-300" />
                              Play Card
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/[0.03] border border-white/10 text-[11px] text-slate-500">
                              <Clock className="w-3 h-3" />
                              Coming Soon
                            </span>
                          )}
                        </td>

                        {/* Difficulty */}
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <DifficultyBadge difficulty={q.difficulty} />
                        </td>

                        {/* Topics */}
                        <td className="py-2.5 px-4" onClick={(e) => e.stopPropagation()}>
                          {q.topics.length > 0 ? (
                            <div className="flex flex-wrap items-center gap-1">
                              {(expandedTopics.has(q.slug) ? q.topics : q.topics.slice(0, 3)).map((t) => (
                                <span
                                  key={t}
                                  className="px-1.5 py-0.5 rounded bg-white/[0.05] text-[10px] text-slate-300 border border-white/[0.06] whitespace-nowrap"
                                >
                                  {t}
                                </span>
                              ))}
                              {q.topics.length > 3 && (
                                <button
                                  type="button"
                                  onClick={() => toggleExpandTopics(q.slug)}
                                  title={
                                    expandedTopics.has(q.slug)
                                      ? 'Show fewer topics'
                                      : `Show all ${q.topics.length} topics`
                                  }
                                  className="px-1.5 py-0.5 rounded bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/30 text-[10px] font-mono text-indigo-300 transition-colors cursor-pointer"
                                >
                                  {expandedTopics.has(q.slug)
                                    ? 'less'
                                    : `+${q.topics.length - 3}`}
                                </button>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-600">—</span>
                          )}
                        </td>

                        {/* When Asked */}
                        <td className="py-2.5 px-3 whitespace-nowrap" title={tfTooltip}>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-medium ${latestTf.badgeClass}`}
                          >
                            {latestTf.key === '30d' && <Flame className="w-3 h-3" />}
                            {latestTf.label}
                          </span>
                        </td>

                        {/* Frequency */}
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-indigo-400 to-cyan-400"
                                style={{ width: `${Math.min(100, Math.max(0, freqVal))}%` }}
                              />
                            </div>
                            <span className="font-mono text-slate-300 text-[11px]">
                              {freqVal.toFixed(1)}%
                            </span>
                          </div>
                        </td>

                        {/* Acceptance */}
                        <td className="py-2.5 px-3 whitespace-nowrap text-center font-mono tabular-nums text-slate-300">
                          {q.acceptance > 0 ? `${q.acceptance.toFixed(1)}%` : '—'}
                        </td>

                        {/* LeetCode */}
                        <td
                          className="py-2.5 px-3 whitespace-nowrap text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <a
                            href={q.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-amber-300/90 hover:text-amber-200 font-medium"
                          >
                            <span>Solve</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {visibleCount < filteredItems.length && (
              <div className="p-4 border-t border-white/10 flex items-center justify-center gap-3 bg-white/[0.01]">
                <button
                  type="button"
                  onClick={() => setVisibleCount((v) => v + 60)}
                  className="px-4 py-2 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/40 text-xs font-semibold text-indigo-200 transition-colors cursor-pointer"
                >
                  Load 60 More ({filteredItems.length - visibleCount} remaining)
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleCount(filteredItems.length)}
                  className="px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs text-slate-300 transition-colors cursor-pointer"
                >
                  Show All ({filteredItems.length})
                </button>
              </div>
            )}
          </>
        )}
      </div>
        </>
      )}
    </div>
  );
};
