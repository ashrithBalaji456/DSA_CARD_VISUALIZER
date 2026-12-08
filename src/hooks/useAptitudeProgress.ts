import { useState, useCallback, useEffect } from 'react';

const APTITUDE_STORAGE_KEY = 'dsa_atlas_aptitude_progress_v1';

interface StoredAptitudeState {
  solvedIds: string[];
  bookmarkedIds: string[];
  companyTotals: Record<string, number>;
}

function loadState(): StoredAptitudeState {
  try {
    const raw = localStorage.getItem(APTITUDE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        solvedIds: Array.isArray(parsed.solvedIds) ? parsed.solvedIds : [],
        bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
        companyTotals:
          parsed.companyTotals && typeof parsed.companyTotals === 'object'
            ? parsed.companyTotals
            : {},
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return { solvedIds: [], bookmarkedIds: [], companyTotals: {} };
}

export function useAptitudeProgress() {
  const [state, setState] = useState<StoredAptitudeState>(() => loadState());

  useEffect(() => {
    try {
      localStorage.setItem(APTITUDE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage write errors
    }
  }, [state]);

  const solvedIds = new Set(state.solvedIds);
  const bookmarkedIds = new Set(state.bookmarkedIds);

  const toggleSolved = useCallback((id: string) => {
    setState((prev) => {
      const exists = prev.solvedIds.includes(id);
      const solvedIds = exists
        ? prev.solvedIds.filter((x) => x !== id)
        : [...prev.solvedIds, id];
      return { ...prev, solvedIds };
    });
  }, []);

  const toggleBookmark = useCallback((id: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedIds.includes(id);
      const bookmarkedIds = exists
        ? prev.bookmarkedIds.filter((x) => x !== id)
        : [...prev.bookmarkedIds, id];
      return { ...prev, bookmarkedIds };
    });
  }, []);

  const resetAptitudeProgress = useCallback(() => {
    setState({ solvedIds: [], bookmarkedIds: [], companyTotals: {} });
  }, []);

  return {
    solvedIds,
    bookmarkedIds,
    solvedCount: state.solvedIds.length,
    bookmarkedCount: state.bookmarkedIds.length,
    solvedList: state.solvedIds,
    bookmarkedList: state.bookmarkedIds,
    toggleSolved,
    toggleBookmark,
    resetAptitudeProgress,
  };
}
