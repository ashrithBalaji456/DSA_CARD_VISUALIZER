import type { DSAProblem } from '../types/problem';
import type { CompanyQuestion } from './companyIndex';

export interface CompanyResolvedItem {
  question: CompanyQuestion;
  linkedProblem?: DSAProblem;
  storageId: string;
}

function extractLeetCodeSlug(url?: string): string | null {
  if (!url) return null;
  const m = url.match(/leetcode\.com\/problems\/([^/?#]+)/i);
  return m ? m[1].toLowerCase() : null;
}

function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function resolveCompanyItems(
  questions: CompanyQuestion[],
  problems: DSAProblem[]
): CompanyResolvedItem[] {
  const bySlug = new Map<string, DSAProblem>();
  const byTitle = new Map<string, DSAProblem>();

  for (const p of problems) {
    bySlug.set(p.slug.toLowerCase(), p);
    bySlug.set(p.id.toLowerCase(), p);
    const lcSlug = extractLeetCodeSlug(p.leetcodeUrl);
    if (lcSlug && !bySlug.has(lcSlug)) {
      bySlug.set(lcSlug, p);
    }
    const norm = normalizeTitle(p.title);
    if (norm && !byTitle.has(norm)) {
      byTitle.set(norm, p);
    }
  }

  return questions.map((q) => {
    const linkedProblem =
      bySlug.get(q.slug.toLowerCase()) ||
      byTitle.get(normalizeTitle(q.title));

    const storageId = linkedProblem ? linkedProblem.id : `lc-${q.slug}`;
    return { question: q, linkedProblem, storageId };
  });
}
