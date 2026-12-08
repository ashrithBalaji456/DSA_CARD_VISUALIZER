import React, { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Brain,
  MessageSquareText,
  BarChart2,
  Building2,
  BookOpen,
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  Check,
  Star,
  Eye,
  EyeOff,
  Loader2,
  Sparkles,
} from 'lucide-react';
import {
  APTITUDE_COMPANY_GUIDES,
  APTITUDE_TOPICS_INDEX,
  type AptitudeTopicData,
  type AptitudeTopicSection,
} from '../data/aptitudeTopicsIndex';

interface Props {
  solvedIds: Set<string>;
  bookmarkedIds: Set<string>;
  onToggleSolved: (id: string) => void;
  onToggleBookmark: (id: string) => void;
}

type CategoryKey = AptitudeTopicSection | 'company-guide';
type InnerTab = 'practice' | 'formulas' | 'notes' | 'mistakes';

const topicCache = new Map<string, AptitudeTopicData>();

const SECTION_META: {
  key: CategoryKey;
  label: string;
  icon: React.ElementType;
  accent: string;
}[] = [
  {
    key: 'quantitative',
    label: 'Quantitative (18)',
    icon: Calculator,
    accent: 'text-emerald-300 border-emerald-400/50 bg-emerald-500/20',
  },
  {
    key: 'reasoning',
    label: 'Logical Reasoning (13)',
    icon: Brain,
    accent: 'text-cyan-300 border-cyan-400/50 bg-cyan-500/20',
  },
  {
    key: 'verbal',
    label: 'Verbal Ability (7)',
    icon: MessageSquareText,
    accent: 'text-indigo-300 border-indigo-400/50 bg-indigo-500/20',
  },
  {
    key: 'data-interpretation',
    label: 'Data Interpretation (4)',
    icon: BarChart2,
    accent: 'text-amber-300 border-amber-400/50 bg-amber-500/20',
  },
  {
    key: 'company-guide',
    label: 'Company Exam Patterns (8)',
    icon: Building2,
    accent: 'text-purple-300 border-purple-400/50 bg-purple-500/20',
  },
];

function formatMarkdownClean(md: string): string {
  return md
    .replace(/^#{1,3}\s+/gm, '')
    .replace(/```text\n?/g, '')
    .replace(/```\n?/g, '')
    .replace(/\*\*/g, '')
    .trim();
}

export const AptitudeTopicsView: React.FC<Props> = ({
  solvedIds,
  bookmarkedIds,
  onToggleSolved,
  onToggleBookmark,
}) => {
  const [selectedSection, setSelectedSection] = useState<CategoryKey>('quantitative');
  const [selectedSlug, setSelectedSlug] = useState<string>(
    APTITUDE_TOPICS_INDEX[0]?.slug || 'quantitative-number-system'
  );
  const [innerTab, setInnerTab] = useState<InnerTab>('practice');
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());

  const sectionItems = useMemo(() => {
    if (selectedSection === 'company-guide') {
      return APTITUDE_COMPANY_GUIDES.map((g) => ({
        slug: g.slug,
        name: g.name,
        questionCount: g.questionCount,
      }));
    }
    return APTITUDE_TOPICS_INDEX.filter((t) => t.section === selectedSection).map((t) => ({
      slug: t.slug,
      name: t.name,
      questionCount: t.questionCount,
    }));
  }, [selectedSection]);

  // Ensure selectedSlug belongs to active section
  useEffect(() => {
    if (sectionItems.length > 0 && !sectionItems.some((i) => i.slug === selectedSlug)) {
      setSelectedSlug(sectionItems[0].slug);
    }
  }, [sectionItems, selectedSlug]);

  const [topicData, setTopicData] = useState<AptitudeTopicData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedSlug) return;
    let cancelled = false;
    const cached = topicCache.get(selectedSlug);
    if (cached) {
      setTopicData(cached);
      setLoading(false);
      setLoadError(null);
      setInnerTab(cached.questions.length > 0 ? 'practice' : 'formulas');
      return;
    }
    setLoading(true);
    setLoadError(null);
    fetch(`/data/aptitude-topics/${selectedSlug}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<AptitudeTopicData>;
      })
      .then((data) => {
        if (cancelled) return;
        topicCache.set(selectedSlug, data);
        setTopicData(data);
        setLoading(false);
        setInnerTab(data.questions.length > 0 ? 'practice' : 'formulas');
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'Failed to load topic');
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedSlug]);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const isGuide = topicData?.section === 'company-guide';

  return (
    <div className="space-y-6">
      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {SECTION_META.map((sec) => {
          const Icon = sec.icon;
          const active = selectedSection === sec.key;
          return (
            <button
              key={sec.key}
              type="button"
              onClick={() => setSelectedSection(sec.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-2 ${
                active
                  ? sec.accent
                  : 'bg-[#0b1020]/90 border-white/10 text-slate-400 hover:text-white hover:border-white/20'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{sec.label}</span>
            </button>
          );
        })}
      </div>

      {/* Topic Selector Grid */}
      <div className="rounded-2xl border border-white/10 bg-[#0b1020]/90 p-4">
        <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-3">
          Select Topic ({sectionItems.length})
        </div>
        <div className="flex flex-wrap gap-2">
          {sectionItems.map((item) => {
            const active = item.slug === selectedSlug;
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => setSelectedSlug(item.slug)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer flex items-center gap-2 ${
                  active
                    ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200 shadow-sm'
                    : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                <span>{item.name}</span>
                {item.questionCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-white/[0.07] font-mono text-[10px] text-slate-300">
                    {item.questionCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Topic Content Workspace */}
      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-400 text-sm rounded-2xl border border-white/10 bg-[#0b1020]/90">
          <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
          <span>Loading topic study material...</span>
        </div>
      ) : loadError || !topicData ? (
        <div className="py-16 text-center text-rose-400 text-sm rounded-2xl border border-white/10 bg-[#0b1020]/90">
          Failed to load topic ({loadError}).
        </div>
      ) : (
        <div className="space-y-4">
          {/* Topic Header & Inner Study Tabs */}
          <div className="rounded-2xl border border-white/10 bg-[#0b1020]/90 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-300">
                {topicData.sectionLabel}
              </div>
              <h2 className="text-xl font-extrabold text-white mt-0.5">{topicData.name}</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {topicData.questions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setInnerTab('practice')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-1.5 ${
                    innerTab === 'practice'
                      ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                      : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {isGuide ? 'Previous Questions' : 'Practice'} ({topicData.questions.length})
                  </span>
                </button>
              )}

              {topicData.formulas && (
                <button
                  type="button"
                  onClick={() => setInnerTab('formulas')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-1.5 ${
                    innerTab === 'formulas'
                      ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                      : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>{isGuide ? 'Exam Pattern & Syllabus' : 'Formulas & Shortcuts'}</span>
                </button>
              )}

              {!isGuide && topicData.notes && (
                <button
                  type="button"
                  onClick={() => setInnerTab('notes')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-1.5 ${
                    innerTab === 'notes'
                      ? 'bg-indigo-500/20 border-indigo-400/60 text-indigo-200'
                      : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Concept Notes</span>
                </button>
              )}

              {!isGuide && topicData.mistakes && (
                <button
                  type="button"
                  onClick={() => setInnerTab('mistakes')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-1.5 ${
                    innerTab === 'mistakes'
                      ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                      : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Common Mistakes</span>
                </button>
              )}
            </div>
          </div>

          {/* Inner Tab: Practice Questions */}
          {innerTab === 'practice' && (
            <div className="space-y-4">
              {topicData.questions.map((q) => {
                const isSolved = solvedIds.has(q.id);
                const isBookmarked = bookmarkedIds.has(q.id);
                const isRevealed = revealedIds.has(q.id);

                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl border p-5 transition-all bg-[#0b1020]/90 ${
                      isSolved
                        ? 'border-emerald-500/30 bg-emerald-950/10'
                        : 'border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10 font-mono text-xs font-bold text-slate-200">
                          Q{q.number}
                        </span>
                        {q.title && (
                          <span className="text-sm font-bold text-white">{q.title}</span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleSolved(q.id)}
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
                          onClick={() => onToggleBookmark(q.id)}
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

                    <div className="text-sm text-slate-200 whitespace-pre-line leading-relaxed">
                      {formatMarkdownClean(q.question)}
                    </div>

                    {(q.solution || q.answer) && (
                      <div className="mt-4 pt-3 border-t border-white/[0.07]">
                        <button
                          type="button"
                          onClick={() => toggleReveal(q.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/35 text-xs font-semibold text-cyan-200 transition-colors cursor-pointer"
                        >
                          {isRevealed ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>Hide Solution</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>Show Solution &amp; Answer</span>
                            </>
                          )}
                        </button>

                        {isRevealed && (
                          <div className="mt-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-sm text-emerald-100 whitespace-pre-line leading-relaxed space-y-2">
                            {q.answer && (
                              <div className="text-xs font-mono font-bold text-emerald-300">
                                Answer: {q.answer}
                              </div>
                            )}
                            {q.solution && (
                              <div className="text-slate-200 text-xs sm:text-sm">
                                {formatMarkdownClean(q.solution)}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Inner Tabs: Formulas / Notes / Mistakes */}
          {innerTab !== 'practice' && (
            <div className="rounded-2xl border border-white/10 bg-[#0b1020]/90 p-6">
              <pre className="whitespace-pre-wrap font-sans text-sm text-slate-200 leading-relaxed">
                {innerTab === 'formulas'
                  ? formatMarkdownClean(topicData.formulas)
                  : innerTab === 'notes'
                  ? formatMarkdownClean(topicData.notes)
                  : formatMarkdownClean(topicData.mistakes)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
