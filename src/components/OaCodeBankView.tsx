import React, { useEffect, useMemo, useState } from 'react';
import {
  Code2,
  Search,
  CheckCircle2,
  Check,
  Star,
  Copy,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import {
  OA_CODE_INDEX,
  OA_CODE_TOTAL,
  type OaCodeCompanyMeta,
  type OaCodeProblem,
} from '../data/oaCodeIndex';

interface Props {
  solvedIds: Set<string>;
  bookmarkedIds: Set<string>;
  onToggleSolved: (id: string) => void;
  onToggleBookmark: (id: string) => void;
}

const oaCache = new Map<string, OaCodeProblem[]>();

export const OaCodeBankView: React.FC<Props> = ({
  solvedIds,
  bookmarkedIds,
  onToggleSolved,
  onToggleBookmark,
}) => {
  const [selectedCompanySlug, setSelectedCompanySlug] = useState<string>(
    OA_CODE_INDEX[0]?.slug || ''
  );
  const [companyFilter, setCompanyFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLang, setSelectedLang] = useState<string>('All');
  const [onlyUnsolved, setOnlyUnsolved] = useState(false);

  const [problems, setProblems] = useState<OaCodeProblem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedProblemId, setSelectedProblemId] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeCompany: OaCodeCompanyMeta | undefined = useMemo(
    () => OA_CODE_INDEX.find((c) => c.slug === selectedCompanySlug) || OA_CODE_INDEX[0],
    [selectedCompanySlug]
  );

  useEffect(() => {
    if (!activeCompany) return;
    let cancelled = false;
    const cached = oaCache.get(activeCompany.slug);
    if (cached) {
      setProblems(cached);
      setSelectedProblemId(cached[0]?.id || '');
      setLoading(false);
      setLoadError(null);
      return;
    }
    setLoading(true);
    setLoadError(null);
    fetch(`/data/oa-code/${activeCompany.slug}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<OaCodeProblem[]>;
      })
      .then((data) => {
        if (cancelled) return;
        oaCache.set(activeCompany.slug, data);
        setProblems(data);
        setSelectedProblemId(data[0]?.id || '');
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'Failed to load OA code');
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeCompany]);

  const filteredCompanies = useMemo(() => {
    const q = companyFilter.trim().toLowerCase();
    if (!q) return OA_CODE_INDEX;
    return OA_CODE_INDEX.filter((c) => c.name.toLowerCase().includes(q));
  }, [companyFilter]);

  const languages = useMemo(() => {
    const set = new Set<string>();
    problems.forEach((p) => set.add(p.language));
    return ['All', ...Array.from(set).sort()];
  }, [problems]);

  const filteredProblems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return problems.filter((p) => {
      const storageId = `oa-code-${p.id}`;
      if (selectedLang !== 'All' && p.language !== selectedLang) return false;
      if (onlyUnsolved && solvedIds.has(storageId)) return false;
      if (q) {
        const hay = `${p.title} ${p.source} ${p.language}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [problems, selectedLang, onlyUnsolved, searchQuery, solvedIds]);

  const activeProblem = useMemo(
    () =>
      filteredProblems.find((p) => p.id === selectedProblemId) || filteredProblems[0] || null,
    [filteredProblems, selectedProblemId]
  );

  const handleCopy = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-5">
      {/* Company Chips & Search */}
      <div className="rounded-2xl border border-white/10 bg-[#0b1020]/90 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Code2 className="w-4 h-4 text-cyan-400" />
              <span>
                Company OA Coding Solutions ({OA_CODE_TOTAL} across {OA_CODE_INDEX.length}{' '}
                Companies)
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Deduplicated C++, Python, and Java OA solutions extracted from campus OA archives.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
              placeholder="Filter companies..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pt-1">
          {filteredCompanies.map((c) => {
            const active = c.slug === activeCompany?.slug;
            return (
              <button
                key={c.slug}
                type="button"
                onClick={() => {
                  setSelectedCompanySlug(c.slug);
                  setSelectedLang('All');
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                    : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08]'
                }`}
              >
                {c.name}
                <span className="ml-1.5 text-[10px] font-mono opacity-75">{c.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters for selected company */}
      <div className="rounded-2xl border border-white/10 bg-[#0b1020]/90 p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${activeCompany?.name || ''} OA problems...`}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {languages.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setSelectedLang(lang)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-medium border cursor-pointer ${
                selectedLang === lang
                  ? 'bg-indigo-500/20 border-indigo-400/50 text-indigo-200'
                  : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setOnlyUnsolved((v) => !v)}
          className={`px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer ${
            onlyUnsolved
              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
              : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
          }`}
        >
          Unsolved Only
        </button>

        {(searchQuery || selectedLang !== 'All' || onlyUnsolved) && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedLang('All');
              setOnlyUnsolved(false);
            }}
            className="px-2.5 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        )}
      </div>

      {/* Master-Detail Code Viewer — matched heights + natural scroll chaining */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-[#0b1020]/90 overflow-hidden flex flex-col h-[340px] lg:h-[min(640px,calc(100vh-10rem))]">
          <div className="px-4 py-3 border-b border-white/10 text-xs font-mono text-slate-400">
            PROBLEMS ({filteredProblems.length})
          </div>
          <div className="overflow-y-auto divide-y divide-white/[0.05] flex-1">
            {loading ? (
              <div className="p-8 flex justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
              </div>
            ) : filteredProblems.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No OA problems match filters.
              </div>
            ) : (
              filteredProblems.map((p) => {
                const storageId = `oa-code-${p.id}`;
                const active = p.id === activeProblem?.id;
                const solved = solvedIds.has(storageId);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedProblemId(p.id)}
                    className={`w-full px-4 py-3 text-left transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                      active
                        ? 'bg-cyan-500/15 border-l-2 border-cyan-400'
                        : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div
                        className={`text-xs font-semibold truncate ${
                          solved ? 'text-emerald-300' : 'text-slate-100'
                        }`}
                      >
                        {p.title}
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-[10px] font-mono text-slate-400">
                        <span className="px-1.5 py-0.2 rounded bg-white/[0.06] text-cyan-300">
                          {p.language}
                        </span>
                        <span className="truncate">{p.source}</span>
                      </div>
                    </div>
                    {solved && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="lg:col-span-8 rounded-2xl border border-white/10 bg-[#0b1020]/90 p-5 min-w-0 h-[520px] lg:h-[min(640px,calc(100vh-10rem))] overflow-y-auto smooth-scroll transform-gpu">
          {loadError ? (
            <div className="py-16 text-center text-rose-400 text-sm">{loadError}</div>
          ) : !activeProblem ? (
            <div className="py-16 text-center text-slate-500 text-sm">
              Select a problem on the left to view the OA solution.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-white/10">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/30 text-[11px] font-mono text-cyan-300">
                      {activeProblem.language}
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      {activeCompany?.name} · {activeProblem.source}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white mt-1.5">{activeProblem.title}</h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(activeProblem.id, activeProblem.code)}
                    className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs text-slate-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedId === activeProblem.id ? 'Copied!' : 'Copy Code'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleSolved(`oa-code-${activeProblem.id}`)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 cursor-pointer ${
                      solvedIds.has(`oa-code-${activeProblem.id}`)
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                        : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    {solvedIds.has(`oa-code-${activeProblem.id}`) ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                    ) : (
                      <Check className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {solvedIds.has(`oa-code-${activeProblem.id}`) ? 'Solved' : 'Mark Solved'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleBookmark(`oa-code-${activeProblem.id}`)}
                    className={`p-2 rounded-xl border cursor-pointer ${
                      bookmarkedIds.has(`oa-code-${activeProblem.id}`)
                        ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                        : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-amber-300'
                    }`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        bookmarkedIds.has(`oa-code-${activeProblem.id}`) ? 'fill-amber-400' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>

              <pre className="p-4 rounded-xl bg-[#050811] border border-white/10 font-mono text-xs text-slate-200 overflow-x-auto leading-relaxed">
                <code>{activeProblem.code}</code>
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
