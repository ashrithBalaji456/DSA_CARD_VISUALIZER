import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  getStoredSqlProgress,
  saveStoredSqlProgress,
  type StoredSqlProgress,
} from '../utils/storage';

export function useSqlProgress() {
  const [progress, setProgress] = useState<StoredSqlProgress>(() => getStoredSqlProgress());

  useEffect(() => {
    saveStoredSqlProgress(progress);
  }, [progress]);

  const completedSet = useMemo(() => new Set(progress.completed), [progress.completed]);
  const bookmarkedSet = useMemo(() => new Set(progress.bookmarked), [progress.bookmarked]);

  const toggleCompleted = useCallback((slug: string) => {
    setProgress((prev) => ({
      ...prev,
      completed: prev.completed.includes(slug)
        ? prev.completed.filter((s) => s !== slug)
        : [...prev.completed, slug],
    }));
  }, []);

  const toggleBookmarked = useCallback((slug: string) => {
    setProgress((prev) => ({
      ...prev,
      bookmarked: prev.bookmarked.includes(slug)
        ? prev.bookmarked.filter((s) => s !== slug)
        : [...prev.bookmarked, slug],
    }));
  }, []);

  const resetSqlProgress = useCallback(() => {
    setProgress({ completed: [], bookmarked: [] });
  }, []);

  const reloadSqlProgress = useCallback(() => {
    setProgress(getStoredSqlProgress());
  }, []);

  return {
    progress,
    completedSet,
    bookmarkedSet,
    completedCount: progress.completed.length,
    toggleCompleted,
    toggleBookmarked,
    resetSqlProgress,
    reloadSqlProgress,
  };
}
