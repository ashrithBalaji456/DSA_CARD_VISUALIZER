import React, { useEffect, useMemo, useState } from 'react';
import {
  Boxes,
  FileText,
  Compass,
  Search,
  CheckCircle2,
  Check,
  Star,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import {
  APTITUDE_VAULT_INDEX,
  type AptitudeVaultDoc,
  type AptitudeVaultMeta,
  type VaultCategory,
} from '../data/aptitudeVaultIndex';
import { FormattedStudyContent } from './FormattedStudyContent';

interface Props {
  solvedIds: Set<string>;
  bookmarkedIds: Set<string>;
  onToggleSolved: (id: string) => void;
  onToggleBookmark: (id: string) => void;
}

const vaultCache = new Map<string, AptitudeVaultDoc>();

const CAT_TABS: { id: 'all' | VaultCategory; label: string; icon: React.ElementType }[] = [
  { id: 'all', label: 'All Guides', icon: Compass },
  { id: 'ood', label: 'System Design & OOD', icon: Boxes },
  { id: 'oa-guides', label: 'Company OA & Experiences', icon: FileText },
  { id: 'resources', label: 'Extra Resources', icon: Compass },
];

export const AptitudeVaultView: React.FC<Props> = ({
  solvedIds,
  bookmarkedIds,
  onToggleSolved,
  onToggleBookmark,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | VaultCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return APTITUDE_VAULT_INDEX.filter((item) => {
      const storageId = `vault-${item.slug}`;
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (onlyUnread && solvedIds.has(storageId)) return false;
      if (onlyBookmarked && !bookmarkedIds.has(storageId)) return false;
      if (q) {
        const hay = `${item.title} ${item.company}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedCategory, searchQuery, onlyUnread, onlyBookmarked, solvedIds, bookmarkedIds]);

  const [selectedSlug, setSelectedSlug] = useState<string>(
    APTITUDE_VAULT_INDEX[0]?.slug || ''
  );

  useEffect(() => {
    if (
      filteredList.length > 0 &&
      !filteredList.some((item) => item.slug === selectedSlug)
    ) {
      setSelectedSlug(filteredList[0].slug);
    }
  }, [filteredList, selectedSlug]);

  const [doc, setDoc] = useState<AptitudeVaultDoc | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedSlug) {
      setDoc(null);
      return;
    }
    let cancelled = false;
    const cached = vaultCache.get(selectedSlug);
    if (cached) {
      setDoc(cached);
      setLoading(false);
      setLoadError(null);
      return;
    }
    setLoading(true);
    setLoadError(null);
    fetch(`/data/aptitude-vault/${selectedSlug}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<AptitudeVaultDoc>;
      })
      .then((data) => {
        if (cancelled) return;
        vaultCache.set(selectedSlug, data);
        setDoc(data);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'Failed to load document');
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedSlug]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: APTITUDE_VAULT_INDEX.length,
      ood: 0,
      'oa-guides': 0,
      resources: 0,
    };
    for (const item of APTITUDE_VAULT_INDEX) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, []);

  const activeStorageId = doc ? `vault-${doc.slug}` : '';
  const isDocSolved = doc ? solvedIds.has(activeStorageId) : false;
  const isDocBookmarked = doc ? bookmarkedIds.has(activeStorageId) : false;

  return (
    <div className="space-y-5">
      {/* Sub-navigation bar for New / Unmatched Study Material */}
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
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-2 ${
                  active
                    ? 'bg-indigo-500/20 border-indigo-400/60 text-indigo-200 shadow-sm'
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
              placeholder="Search System Design (e.g. Parking Lot, Chess) or Company OA guides..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400"
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlyUnread((v) => !v)}
            className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
              onlyUnread
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            Unread Only
          </button>

          <button
            type="button"
            onClick={() => setOnlyBookmarked((v) => !v)}
            className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer flex items-center gap-1.5 ${
              onlyBookmarked
                ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            <Star className="w-3 h-3" />
            Bookmarked
          </button>

          {(searchQuery || selectedCategory !== 'all' || onlyUnread || onlyBookmarked) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setOnlyUnread(false);
                setOnlyBookmarked(false);
              }}
              className="px-2.5 py-2 rounded-xl text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Split Master-Detail Reader — matched heights + natural scroll chaining */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left List */}
        <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-[#0b1020]/90 overflow-hidden flex flex-col h-[340px] lg:h-[min(660px,calc(100vh-10rem))]">
          <div className="px-4 py-3 border-b border-white/10 text-xs font-mono text-slate-400 flex items-center justify-between">
            <span>STUDY MATERIALS ({filteredList.length})</span>
          </div>
          <div className="overflow-y-auto divide-y divide-white/[0.05] flex-1">
            {filteredList.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No matching guides found.
              </div>
            ) : (
              filteredList.map((item: AptitudeVaultMeta) => {
                const active = item.slug === selectedSlug;
                const done = solvedIds.has(`vault-${item.slug}`);
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => setSelectedSlug(item.slug)}
                    className={`w-full px-4 py-3 text-left transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                      active
                        ? 'bg-indigo-500/20 border-l-2 border-indigo-400'
                        : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div
                        className={`text-xs font-semibold truncate ${
                          done ? 'text-emerald-300' : 'text-slate-100'
                        }`}
                      >
                        {item.title}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                        {item.company}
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
        <div className="lg:col-span-8 rounded-2xl border border-white/10 bg-[#0b1020]/90 p-6 min-w-0 h-[520px] lg:h-[min(660px,calc(100vh-10rem))] overflow-y-auto smooth-scroll transform-gpu">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400 text-sm">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
              <span>Loading guide...</span>
            </div>
          ) : loadError ? (
            <div className="py-20 text-center text-rose-400 text-sm">
              Failed to load guide ({loadError}).
            </div>
          ) : !doc ? (
            <div className="py-20 text-center text-slate-500 text-sm">
              Select a guide on the left to start reading.
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-white/10">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-[11px] font-mono text-indigo-300">
                    {doc.company}
                  </span>
                  <h2 className="text-xl font-extrabold text-white mt-2">{doc.title}</h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleSolved(activeStorageId)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isDocSolved
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                        : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    {isDocSolved ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                    ) : (
                      <Check className="w-3.5 h-3.5" />
                    )}
                    <span>{isDocSolved ? 'Completed' : 'Mark Completed'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleBookmark(activeStorageId)}
                    className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                      isDocBookmarked
                        ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                        : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-amber-300'
                    }`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${isDocBookmarked ? 'fill-amber-400' : ''}`}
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
