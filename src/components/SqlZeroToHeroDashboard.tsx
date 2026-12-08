import React, { useEffect, useMemo, useState } from 'react';
import {
  Database,
  Search,
  BookOpen,
  CheckCircle2,
  Check,
  Star,
  Loader2,
  Image as ImageIcon,
  RotateCcw,
  Layers,
  Code2,
  Building2,
  Sparkles,
} from 'lucide-react';
import {
  SQL_COURSE_INDEX,
  type SqlCourseCategory,
  type SqlCourseDoc,
  type SqlCourseMeta,
} from '../data/sqlCourseIndex';
import { FormattedStudyContent } from './FormattedStudyContent';

const SQL_COURSE_STORAGE_KEY = 'dsa_atlas_sql_zero_to_hero_v1';
const sqlDocCache = new Map<string, SqlCourseDoc>();

interface StoredSqlProgress {
  completed: string[];
  bookmarked: string[];
}

function loadSqlProgress(): StoredSqlProgress {
  try {
    const raw = localStorage.getItem(SQL_COURSE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        completed: Array.isArray(parsed.completed) ? parsed.completed : [],
        bookmarked: Array.isArray(parsed.bookmarked) ? parsed.bookmarked : [],
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return { completed: [], bookmarked: [] };
}

const CAT_TABS: { id: 'all' | SqlCourseCategory; label: string; icon: React.ElementType }[] = [
  { id: 'all', label: 'All Modules', icon: Layers },
  { id: 'docs', label: 'Course Chapters (00–13)', icon: BookOpen },
  { id: 'leetcode', label: 'LeetCode SQL 50', icon: Code2 },
  { id: 'interview', label: 'Interview Sets', icon: Sparkles },
  { id: 'company', label: 'Accenture & TCS SQL', icon: Building2 },
  { id: 'bonus', label: 'Bonus Patterns', icon: Database },
  { id: 'overview', label: 'Course Overview', icon: BookOpen },
];

interface Props {
  selectedSlug?: string;
  onSelectSlug?: (slug: string) => void;
}

export const SqlZeroToHeroDashboard: React.FC<Props> = ({
  selectedSlug: controlledSlug,
  onSelectSlug,
}) => {
  const [progress, setProgress] = useState<StoredSqlProgress>(() => loadSqlProgress());

  useEffect(() => {
    try {
      localStorage.setItem(SQL_COURSE_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage write errors
    }
  }, [progress]);

  const completedSet = useMemo(() => new Set(progress.completed), [progress.completed]);
  const bookmarkedSet = useMemo(() => new Set(progress.bookmarked), [progress.bookmarked]);

  const toggleCompleted = (slug: string) => {
    setProgress((prev) => ({
      ...prev,
      completed: prev.completed.includes(slug)
        ? prev.completed.filter((s) => s !== slug)
        : [...prev.completed, slug],
    }));
  };

  const toggleBookmarked = (slug: string) => {
    setProgress((prev) => ({
      ...prev,
      bookmarked: prev.bookmarked.includes(slug)
        ? prev.bookmarked.filter((s) => s !== slug)
        : [...prev.bookmarked, slug],
    }));
  };

  const [selectedCategory, setSelectedCategory] = useState<'all' | SqlCourseCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyDiagrams, setOnlyDiagrams] = useState(false);
  const [onlyUnread, setOnlyUnread] = useState(false);

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SQL_COURSE_INDEX.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (onlyDiagrams && !item.hasDiagram && !item.sourcePath.includes('00-sample-database')) {
        return false;
      }
      if (onlyUnread && completedSet.has(item.slug)) return false;
      if (q) {
        const hay = `${item.title} ${item.categoryLabel} ${item.sourcePath}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedCategory, searchQuery, onlyDiagrams, onlyUnread, completedSet]);

  const [localSlug, setLocalSlug] = useState<string>(SQL_COURSE_INDEX[0]?.slug || '');
  const activeSlug =
    controlledSlug && SQL_COURSE_INDEX.some((d) => d.slug === controlledSlug)
      ? controlledSlug
      : localSlug;

  const setActiveSlug = (slug: string) => {
    setLocalSlug(slug);
    onSelectSlug?.(slug);
  };

  const effectiveSlug = filteredList.some((d) => d.slug === activeSlug)
    ? activeSlug
    : filteredList[0]?.slug || '';

  const [doc, setDoc] = useState<SqlCourseDoc | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!effectiveSlug) return;
    let cancelled = false;
    const cached = sqlDocCache.get(effectiveSlug);
    if (cached) {
      setDoc(cached);
      setLoading(false);
      setLoadError(null);
      return;
    }
    setLoading(true);
    setLoadError(null);
    fetch(`/data/sql-course/${effectiveSlug}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<SqlCourseDoc>;
      })
      .then((data) => {
        if (cancelled) return;
        sqlDocCache.set(effectiveSlug, data);
        setDoc(data);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'Failed to load module');
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [effectiveSlug]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: SQL_COURSE_INDEX.length };
    for (const item of SQL_COURSE_INDEX) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, []);

  const completionPct =
    SQL_COURSE_INDEX.length > 0
      ? Math.round((completedSet.size / SQL_COURSE_INDEX.length) * 100)
      : 0;

  return (
    <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 pt-8 space-y-6 animate-fade-in">
      {/* Hero Banner */}
      <div className="rounded-2xl border border-sky-500/25 bg-gradient-to-br from-[#0b1726] via-[#0b1020] to-[#111827] p-6 sm:p-7 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-mono">
              <Database className="w-3.5 h-3.5" />
              <span>MYSQL 8.0+ COMPLETE CURRICULUM · {SQL_COURSE_INDEX.length} MODULES</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              SQL Zero to Hero
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Full MySQL guide from fundamentals (Filtering, JOINs, Subqueries, Window Functions,
              Common Table Expressions / CTEs, Indexes) to LeetCode SQL 50, interview sets, Accenture
              &amp; TCS SQL questions, and visual Entity-Relationship (ER) &amp; B-Tree diagrams.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="rounded-xl bg-white/[0.03] border border-white/10 px-4 py-3 text-center">
              <div className="text-[11px] font-mono text-slate-400">Modules</div>
              <div className="text-2xl font-bold font-mono text-white mt-0.5">
                {SQL_COURSE_INDEX.length}
              </div>
            </div>
            <div className="rounded-xl bg-white/[0.03] border border-white/10 px-4 py-3 text-center">
              <div className="text-[11px] font-mono text-slate-400">Completed</div>
              <div className="text-2xl font-bold font-mono text-emerald-300 mt-0.5">
                {completedSet.size}{' '}
                <span className="text-xs text-slate-500">({completionPct}%)</span>
              </div>
            </div>
            <div className="rounded-xl bg-white/[0.03] border border-white/10 px-4 py-3 text-center">
              <div className="text-[11px] font-mono text-slate-400">Diagrams</div>
              <div className="text-2xl font-bold font-mono text-sky-300 mt-0.5">3</div>
            </div>
          </div>
        </div>

        {/* Visual Diagrams Quick Strip */}
        <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center gap-2.5">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mr-1">
            <ImageIcon className="w-3.5 h-3.5 text-sky-400" />
            Quick Jump to Diagrams:
          </span>
          {[
            { slug: '00-sample-database', label: 'Sample Database ER Diagram' },
            { slug: '03-joins', label: 'MySQL JOINs Visual Reference (joins.png)' },
            { slug: '13-indexes', label: 'B-Tree Indexing Architecture (Indexing.png)' },
          ].map((d) => (
            <button
              key={d.slug}
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
                setOnlyDiagrams(false);
                setActiveSlug(d.slug);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                effectiveSlug === d.slug
                  ? 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                  : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category & Filter Bar */}
      <div className="rounded-2xl border border-white/10 bg-[#0b1020]/90 p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {CAT_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                    : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                <span className="px-1.5 py-0.5 rounded bg-white/[0.07] font-mono text-[10px]">
                  {categoryCounts[tab.id] || 0}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search SQL chapters, LeetCode sets, window functions, CTEs..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlyDiagrams((v) => !v)}
            className={`px-3 py-2 rounded-xl text-xs font-medium border cursor-pointer flex items-center gap-1.5 ${
              onlyDiagrams
                ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            With Diagrams
          </button>

          <button
            type="button"
            onClick={() => setOnlyUnread((v) => !v)}
            className={`px-3 py-2 rounded-xl text-xs font-medium border cursor-pointer ${
              onlyUnread
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            Unread Only
          </button>

          {(searchQuery || selectedCategory !== 'all' || onlyDiagrams || onlyUnread) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setOnlyDiagrams(false);
                setOnlyUnread(false);
              }}
              className="px-2.5 py-2 rounded-xl text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Master-Detail Reader — matched heights + natural scroll chaining */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Sidebar Curriculum */}
        <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-[#0b1020]/90 overflow-hidden flex flex-col h-[360px] lg:h-[780px]">
          <div className="px-4 py-3 border-b border-white/10 text-xs font-mono text-slate-400">
            CURRICULUM MODULES ({filteredList.length})
          </div>
          <div className="overflow-y-auto smooth-scroll divide-y divide-white/[0.05] flex-1">
            {filteredList.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No matching SQL modules found.
              </div>
            ) : (
              filteredList.map((item: SqlCourseMeta) => {
                const active = item.slug === effectiveSlug;
                const done = completedSet.has(item.slug);
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => setActiveSlug(item.slug)}
                    className={`w-full px-4 py-3 text-left transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                      active
                        ? 'bg-sky-500/20 border-l-2 border-sky-400'
                        : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div
                        className={`text-xs font-semibold ${
                          done ? 'text-emerald-300' : 'text-slate-100'
                        }`}
                      >
                        {item.title}
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-[10px] font-mono text-slate-400">
                        <span>{item.categoryLabel}</span>
                        {(item.hasDiagram || item.slug === '00-sample-database') && (
                          <span className="px-1.5 py-0.2 rounded bg-sky-500/15 text-sky-300 border border-sky-400/25">
                            Diagram
                          </span>
                        )}
                      </div>
                    </div>
                    {done && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Reader — exact same height as left card, smooth scroll to last line */}
        <div className="lg:col-span-8 rounded-2xl border border-white/10 bg-[#0b1020]/90 p-6 min-w-0 h-[560px] lg:h-[780px] overflow-y-auto smooth-scroll transform-gpu">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400 text-sm">
              <Loader2 className="w-6 h-6 animate-spin text-sky-400" />
              <span>Loading SQL module...</span>
            </div>
          ) : loadError ? (
            <div className="py-20 text-center text-rose-400 text-sm">
              Failed to load SQL module ({loadError}).
            </div>
          ) : !doc ? (
            <div className="py-20 text-center text-slate-500 text-sm">
              Select a module on the left to begin.
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-white/10">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-[11px] font-mono text-sky-300">
                    {doc.categoryLabel} · {doc.sourcePath}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-2">
                    {doc.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleCompleted(doc.slug)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 cursor-pointer ${
                      completedSet.has(doc.slug)
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                        : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    {completedSet.has(doc.slug) ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                    ) : (
                      <Check className="w-3.5 h-3.5" />
                    )}
                    <span>{completedSet.has(doc.slug) ? 'Completed' : 'Mark Completed'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleBookmarked(doc.slug)}
                    className={`p-2 rounded-xl border cursor-pointer ${
                      bookmarkedSet.has(doc.slug)
                        ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                        : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-amber-300'
                    }`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        bookmarkedSet.has(doc.slug) ? 'fill-amber-400' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>

              <FormattedStudyContent content={doc.content} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
