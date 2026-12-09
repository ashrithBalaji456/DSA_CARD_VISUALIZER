import fs from 'fs';
import path from 'path';
import { stripTypeScriptTypes } from 'module';

function loadMod(file) {
  const src = fs.readFileSync(file, 'utf8').replace(/^import .*$/gm, '');
  const js = stripTypeScriptTypes(src, { mode: 'transform' })
    .replace(/export type [\s\S]*?;/g, '')
    .replace(/export interface [\s\S]*?\n\}/g, '')
    .replace(/export const /g, 'exports.');
  const m = { exports: {} };
  new Function('exports', js)(m.exports);
  return m.exports;
}

const problems = loadMod('src/data/problems.ts').PROBLEMS;
const infosysQ = loadMod('src/data/infosysBank.ts').INFOSYS_QUESTIONS;
const infosysDec6Q = loadMod('src/data/infosysDec6Bank.ts').INFOSYS_DEC6_QUESTIONS;
const sqlDocs = loadMod('src/data/sqlCourseIndex.ts').SQL_COURSE_INDEX;
const oaCompanies = loadMod('src/data/oaCodeIndex.ts').OA_CODE_INDEX;
const baseCats = loadMod('src/data/categories.ts').CATEGORIES;

const overridesSrc = fs.readFileSync('src/data/infosysProblems.ts', 'utf8');
const overrides = eval(
  '(' + overridesSrc.match(/INFOSYS_SLUG_TO_PROBLEM_ID[^=]*=\s*(\{[\s\S]*?\});/)[1] + ')',
);

const ALL_CATEGORIES = [
  ...baseCats.map((c) => ({ id: c.id, name: c.name, color: c.color })),
  { id: 'sql-databases', name: 'SQL / Databases', color: '#06b6d4' },
  { id: 'online-assessments', name: 'Online Assessments (OA)', color: '#f59e0b' },
];
const CAT_NAME_TO_IDX = new Map(ALL_CATEGORIES.map((c, i) => [c.name, i]));

function mapTopics(rawTopics) {
  const out = new Set();
  for (const raw of rawTopics) {
    const t = String(raw || '').toLowerCase().trim();
    if (!t) continue;
    if (/\barray|\bmatrix|\bprefix sum|\bmonotonic/.test(t)) out.add('Arrays');
    if (/\bstring|\bpalindrome|\banagram|\bkmp|\bmanacher|\brabin|\baho|\bsuffix|\bparsing/.test(t))
      out.add('Strings');
    if (/\btries?\b/.test(t)) out.add('Tries');
    if (/\bhash|\bdictionary|\bmap\b|\bset\b/.test(t)) out.add('Hashing');
    if (/\btwo pointer/.test(t)) out.add('Two Pointers');
    if (/\bsliding window/.test(t)) out.add('Sliding Window');
    if (/\bbinary search\b|\bbinary lifting/.test(t) && !/tree/.test(t)) out.add('Binary Search');
    if (/\bsort|\btopological/.test(t)) out.add('Sorting');
    if (/\blinked\s*list|\blinkedlist/.test(t)) out.add('Linked Lists');
    if (/\bstack\b|\bbracket/.test(t)) out.add('Stacks');
    if (/\bqueue|\bdeque/.test(t) && !/priority queue/.test(t)) out.add('Queues');
    if (/\bbst\b|\bbinary search tree/.test(t)) out.add('Binary Search Trees');
    if (
      (/\btree/.test(t) || /\blca\b|\blowest common ancestor|\bfenwick|\bbinary indexed/.test(t)) &&
      !/trie|spanning tree|bst|binary search tree/.test(t)
    )
      out.add('Trees');
    if (
      /\bgraph|\bbfs\b|\bdfs\b|\bbreadth|\bdepth|\bdijkstra|\bbellman|\bfloyd|\bkruskal|\bprim|\bunion find|\bdisjoint|\bbipartite|\bscc\b|\bkosaraju|\btarjan|\beuler|\bbridge|\bshortest path|\bspanning tree|\bflow\b|\btarjan|\bcycle/.test(
        t,
      )
    )
      out.add('Graphs');
    if (/\bdynamic programming|\bdp\b|\bknapsack|\blcs\b|\blis\b|\bmemoization/.test(t))
      out.add('Dynamic Programming');
    if (/\bgreedy|\binterval/.test(t)) out.add('Greedy');
    if (/\bbacktrack|\brecursion/.test(t)) out.add('Backtracking');
    if (/\bheap|\bpriority queue/.test(t)) out.add('Heaps / Priority Queues');
    if (/\bbit|\bxor\b/.test(t)) out.add('Bit Manipulation');
    if (
      /\bmath|\bnumber theory|\bprime|\bgcd|\blcm|\bcombinatorics|\bgeometry|\beuclid|\bprobability|\bmodular|\bcounting\b/.test(
        t,
      )
    )
      out.add('Math');
    if (/\bdatabase|\bsql\b/.test(t)) out.add('SQL / Databases');
  }
  return [...out];
}

// Track deduplicated items by storageId:
// diff: 0=Easy, 1=Medium, 2=Hard, 3=Practice/OA/SQL Module
const itemsMap = new Map();

function upsertItem(storageId, diffLabel, rawTopics) {
  const diffCode =
    diffLabel === 'Easy' ? 0 : diffLabel === 'Medium' ? 1 : diffLabel === 'Hard' ? 2 : 3;
  const catNames = mapTopics(rawTopics);
  const existing = itemsMap.get(storageId);
  if (!existing) {
    itemsMap.set(storageId, {
      diff: diffCode,
      cats: new Set(catNames),
    });
  } else {
    if (existing.diff === 3 && diffCode < 3) existing.diff = diffCode;
    for (const c of catNames) existing.cats.add(c);
  }
}

// 1. Core 103
for (const p of problems) {
  upsertItem(p.id, p.difficulty, p.categories);
}

// 2. Infosys 649
const byId = new Map(problems.map((p) => [p.id, p]));
const byNum = new Map(problems.filter((p) => p.number).map((p) => [p.number, p]));
const byTitle = new Map(problems.map((p) => [p.title.toLowerCase().trim(), p]));

for (const q of infosysQ) {
  let lp = overrides[q.slug] ? byId.get(overrides[q.slug]) : undefined;
  if (!lp && q.leetcodeExact && q.leetcodeNumber) lp = byNum.get(q.leetcodeNumber);
  if (!lp) lp = byTitle.get(q.name.toLowerCase().trim());
  const sid = lp ? lp.id : `infosys:${q.slug}`;
  upsertItem(sid, q.difficulty, [q.topic, ...(q.subtopics || [])]);
}

// 2b. Infosys Dec 6 Exam (5)
for (const q of infosysDec6Q) {
  upsertItem(q.id, q.difficulty, q.topics || []);
}

// 3. Company Prep 3,883
const norm = (t) =>
  t
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const lcSlug = (u) => {
  const m = (u || '').match(/leetcode\.com\/problems\/([^/?#]+)/i);
  return m ? m[1].toLowerCase() : null;
};
const cBySlug = new Map();
const cByTitle = new Map();
for (const p of problems) {
  cBySlug.set(p.slug.toLowerCase(), p);
  cBySlug.set(p.id.toLowerCase(), p);
  const s = lcSlug(p.leetcodeUrl);
  if (s && !cBySlug.has(s)) cBySlug.set(s, p);
  cByTitle.set(norm(p.title), p);
}

for (const f of fs.readdirSync('public/data/companies')) {
  if (!f.endsWith('.json')) continue;
  const arr = JSON.parse(fs.readFileSync(path.join('public/data/companies', f), 'utf8'));
  for (const q of arr) {
    const lp = cBySlug.get(q.slug.toLowerCase()) || cByTitle.get(norm(q.title));
    const sid = lp ? lp.id : `lc-${q.slug}`;
    upsertItem(sid, q.difficulty, q.topics || []);
  }
}

// 4. OA Code Bank 223
for (const c of oaCompanies) {
  const filePath = path.join('public/data/oa-code', `${c.slug}.json`);
  if (!fs.existsSync(filePath)) continue;
  const arr = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  for (const q of arr) {
    const sid = `oa-code-${q.id}`;
    itemsMap.set(sid, {
      diff: 3,
      cats: new Set(['Online Assessments (OA)']),
    });
  }
}

// 5. SQL Zero to Hero 29 modules (prefixed with sql: to avoid any slug collision)
for (const doc of sqlDocs) {
  itemsMap.set(`sql:${doc.slug}`, {
    diff: 3,
    cats: new Set(['SQL / Databases']),
  });
}

// Aggregate totals
const diffTotals = { Easy: 0, Medium: 0, Hard: 0, PracticeModule: 0 };
const catTotals = {};
for (const c of ALL_CATEGORIES) catTotals[c.name] = 0;

const compactItems = {};
for (const [sid, info] of itemsMap.entries()) {
  if (info.diff === 0) diffTotals.Easy++;
  else if (info.diff === 1) diffTotals.Medium++;
  else if (info.diff === 2) diffTotals.Hard++;
  else diffTotals.PracticeModule++;

  const idxList = [];
  for (const cName of info.cats) {
    const idx = CAT_NAME_TO_IDX.get(cName);
    if (idx !== undefined) {
      idxList.push(idx);
      catTotals[cName]++;
    }
  }
  compactItems[sid] = [info.diff, idxList];
}

fs.writeFileSync(
  'public/data/unified-coding-catalog.json',
  JSON.stringify({
    categories: ALL_CATEGORIES.map((c) => c.name),
    items: compactItems,
  }),
);

const tsOut = `// Auto-generated by scripts/build_unified_catalog.mjs — do not edit manually.
export interface UnifiedCategoryMeta {
  id: string;
  name: string;
  color: string;
  total: number;
}

export const UNIFIED_CATALOG_TOTAL_ITEMS = ${itemsMap.size};

export const UNIFIED_DIFFICULTY_TOTALS = ${JSON.stringify(diffTotals, null, 2)} as const;

export const UNIFIED_CATEGORIES: UnifiedCategoryMeta[] = ${JSON.stringify(
  ALL_CATEGORIES.map((c) => ({ ...c, total: catTotals[c.name] || 0 })),
  null,
  2,
)};
`;

fs.writeFileSync('src/data/unifiedCatalogSummary.ts', tsOut);

console.log(
  JSON.stringify(
    {
      totalUnique: itemsMap.size,
      diffTotals,
      catTotals,
      jsonSizeKB: Math.round(fs.statSync('public/data/unified-coding-catalog.json').size / 1024),
    },
    null,
    2,
  ),
);
