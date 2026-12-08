const SOLVED_STORAGE_KEY = 'dsa_atlas_solved_ids';
const BOOKMARKS_STORAGE_KEY = 'dsa_atlas_bookmarked_ids';
export const SQL_COURSE_STORAGE_KEY = 'dsa_atlas_sql_zero_to_hero_v1';

export interface StoredSqlProgress {
  completed: string[];
  bookmarked: string[];
}

export function getStoredSqlProgress(): StoredSqlProgress {
  try {
    const raw = localStorage.getItem(SQL_COURSE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        completed: Array.isArray(parsed.completed) ? parsed.completed : [],
        bookmarked: Array.isArray(parsed.bookmarked) ? parsed.bookmarked : [],
      };
    }
  } catch (e) {
    console.error('Failed to load SQL course progress from storage:', e);
  }
  return { completed: [], bookmarked: [] };
}

export function saveStoredSqlProgress(progress: StoredSqlProgress): void {
  try {
    localStorage.setItem(SQL_COURSE_STORAGE_KEY, JSON.stringify(progress));
  } catch (e) {
    console.error('Failed to save SQL course progress to storage:', e);
  }
}

export function getStoredSolvedIds(): string[] {
  try {
    const data = localStorage.getItem(SOLVED_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Failed to load solved IDs from storage:', e);
    return [];
  }
}

export function saveStoredSolvedIds(ids: string[]): void {
  try {
    localStorage.setItem(SOLVED_STORAGE_KEY, JSON.stringify(ids));
  } catch (e) {
    console.error('Failed to save solved IDs to storage:', e);
  }
}

export function getStoredBookmarkedIds(): string[] {
  try {
    const data = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Failed to load bookmarks from storage:', e);
    return [];
  }
}

export function saveStoredBookmarkedIds(ids: string[]): void {
  try {
    localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(ids));
  } catch (e) {
    console.error('Failed to save bookmarks to storage:', e);
  }
}

export function clearAllUserData(): void {
  try {
    localStorage.removeItem(SOLVED_STORAGE_KEY);
    localStorage.removeItem(BOOKMARKS_STORAGE_KEY);
    localStorage.removeItem(SQL_COURSE_STORAGE_KEY);
  } catch (e) {
    console.error('Failed to clear user data:', e);
  }
}

export function exportUserData(): string {
  const sql = getStoredSqlProgress();
  const data = {
    solved: getStoredSolvedIds(),
    bookmarks: getStoredBookmarkedIds(),
    sqlCompleted: sql.completed,
    sqlBookmarked: sql.bookmarked,
    exportedAt: new Date().toISOString(),
  };
  return JSON.stringify(data, null, 2);
}

export function importUserData(jsonString: string): boolean {
  try {
    const parsed = JSON.parse(jsonString);
    if (Array.isArray(parsed.solved)) {
      saveStoredSolvedIds(parsed.solved);
    }
    if (Array.isArray(parsed.bookmarks)) {
      saveStoredBookmarkedIds(parsed.bookmarks);
    }
    if (Array.isArray(parsed.sqlCompleted) || Array.isArray(parsed.sqlBookmarked)) {
      const current = getStoredSqlProgress();
      saveStoredSqlProgress({
        completed: Array.isArray(parsed.sqlCompleted) ? parsed.sqlCompleted : current.completed,
        bookmarked: Array.isArray(parsed.sqlBookmarked) ? parsed.sqlBookmarked : current.bookmarked,
      });
    }
    return true;
  } catch (e) {
    console.error('Failed to import user data:', e);
    return false;
  }
}

