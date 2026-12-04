import type { DSAProblem, InfosysMeta } from '../types/problem';
import { INFOSYS_QUESTIONS, type InfosysBankQuestion } from './infosysBank';

/**
 * Infosys OA & Interview metadata mapped to existing DSA Atlas problems by problem ID.
 */
export const INFOSYS_METADATA_BY_ID: Record<string, InfosysMeta> = {
  'valid-palindrome': {
    roles: ['DSE', 'System Engineer'],
    frequency: 'Very High',
    frequencyCount: 16,
    years: [2022, 2024, 2025],
    dayPlan: 3,
    sourceCount: 14,
  },
  'valid-anagram': {
    roles: ['DSE'],
    frequency: 'Very High',
    frequencyCount: 15,
    years: [2021, 2024, 2025, 2026],
    dayPlan: 3,
    sourceCount: 12,
  },
  'nth-fibonacci-number': {
    roles: ['SP', 'System Engineer', 'DSE'],
    frequency: 'Very High',
    frequencyCount: 15,
    years: [2024, 2025],
    dayPlan: 1,
    sourceCount: 14,
  },
};

/**
 * Explicit slug -> DSAProblem.id overrides for Infosys questions that don't have
 * an exact 1:1 LeetCode number match (or have a custom Infosys problem card).
 */
export const INFOSYS_SLUG_TO_PROBLEM_ID: Record<string, string> = {
  'merge intervals': 'meeting-rooms',
  'minimum railway platforms': 'railway-platforms',
  'maximum subarray sum kadane': 'max-inventory-increase',
  'coin change minimum coins': 'greedy-coin-change',
  'merge two sorted arrays place': 'merge-sorted-array',
  'merge sorted arrays without extra space': 'merge-sorted-array',
  'string permutations': 'string-permutations',
  'minimum adjacent swaps separate evens and odds': 'minimum-adjacent-swaps-separate-evens-odds',
  'segregate even and odd values minimum adjacent swaps': 'minimum-adjacent-swaps-separate-evens-odds',
  'maximum consecutive vacation days': 'max-consecutive-ones-iii',
  'maximum sum subarray at most k distinct elements': 'maximum-sum-subarray-at-most-k-distinct-elements',
  'move zeroes end': 'move-zeroes',
  'swap contents two arrays': 'swap-two-arrays',
  'reverse string': 'reverse-string',
  'primes range sieve eratosthenes': 'sieve-of-eratosthenes-primes-up-to-n',
  'sieve eratosthenes': 'sieve-of-eratosthenes-primes-up-to-n',
  'sum primes up n': 'sum-and-count-primes-in-range',
  'prime sums': 'sum-and-count-primes-in-range',
  'largest by deleting digit': 'largest-number-deleting-digit',
  'oil tank min initial oil disturbances': 'oil-tank-minimum-disturbances',
  'assign cookies': 'assign-cookies',
  'max dishes one type no two adjacent': 'maximum-non-adjacent-picks-dish-type',
  'maximum dishes single type without adjacent picks': 'maximum-non-adjacent-picks-dish-type',
  'maximum non adjacent picks one dish type': 'maximum-non-adjacent-picks-dish-type',
  'buy two chocolates': 'buy-two-chocolates',
  'maximum sum products': 'maximum-sum-of-products',
  'maximum sum products two arrays': 'maximum-sum-of-products',
  'maximum sum triplet middles': 'maximum-sum-of-triplet-middles',
  'minimum cost make array zero subarray 1 cost x set zero cost y': 'minimum-cost-make-array-zero',
  'minimum cost reduce array zero two operations': 'minimum-cost-make-array-zero',
  'minimum work transport wine between houses': 'minimum-work-transport-wine-between-houses',
  'frequency array elements': 'frequency-of-array-elements',
  'merge sort implementation': 'sort-an-array',
  'first unique character string': 'first-unique-character-in-a-string',
};

export interface InfosysResolvedItem {
  question: InfosysBankQuestion;
  linkedProblem?: DSAProblem;
  storageId: string;
}

export function resolveInfosysItems(problems: DSAProblem[]): InfosysResolvedItem[] {
  const byId = new Map<string, DSAProblem>();
  const byNumber = new Map<number, DSAProblem>();
  const byTitle = new Map<string, DSAProblem>();

  for (const p of problems) {
    byId.set(p.id, p);
    if (p.number && !byNumber.has(p.number)) {
      byNumber.set(p.number, p);
    }
    byTitle.set(p.title.toLowerCase().trim(), p);
  }

  return INFOSYS_QUESTIONS.map((q) => {
    let linkedProblem: DSAProblem | undefined;

    // 1. Explicit override by slug
    const overrideId = INFOSYS_SLUG_TO_PROBLEM_ID[q.slug];
    if (overrideId) {
      linkedProblem = byId.get(overrideId);
    }

    // 2. Exact LeetCode number match
    if (!linkedProblem && q.leetcodeExact && q.leetcodeNumber) {
      linkedProblem = byNumber.get(q.leetcodeNumber);
    }

    // 3. Exact title match
    if (!linkedProblem) {
      linkedProblem = byTitle.get(q.name.toLowerCase().trim());
    }

    return {
      question: q,
      linkedProblem,
      storageId: linkedProblem ? linkedProblem.id : `infosys:${q.slug}`,
    };
  });
}

export function buildInfosysProblemList(baseProblems: DSAProblem[]): DSAProblem[] {
  const result: DSAProblem[] = [];
  for (const p of baseProblems) {
    const meta = p.infosys || INFOSYS_METADATA_BY_ID[p.id];
    if (meta) {
      result.push({ ...p, infosys: meta });
    }
  }
  return result;
}
