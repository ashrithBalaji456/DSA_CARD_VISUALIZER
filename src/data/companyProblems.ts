import type { DSAProblem } from '../types/problem';
import type { CompanyQuestion } from './companyIndex';

export const COMPANY_LINKED_PROBLEM_IDS: readonly string[] = [
  '3sum', '3sum-closest', '4sum', 'assign-cookies', 'balanced-split-array',
  'best-time-to-buy-and-sell-stock', 'best-time-to-buy-and-sell-stock-ii', 'binary-search',
  'binary-subarrays-with-sum', 'buy-two-chocolates', 'calculate-digit-sum-of-a-string',
  'car-fleet', 'container-with-most-water', 'contains-duplicate',
  'count-number-of-nice-subarrays', 'daily-temperatures', 'distribute-candies',
  'evaluate-reverse-polish-notation', 'find-all-anagrams-in-a-string', 'first-repeated-element',
  'first-unique-character-in-a-string', 'floyds-cycle-detection', 'fractional-knapsack',
  'greedy-coin-change', 'grid-reachability-bfs', 'group-anagrams',
  'intersection-of-two-arrays-ii', 'isomorphic-strings', 'jump-game',
  'k-closest-points-to-origin', 'largest-number-deleting-digit', 'longest-consecutive-sequence',
  'longest-equal-run', 'longest-repeating-character-replacement',
  'longest-substring-with-at-most-k-distinct-characters',
  'longest-substring-without-repeating-characters', 'longest-uniform-subarray-k-flips',
  'majority-element', 'majority-element-ii', 'max-consecutive-ones-iii', 'max-inventory-increase',
  'maximum-average-subarray-i', 'maximum-number-of-vowels-in-a-substring-of-given-length',
  'maximum-points-you-can-obtain-from-cards', 'maximum-product-subarray',
  'maximum-size-subarray-sum-equals-k', 'maximum-sum-of-triplet-middles', 'meeting-overlap',
  'merge-sorted-array', 'middle-of-the-linked-list', 'min-moves-to-equal-elements', 'min-stack',
  'minimum-arrows-to-burst-balloons', 'minimum-removals-mountain-array',
  'minimum-window-substring', 'move-zeroes', 'next-greater-element', 'next-permutation',
  'nth-fibonacci-number', 'number-of-substrings-containing-all-three-characters',
  'permutation-in-string', 'prefix-sum-array', 'product-of-array-except-self',
  'queue-using-two-stacks', 'railway-platforms', 'ransom-note',
  'remove-duplicates-from-sorted-array', 'remove-duplicates-linked-list', 'reshape-the-matrix',
  'reverse-linked-list', 'reverse-pairs', 'reverse-string', 'rotate-array', 'rotate-image',
  'same-frequencies-hashmap', 'second-largest-element', 'sieve-of-eratosthenes-primes-up-to-n',
  'sliding-window-maximum', 'sort-an-array', 'sort-colors', 'subarray-sum-equals-k',
  'top-k-frequent-elements', 'trapping-rain-water', 'two-sum', 'two-sum-ii-input-array-is-sorted',
  'unique-morse-code-words', 'valid-anagram', 'valid-palindrome', 'valid-parentheses',
  'valid-parenthesis-string', 'valid-sudoku', 'word-pattern',
];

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
