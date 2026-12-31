import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { PROBLEMS } from './data/problems';
import { CATEGORIES } from './data/categories';
import type { DSAProblem, Difficulty, SortOption, StatusFilter } from './types/problem';
import { filterAndSortProblems } from './utils/filters';
import { useProgress } from './hooks/useProgress';
import { useBookmarks } from './hooks/useBookmarks';
import { useSqlProgress } from './hooks/useSqlProgress';

import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { CategoryGrid } from './components/CategoryGrid';
import { FilterPanel } from './components/FilterPanel';
import { ProblemGrid } from './components/ProblemGrid';
import { ProblemDetail } from './components/ProblemDetail';
import { ProgressDashboard, type UnifiedCodingStats } from './components/ProgressDashboard';
import { SearchModal } from './components/SearchModal';
import { LatestAdditionsNotification } from './components/LatestAdditionsNotification';
import { InfosysDashboard } from './components/InfosysDashboard';
import { INFOSYS_PLAN, INFOSYS_QUESTIONS } from './data/infosysBank';
import { INFOSYS_DEC6_QUESTIONS } from './data/infosysDec6Bank';
import { resolveInfosysItems } from './data/infosysProblems';
import { CompanyPrepDashboard } from './components/CompanyPrepDashboard';
import { COMPANY_INDEX, COMPANY_UNIQUE_PROBLEMS } from './data/companyIndex';
import { COMPANY_LINKED_PROBLEM_IDS } from './data/companyProblems';
import { OA_CODE_TOTAL } from './data/oaCodeIndex';
import { UNIFIED_CATALOG_TOTAL_ITEMS } from './data/unifiedCatalogSummary';
import { AptitudeDashboard } from './components/AptitudeDashboard';
import { APTITUDE_COMPANY_INDEX } from './data/aptitudeIndex';
import { SqlZeroToHeroDashboard } from './components/SqlZeroToHeroDashboard';
import { SQL_COURSE_INDEX } from './data/sqlCourseIndex';
import { CustomCodeVisualizer, type CustomSeedPayload } from './components/CustomCodeVisualizer';
import { GlossaryModal } from './components/GlossaryModal';
import { FloatingFullscreenPill } from './components/GlobalFullscreenControl';
import {
  Sparkles,
  BookOpen,
  Bookmark,
  ArrowRight,
  Compass,
} from 'lucide-react';

type TabId = 'dashboard' | 'problems' | 'categories' | 'bookmarks' | 'progress' | 'infosys' | 'companies' | 'aptitude' | 'sql' | 'sandbox';

interface NavState {
  tab: TabId;
  cat: string;
  problemId: string | null;
  isub: 'bank' | 'dec6' | 'plan';
  iq: string;
  iitem: string | null;
  company: string;
  cq: string;
  acompany: string;
  asub: 'practice' | 'topics' | 'report';
  sdoc: string;
}

const VALID_TABS = new Set<TabId>([
  'dashboard',
  'problems',
  'categories',
  'bookmarks',
  'progress',
  'infosys',
  'companies',
  'aptitude',
  'sql',
  'sandbox',
]);

const LAST_HASH_STORAGE_KEY = 'dsa_atlas_last_hash';

function parseHashState(): NavState {
  let raw = typeof window !== 'undefined' ? window.location.hash.replace(/^#\/?/, '') : '';
  if (
    !raw &&
    typeof window !== 'undefined' &&
    typeof document !== 'undefined' &&
    document.referrer.includes('/visualizers/')
  ) {
    try {
      const saved = sessionStorage.getItem(LAST_HASH_STORAGE_KEY) || '';
      if (saved) {
        raw = saved.replace(/^#\/?/, '');
        window.history.replaceState(null, '', `#${raw}`);
      }
    } catch {
      // Ignore storage access errors
    }
  }
  const params = new URLSearchParams(raw);
  const rawTab = params.get('tab') as TabId | null;
  const tab: TabId = rawTab && VALID_TABS.has(rawTab) ? rawTab : 'dashboard';
  const cat = params.get('cat') || 'all';
  const problemId = params.get('problem') || null;
  const rawIsub = params.get('isub');
  const isub: 'bank' | 'dec6' | 'plan' =
    rawIsub === 'plan' ? 'plan' : rawIsub === 'dec6' ? 'dec6' : 'bank';
  const iq = params.get('iq') || '';
  const iitem = params.get('iitem') || null;
  const company = params.get('company') || COMPANY_INDEX[0]?.slug || 'google';
  const cq = params.get('cq') || '';
  const acompany = params.get('acompany') || APTITUDE_COMPANY_INDEX[0]?.slug || 'tcs';
  const rawAsub = params.get('asub');
  const asub: 'practice' | 'topics' | 'report' =
    rawAsub === 'report'
      ? 'report'
      : rawAsub === 'topics'
      ? 'topics'
      : 'practice';
  const sdoc = params.get('sdoc') || SQL_COURSE_INDEX[0]?.slug || '';
  return { tab, cat, problemId, isub, iq, iitem, company, cq, acompany, asub, sdoc };
}

function buildHash(state: NavState): string {
  const params = new URLSearchParams();
  if (state.tab !== 'dashboard') params.set('tab', state.tab);
  if (state.cat && state.cat !== 'all') params.set('cat', state.cat);
  if (state.problemId) params.set('problem', state.problemId);
  if (state.tab === 'infosys') {
    if (state.isub !== 'bank') params.set('isub', state.isub);
    if (state.iq) params.set('iq', state.iq);
    if (state.iitem) params.set('iitem', state.iitem);
  }
  if (state.tab === 'companies') {
    if (state.company) params.set('company', state.company);
    if (state.cq) params.set('cq', state.cq);
  }
  if (state.tab === 'aptitude') {
    if (state.acompany) params.set('acompany', state.acompany);
    if (state.asub !== 'practice') params.set('asub', state.asub);
  }
  if (state.tab === 'sql') {
    if (state.sdoc) params.set('sdoc', state.sdoc);
  }
  const str = params.toString();
  return str ? `#${str}` : '';
}

export function App() {
  const initialNav = useMemo(() => parseHashState(), []);

  // Navigation tab state
  const [activeTab, setActiveTabState] = useState<TabId>(initialNav.tab);

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategoryState] = useState<string>(initialNav.cat);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | 'All'>('All');
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('number-asc');

  // Selected problem for detailed view modal
  const [selectedProblem, setSelectedProblemState] = useState<DSAProblem | null>(() =>
    initialNav.problemId ? PROBLEMS.find((p) => p.id === initialNav.problemId) || null : null
  );

  // Infosys Prep navigation state (synced to URL hash for Back button support)
  const [infosysSubTab, setInfosysSubTabState] = useState<'bank' | 'dec6' | 'plan'>(initialNav.isub);
  const [infosysSearchQuery, setInfosysSearchQueryState] = useState<string>(initialNav.iq);
  const [infosysSelectedSlug, setInfosysSelectedSlugState] = useState<string | null>(initialNav.iitem);

  // Company Prep navigation state
  const [companySlug, setCompanySlugState] = useState<string>(initialNav.company);
  const [companySearchQuery, setCompanySearchQueryState] = useState<string>(initialNav.cq);

  // Aptitude Prep navigation state (isolated from coding progress)
  const [aptitudeCompanySlug, setAptitudeCompanySlugState] = useState<string>(initialNav.acompany);
  const [aptitudeSubTab, setAptitudeSubTabState] = useState<'practice' | 'topics' | 'report'>(initialNav.asub);

  // SQL Zero to Hero navigation state
  const [sqlDocSlug, setSqlDocSlugState] = useState<string>(initialNav.sdoc);

  const navRef = useRef<NavState>(initialNav);
  navRef.current = {
    tab: activeTab,
    cat: selectedCategory,
    problemId: selectedProblem?.id || null,
    isub: infosysSubTab,
    iq: infosysSearchQuery,
    iitem: infosysSelectedSlug,
    company: companySlug,
    cq: companySearchQuery,
    acompany: aptitudeCompanySlug,
    asub: aptitudeSubTab,
    sdoc: sqlDocSlug,
  };

  const navigate = useCallback((patch: Partial<NavState>, replace = false) => {
    const next: NavState = { ...navRef.current, ...patch };
    navRef.current = next;

    setActiveTabState(next.tab);
    setSelectedCategoryState(next.cat);
    setSelectedProblemState(
      next.problemId ? PROBLEMS.find((p) => p.id === next.problemId) || null : null
    );
    setInfosysSubTabState(next.isub);
    setInfosysSearchQueryState(next.iq);
    setInfosysSelectedSlugState(next.iitem);
    setCompanySlugState(next.company);
    setCompanySearchQueryState(next.cq);
    setAptitudeCompanySlugState(next.acompany);
    setAptitudeSubTabState(next.asub);
    setSqlDocSlugState(next.sdoc);

    const nextHash = buildHash(next);
    try {
      sessionStorage.setItem(LAST_HASH_STORAGE_KEY, nextHash);
    } catch {
      // Ignore storage access errors
    }
    const currentHash = window.location.hash === '#' ? '' : window.location.hash;
    if (nextHash !== currentHash) {
      const nextUrl = nextHash || window.location.pathname + window.location.search;
      if (replace) {
        window.history.replaceState(null, '', nextUrl);
      } else {
        window.history.pushState(null, '', nextUrl);
      }
    }
  }, []);

  // In-app full-viewport visualizer overlay (keeps native Full Screen active across cards)
  const [activeVisualizerUrl, setActiveVisualizerUrl] = useState<string | null>(() => {
    try {
      return (window.history.state as { dsaVis?: string } | null)?.dsaVis || null;
    } catch {
      return null;
    }
  });

  const openVisualizer = useCallback((url: string) => {
    if (!url) return;
    setActiveVisualizerUrl(url);
    try {
      const curr = (window.history.state as { dsaVis?: string } | null)?.dsaVis;
      if (curr !== url) {
        window.history.pushState({ dsaVis: url }, '', window.location.href);
      }
    } catch {
      // Ignore history API errors
    }
  }, []);

  const closeVisualizer = useCallback(() => {
    try {
      if ((window.history.state as { dsaVis?: string } | null)?.dsaVis) {
        window.history.back();
        return;
      }
    } catch {
      // Ignore history API errors
    }
    setActiveVisualizerUrl(null);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const visState = (window.history.state as { dsaVis?: string } | null)?.dsaVis || null;
      setActiveVisualizerUrl(visState);
      const next = parseHashState();
      navRef.current = next;
      setActiveTabState(next.tab);
      setSelectedCategoryState(next.cat);
      setSelectedProblemState(
        next.problemId ? PROBLEMS.find((p) => p.id === next.problemId) || null : null
      );
      setInfosysSubTabState(next.isub);
      setInfosysSearchQueryState(next.iq);
      setInfosysSelectedSlugState(next.iitem);
      setCompanySlugState(next.company);
      setCompanySearchQueryState(next.cq);
      setAptitudeCompanySlugState(next.acompany);
      setAptitudeSubTabState(next.asub);
      setSqlDocSlugState(next.sdoc);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Intercept same-tab /visualizers/*.html links globally & listen for iframe Back messages
  useEffect(() => {
    const win = window as Window & { __dsaOpenVisualizer?: (url: string) => void };
    win.__dsaOpenVisualizer = openVisualizer;

    const onGlobalClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;
      const rawHref = anchor.getAttribute('href') || '';
      if (!/^\/visualizers\/[^?#]+\.html(?:[?#].*)?$/i.test(rawHref)) return;
      e.preventDefault();
      openVisualizer(rawHref);
    };

    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.data && typeof e.data === 'object' && e.data.type === 'dsa-close-visualizer') {
        closeVisualizer();
      }
    };

    document.addEventListener('click', onGlobalClick, true);
    window.addEventListener('message', onMessage);
    return () => {
      document.removeEventListener('click', onGlobalClick, true);
      window.removeEventListener('message', onMessage);
      if (win.__dsaOpenVisualizer === openVisualizer) {
        delete win.__dsaOpenVisualizer;
      }
    };
  }, [openVisualizer, closeVisualizer]);

  // Prevent background page scroll while visualizer overlay is open
  useEffect(() => {
    if (!activeVisualizerUrl) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [activeVisualizerUrl]);

  const setActiveTab = useCallback((tab: TabId) => navigate({ tab, problemId: null, iitem: null }), [navigate]);
  const setSelectedCategory = useCallback((cat: string) => navigate({ cat }), [navigate]);
  const setSelectedProblem = useCallback(
    (problem: DSAProblem | null) => navigate({ problemId: problem ? problem.id : null }),
    [navigate]
  );

  // Search Command Palette Modal state
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isGlossaryOpen, setIsGlossaryOpen] = useState(false);
  const [customSeedPayload, setCustomSeedPayload] = useState<CustomSeedPayload | null>(null);

  const handleOpenInSandbox = useCallback(
    (payload: CustomSeedPayload) => {
      setCustomSeedPayload(payload);
      navigate({ tab: 'sandbox', problemId: null, iitem: null });
    },
    [navigate]
  );

  // Custom Hooks
  const {
    solvedIds,
    toggleSolved,
    totalCount,
    solvedCount,
    unsolvedCount,
    completionPercentage,
    getCategoryStats,
    resetProgress,
    setSolvedIds,
  } = useProgress(PROBLEMS);

  const {
    bookmarkedIds,
    toggleBookmark,
    bookmarkedCount,
    setBookmarkedIds,
  } = useBookmarks();

  const {
    completedSet: sqlCompletedSet,
    bookmarkedSet: sqlBookmarkedSet,
    completedCount: sqlCompletedCount,
    toggleCompleted: toggleSqlCompleted,
    toggleBookmarked: toggleSqlBookmarked,
    resetSqlProgress,
    reloadSqlProgress,
  } = useSqlProgress();

  const unifiedCodingStats: UnifiedCodingStats = useMemo(() => {
    const resolvedInfosys = resolveInfosysItems(PROBLEMS);
    const dec6Solved = INFOSYS_DEC6_QUESTIONS.filter((q) => solvedIds.has(q.id)).length;
    const infosysTotalCount = INFOSYS_QUESTIONS.length + INFOSYS_DEC6_QUESTIONS.length;
    const infosysSolved = resolvedInfosys.filter((it) => solvedIds.has(it.storageId)).length + dec6Solved;
    const infosysBySlug = new Map(resolvedInfosys.map((it) => [it.question.slug, it]));
    let infosysPlanTotal = 0;
    let infosysPlanSolved = 0;
    for (const day of INFOSYS_PLAN) {
      for (const slug of day.slugs) {
        infosysPlanTotal++;
        const item = infosysBySlug.get(slug);
        if (item && solvedIds.has(item.storageId)) infosysPlanSolved++;
      }
    }

    const companyLinkedSet = new Set(COMPANY_LINKED_PROBLEM_IDS);
    let lcOnlySolved = 0;
    let oaSolved = 0;
    let companyLinkedSolved = 0;
    const validCodingIds = new Set<string>([
      ...PROBLEMS.map((p) => p.id),
      ...resolvedInfosys.map((it) => it.storageId),
      ...INFOSYS_DEC6_QUESTIONS.map((q) => q.id),
    ]);
    let uniqueCodingSolved = 0;
    for (const id of solvedIds) {
      if (id.startsWith('lc-')) lcOnlySolved++;
      if (id.startsWith('oa-code-')) oaSolved++;
      if (companyLinkedSet.has(id)) companyLinkedSolved++;
      if (validCodingIds.has(id) || id.startsWith('lc-') || id.startsWith('oa-code-')) {
        uniqueCodingSolved++;
      }
    }

    const companySolved = lcOnlySolved + companyLinkedSolved;
    const totalItems = UNIFIED_CATALOG_TOTAL_ITEMS;
    const totalSolved = uniqueCodingSolved + sqlCompletedCount;
    const pct = (done: number, tot: number) => (tot > 0 ? Math.round((done / tot) * 100) : 0);

    return {
      totalSolved,
      totalItems,
      completionPercentage: pct(totalSolved, totalItems),
      infosysPlanSolved,
      infosysPlanTotal,
      tracks: [
        {
          id: 'problems',
          label: 'Core DSA Cards',
          subtitle: 'Interactive Visualizers & Solutions',
          solved: solvedCount,
          total: totalCount,
          percentage: pct(solvedCount, totalCount),
          barClass: 'bg-indigo-400',
          badgeClass: 'bg-indigo-500/15 border-indigo-400/30 text-indigo-300',
          targetTab: 'problems',
        },
        {
          id: 'infosys',
          label: 'Infosys Prep',
          subtitle: `Bank + Dec 6 Exam · 30-Day Plan: ${infosysPlanSolved}/${infosysPlanTotal}`,
          solved: infosysSolved,
          total: infosysTotalCount,
          percentage: pct(infosysSolved, infosysTotalCount),
          barClass: 'bg-sky-400',
          badgeClass: 'bg-sky-500/15 border-sky-400/30 text-sky-300',
          targetTab: 'infosys',
        },
        {
          id: 'companies',
          label: 'Company Prep',
          subtitle: `${COMPANY_INDEX.length} Companies · Unique Questions`,
          solved: companySolved,
          total: COMPANY_UNIQUE_PROBLEMS,
          percentage: pct(companySolved, COMPANY_UNIQUE_PROBLEMS),
          barClass: 'bg-emerald-400',
          badgeClass: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300',
          targetTab: 'companies',
        },
        {
          id: 'oa',
          label: 'OA Code Bank',
          subtitle: 'Curated C++ / Python / Java Solutions',
          solved: oaSolved,
          total: OA_CODE_TOTAL,
          percentage: pct(oaSolved, OA_CODE_TOTAL),
          barClass: 'bg-amber-400',
          badgeClass: 'bg-amber-500/15 border-amber-400/30 text-amber-300',
          targetTab: 'companies',
        },
        {
          id: 'sql',
          label: 'SQL Zero to Hero',
          subtitle: 'Interactive Schema & Query Modules',
          solved: sqlCompletedCount,
          total: SQL_COURSE_INDEX.length,
          percentage: pct(sqlCompletedCount, SQL_COURSE_INDEX.length),
          barClass: 'bg-cyan-400',
          badgeClass: 'bg-cyan-500/15 border-cyan-400/30 text-cyan-300',
          targetTab: 'sql',
        },
      ],
    };
  }, [solvedIds, solvedCount, totalCount, sqlCompletedCount]);

  // Latest 3 added problems computed automatically from PROBLEMS array
  const latestThreeProblems = useMemo(() => {
    const orderMap = new Map(PROBLEMS.map((p, idx) => [p.id, idx]));
    return [...PROBLEMS]
      .sort((a, b) => {
        const dateA = a.addedDate || '1970-01-01';
        const dateB = b.addedDate || '1970-01-01';
        const cmp = dateB.localeCompare(dateA);
        return cmp !== 0 ? cmp : (orderMap.get(b.id) ?? 0) - (orderMap.get(a.id) ?? 0);
      })
      .slice(0, 3);
  }, []);

  // Handle global shortcut keys ('/' or Cmd/Ctrl+K to open search, 'Escape' to close)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement as HTMLElement)?.tagName;
      const isInputActive = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';

      if (e.key === 'Escape') {
        setSelectedProblem(null);
        setIsSearchModalOpen(false);
        setIsGlossaryOpen(false);
      } else if (
        (e.key === '/' && !isInputActive) ||
        ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')
      ) {
        e.preventDefault();
        setIsSearchModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Filtered problems computation
  const filteredProblems = useMemo(() => {
    // When on bookmarks tab, automatically filter by bookmarked
    const effectiveStatus = activeTab === 'bookmarks' ? 'bookmarked' : selectedStatus;

    return filterAndSortProblems(PROBLEMS, {
      searchQuery,
      category: selectedCategory,
      difficulty: selectedDifficulty,
      status: effectiveStatus,
      sortBy,
      solvedIds,
      bookmarkedIds,
    });
  }, [
    PROBLEMS,
    searchQuery,
    selectedCategory,
    selectedDifficulty,
    selectedStatus,
    sortBy,
    solvedIds,
    bookmarkedIds,
    activeTab,
  ]);

  // Count active filters
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (searchQuery.trim()) count++;
    if (selectedCategory !== 'all') count++;
    if (selectedDifficulty !== 'All') count++;
    if (selectedStatus !== 'all') count++;
    if (sortBy !== 'number-asc') count++;
    return count;
  }, [searchQuery, selectedCategory, selectedDifficulty, selectedStatus, sortBy]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedDifficulty('All');
    setSelectedStatus('all');
    setSortBy('number-asc');
  };

  const handleCategoryClick = (catId: string) => {
    navigate({ cat: catId, tab: 'problems', problemId: null });
  };

  const handleHeroFilterClick = (status: 'all' | 'solved' | 'unsolved' | 'bookmarked') => {
    if (status === 'bookmarked') {
      navigate({ tab: 'bookmarks', problemId: null });
    } else {
      setSelectedStatus(status);
      navigate({ tab: 'problems', problemId: null });
    }
  };

  // Handle navigating directly to related problems from cards or modals
  const handleSelectRelatedProblem = (title: string, number?: number) => {
    let found = PROBLEMS.find(
      (p) => p.title.toLowerCase() === title.toLowerCase()
    );
    if (!found && number) {
      found = PROBLEMS.find((p) => p.number === number);
    }
    if (!found) {
      found = PROBLEMS.find(
        (p) =>
          p.title.toLowerCase().includes(title.toLowerCase()) ||
          title.toLowerCase().includes(p.title.toLowerCase())
      );
    }
    if (found) {
      setSelectedProblem(found);
    }
  };

  // Find category display name for active filter banner
  const activeCategoryObj = CATEGORIES.find((c) => c.id === selectedCategory);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#080B14] text-slate-100 flex flex-col selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Ambient background lighting */}
      <div className="fixed top-0 left-1/4 w-[600px] h-[600px] bg-indigo-600/5 blur-[160px] rounded-full pointer-events-none -z-10" />
      <div className="fixed bottom-0 right-1/4 w-[500px] h-[500px] bg-violet-600/5 blur-[140px] rounded-full pointer-events-none -z-10" />

      {/* Main Header */}
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        solvedCount={solvedCount}
        totalCount={totalCount}
        unifiedSolved={unifiedCodingStats.totalSolved}
        unifiedTotal={unifiedCodingStats.totalItems}
        unifiedTitle={`Unified Coding & SQL Progress — Core DSA: ${solvedCount}/${totalCount} · Infosys: ${unifiedCodingStats.tracks[1].solved}/${INFOSYS_QUESTIONS.length + INFOSYS_DEC6_QUESTIONS.length} · Company: ${unifiedCodingStats.tracks[2].solved}/${COMPANY_UNIQUE_PROBLEMS} · OA: ${unifiedCodingStats.tracks[3].solved}/${OA_CODE_TOTAL} · SQL: ${sqlCompletedCount}/${SQL_COURSE_INDEX.length}`}
        bookmarkedCount={bookmarkedCount}
        infosysCount={INFOSYS_QUESTIONS.length + INFOSYS_DEC6_QUESTIONS.length}
        companyCount={COMPANY_INDEX.length}
        aptitudeCount={APTITUDE_COMPANY_INDEX.length}
        sqlCourseCount={SQL_COURSE_INDEX.length}
        onOpenSearch={() => setIsSearchModalOpen(true)}
        onOpenGlossary={() => setIsGlossaryOpen(true)}
        latestProblems={latestThreeProblems}
        onSelectProblem={setSelectedProblem}
        onSortByDate={() => {
          setSortBy('date-desc');
          setActiveTab('problems');
        }}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-16">
        {/* TAB: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-10">
            {/* Hero Section */}
            <Hero
              totalCount={totalCount}
              solvedCount={solvedCount}
              unsolvedCount={unsolvedCount}
              bookmarkedCount={bookmarkedCount}
              completionPercentage={completionPercentage}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSelectFilter={handleHeroFilterClick}
              onBrowseProblems={() => setActiveTab('problems')}
              onTryVisualizer={(url) => {
                const target = url || latestThreeProblems[0]?.visualizerUrl;
                if (target) openVisualizer(target);
              }}
            />

            {searchQuery.trim().length > 0 ? (
              <section className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 pb-12">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                      Search Results ({filteredProblems.length})
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                      Showing matches for "{searchQuery.trim()}"
                    </p>
                  </div>
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-xs font-semibold px-4 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-slate-200 hover:bg-white/[0.1] transition-all self-start sm:self-auto"
                  >
                    Clear Search
                  </button>
                </div>

                <ProblemGrid
                  problems={filteredProblems}
                  solvedIds={solvedIds}
                  bookmarkedIds={bookmarkedIds}
                  onToggleSolved={toggleSolved}
                  onToggleBookmark={toggleBookmark}
                  onExplore={setSelectedProblem}
                  onSelectCategory={(cat) => {
                    setSelectedCategory(cat.toLowerCase().replace(/ /g, '-'));
                    setActiveTab('problems');
                  }}
                  onSelectRelatedProblem={handleSelectRelatedProblem}
                />
              </section>
            ) : (
              <>
                {/* Notification Section: Latest 3 Added Problem Cards */}
                <LatestAdditionsNotification
              latestProblems={latestThreeProblems}
              solvedIds={solvedIds}
              bookmarkedIds={bookmarkedIds}
              onToggleSolved={toggleSolved}
              onToggleBookmark={toggleBookmark}
              onExplore={setSelectedProblem}
              onSelectCategory={(cat) => {
                setSelectedCategory(cat.toLowerCase().replace(/ /g, '-'));
                setActiveTab('problems');
              }}
              onSortByDate={() => {
                setSortBy('date-desc');
                setActiveTab('problems');
              }}
              onViewAll={() => setActiveTab('problems')}
              onSelectRelatedProblem={handleSelectRelatedProblem}
            />

            {/* Category Quick Overview */}
            <CategoryGrid
              selectedCategory={selectedCategory}
              onSelectCategory={handleCategoryClick}
              getCategoryStats={getCategoryStats}
            />

            {/* Featured Problems Section */}
            <section className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-indigo-400" />
                    <span>Featured DSA Problems</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                    Essential interview questions with step-by-step visual execution flows.
                  </p>
                </div>

                <button
                  onClick={() => setActiveTab('problems')}
                  className="flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl bg-indigo-600/20 border border-indigo-500/40 text-indigo-300 hover:bg-indigo-600/30 transition-all self-start sm:self-auto"
                >
                  <span>View All {totalCount} Problems</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <ProblemGrid
                problems={PROBLEMS.slice(0, 6)}
                solvedIds={solvedIds}
                bookmarkedIds={bookmarkedIds}
                onToggleSolved={toggleSolved}
                onToggleBookmark={toggleBookmark}
                onExplore={setSelectedProblem}
                onSelectCategory={(cat) => {
                  setSelectedCategory(cat.toLowerCase().replace(/ /g, '-'));
                  setActiveTab('problems');
                }}
                onSelectRelatedProblem={handleSelectRelatedProblem}
              />
            </section>
              </>
            )}
          </div>
        )}

        {/* TAB: PROBLEMS (Complete Library with Full Filters) */}
        {activeTab === 'problems' && (
          <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 pt-8 space-y-6">
            {/* Page Title & Breadcrumb */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
                  <BookOpen className="w-6 h-6 text-indigo-400" />
                  <span>DSA Problem Library</span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Explore curated LeetCode problems with interactive flow visualizers and learning notes.
                </p>
              </div>

              {activeCategoryObj && (
                <div
                  onClick={() => setSelectedCategory('all')}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs self-start sm:self-auto cursor-pointer hover:bg-indigo-500/25 active:scale-95 transition-all select-none"
                  title="Click to remove category filter"
                >
                  <span className="text-slate-400">Category:</span>
                  <span className="font-semibold">{activeCategoryObj.name}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCategory('all');
                    }}
                    className="ml-1 text-slate-400 hover:text-white cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>

            {/* Filter and Sorting Panel */}
            <FilterPanel
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              selectedDifficulty={selectedDifficulty}
              onDifficultyChange={setSelectedDifficulty}
              selectedStatus={selectedStatus}
              onStatusChange={setSelectedStatus}
              sortBy={sortBy}
              onSortChange={setSortBy}
              onClearFilters={handleClearFilters}
              activeFilterCount={activeFilterCount}
              totalFilteredCount={filteredProblems.length}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />

            {/* Problems Grid */}
            <ProblemGrid
              problems={filteredProblems}
              solvedIds={solvedIds}
              bookmarkedIds={bookmarkedIds}
              onToggleSolved={toggleSolved}
              onToggleBookmark={toggleBookmark}
              onExplore={setSelectedProblem}
              onSelectCategory={(cat) => {
                setSelectedCategory(cat.toLowerCase().replace(/ /g, '-'));
              }}
              onResetFilters={handleClearFilters}
              onSelectRelatedProblem={handleSelectRelatedProblem}
            />
          </div>
        )}

        {/* TAB: CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="pt-4">
            <CategoryGrid
              selectedCategory={selectedCategory}
              onSelectCategory={handleCategoryClick}
              getCategoryStats={getCategoryStats}
            />
          </div>
        )}

        {/* TAB: BOOKMARKS */}
        {activeTab === 'bookmarks' && (
          <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 pt-8 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
                  <Bookmark className="w-6 h-6 text-purple-400 fill-purple-400/20" />
                  <span>Bookmarked Problems</span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Problems you saved for revision and deep pattern review ({bookmarkedCount} saved).
                </p>
              </div>

              {bookmarkedCount > 0 && (
                <span className="px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 font-mono text-xs font-bold">
                  {bookmarkedCount} saved
                </span>
              )}
            </div>

            {bookmarkedCount === 0 ? (
              <div className="glass-panel rounded-3xl p-12 text-center max-w-md mx-auto my-12">
                <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto mb-4 text-purple-400">
                  <Bookmark className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">No bookmarks saved yet</h3>
                <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                  Click the bookmark icon on any problem card to save it here for fast revision.
                </p>
                <button
                  onClick={() => setActiveTab('problems')}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-all"
                >
                  Browse Problem Library
                </button>
              </div>
            ) : (
              <ProblemGrid
                problems={filteredProblems}
                solvedIds={solvedIds}
                bookmarkedIds={bookmarkedIds}
                onToggleSolved={toggleSolved}
                onToggleBookmark={toggleBookmark}
                onExplore={setSelectedProblem}
                onSelectCategory={(cat) => {
                  setSelectedCategory(cat.toLowerCase().replace(/ /g, '-'));
                  setActiveTab('problems');
                }}
                onSelectRelatedProblem={handleSelectRelatedProblem}
              />
            )}
          </div>
        )}

        {/* TAB: INFOSYS PREP DASHBOARD */}
        {activeTab === 'infosys' && (
          <InfosysDashboard
            problems={PROBLEMS}
            solvedIds={solvedIds}
            bookmarkedIds={bookmarkedIds}
            onToggleSolved={toggleSolved}
            onToggleBookmark={toggleBookmark}
            onExplore={setSelectedProblem}
            subTab={infosysSubTab}
            onSubTabChange={(isub) => navigate({ isub, iitem: null })}
            searchQuery={infosysSearchQuery}
            onSearchQueryChange={(iq, push = false) => navigate({ iq }, !push)}
            selectedSlug={infosysSelectedSlug}
            onSelectSlug={(iitem) => navigate({ iitem })}
            onOpenPlanProblemInBank={(iq) => navigate({ isub: 'bank', iq, iitem: null })}
            onVisualizeMyCode={handleOpenInSandbox}
          />
        )}

        {/* TAB: COMPANY PREP DASHBOARD */}
        {activeTab === 'companies' && (
          <CompanyPrepDashboard
            problems={PROBLEMS}
            solvedIds={solvedIds}
            bookmarkedIds={bookmarkedIds}
            onToggleSolved={toggleSolved}
            onToggleBookmark={toggleBookmark}
            onExplore={setSelectedProblem}
            selectedCompanySlug={companySlug}
            onCompanyChange={(company) => navigate({ company, cq: '' })}
            searchQuery={companySearchQuery}
            onSearchQueryChange={(cq, push = false) => navigate({ cq }, !push)}
          />
        )}

        {/* TAB: ISOLATED APTITUDE PREP WORKSPACE */}
        {activeTab === 'aptitude' && (
          <AptitudeDashboard
            selectedCompanySlug={aptitudeCompanySlug}
            onCompanyChange={(acompany) => navigate({ acompany })}
            subTab={aptitudeSubTab}
            onSubTabChange={(asub) => navigate({ asub })}
          />
        )}

        {/* TAB: SQL ZERO TO HERO */}
        {activeTab === 'sql' && (
          <SqlZeroToHeroDashboard
            selectedSlug={sqlDocSlug}
            onSelectSlug={(sdoc) => navigate({ sdoc })}
            completedSet={sqlCompletedSet}
            bookmarkedSet={sqlBookmarkedSet}
            onToggleCompleted={toggleSqlCompleted}
            onToggleBookmarked={toggleSqlBookmarked}
          />
        )}

        {/* TAB: CUSTOM CODE SANDBOX & VISUALIZER */}
        {activeTab === 'sandbox' && (
          <CustomCodeVisualizer
            seedPayload={customSeedPayload}
            onClearSeed={() => setCustomSeedPayload(null)}
          />
        )}

        {/* TAB: PROGRESS DASHBOARD */}
        {activeTab === 'progress' && (
          <ProgressDashboard
            solvedIds={solvedIds}
            sqlCompletedIds={sqlCompletedSet}
            unifiedStats={unifiedCodingStats}
            onSelectTab={(tab) => setActiveTab(tab)}
            onResetProgress={() => {
              resetProgress();
              resetSqlProgress();
            }}
            onSelectCategory={handleCategoryClick}
            onRefreshData={() => {
              // Re-read storage
              setSolvedIds(new Set(JSON.parse(localStorage.getItem('dsa_atlas_solved_ids') || '[]')));
              setBookmarkedIds(new Set(JSON.parse(localStorage.getItem('dsa_atlas_bookmarked_ids') || '[]')));
              reloadSqlProgress();
            }}
          />
        )}
      </main>

      {/* Detailed Problem Modal */}
      {selectedProblem && (
        <ProblemDetail
          problem={selectedProblem}
          isSolved={solvedIds.has(selectedProblem.id)}
          isBookmarked={bookmarkedIds.has(selectedProblem.id)}
          onToggleSolved={toggleSolved}
          onToggleBookmark={toggleBookmark}
          onClose={() => setSelectedProblem(null)}
          onSelectRelatedProblem={handleSelectRelatedProblem}
          onVisualizeMyCode={handleOpenInSandbox}
        />
      )}

      {/* Global Quick Search / Command Palette Modal */}
      <SearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        problems={PROBLEMS}
        onSelectProblem={(problem) => setSelectedProblem(problem)}
      />

      {/* Acronyms, Full Forms & Shortcuts Glossary Modal */}
      <GlossaryModal
        isOpen={isGlossaryOpen}
        onClose={() => setIsGlossaryOpen(false)}
      />

      {/* In-app full-viewport visualizer overlay — preserves native Full Screen */}
      {activeVisualizerUrl && (
        <div
          className="fixed inset-0 z-[9000] bg-[#050914]"
          role="dialog"
          aria-modal="true"
          aria-label="Interactive DSA Visualizer"
        >
          <iframe
            key={activeVisualizerUrl}
            src={activeVisualizerUrl}
            title="Interactive DSA Visualizer"
            allow="fullscreen"
            className="w-full h-full border-0 bg-[#050914] block"
          />
        </div>
      )}

      {/* Persistent Exit/Resume Full Screen pill across all views */}
      <FloatingFullscreenPill />

      {/* Footer */}
      <footer className="border-t border-white/5 bg-[#080B14]/90 py-8 px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-indigo-400" />
            <span className="text-slate-300 font-bold">DSA Atlas</span>
            <span>— Interactive Problem Library & Visualizer</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-slate-400">Developed by</span>
            <span className="font-bold bg-gradient-to-r from-cyan-300 via-indigo-300 to-purple-300 bg-clip-text text-transparent drop-shadow-[0_0_10px_rgba(99,102,241,0.65)]">
              Ashrith Balaji Gudla
            </span>
            <span className="text-slate-600">•</span>
            <a
              href="mailto:ashrithbalajigudla@gmail.com"
              className="font-medium text-cyan-300 hover:text-cyan-200 transition-colors drop-shadow-[0_0_8px_rgba(34,211,238,0.55)]"
            >
              ashrithbalajigudla@gmail.com
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
