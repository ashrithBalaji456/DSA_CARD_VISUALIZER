import fs from 'fs';
import { execFileSync } from 'child_process';
import { stripTypeScriptTypes } from 'module';

function loadMod(file) {
  const src = fs.readFileSync(file, 'utf8').replace(/^import .*$/gm, '');
  const js = stripTypeScriptTypes(src, { mode: 'transform' })
    .replace(/export type [\s\S]*?;/g, '')
    .replace(/export interface [\s\S]*?\n\}/g, '')
    .replace(/export function /g, 'function ')
    .replace(/export const /g, 'exports.');
  const m = { exports: {} };
  new Function('exports', js)(m.exports);
  return m.exports;
}

function extractLeetCodeSlug(url) {
  if (!url) return null;
  const m = String(url).match(/leetcode\.com\/problems\/([^/?#]+)/i);
  return m ? m[1].toLowerCase() : null;
}

function normalizeTitle(title) {
  return String(title || '')
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// 1. Sync COMPANY_LINKED_PROBLEM_IDS in src/data/companyProblems.ts
const PROBLEMS = loadMod('src/data/problems.ts').PROBLEMS;
const bySlug = new Map();
const byTitle = new Map();

for (const p of PROBLEMS) {
  bySlug.set(p.slug.toLowerCase(), p);
  bySlug.set(p.id.toLowerCase(), p);
  const lcSlug = extractLeetCodeSlug(p.leetcodeUrl);
  if (lcSlug && !bySlug.has(lcSlug)) bySlug.set(lcSlug, p);
  const norm = normalizeTitle(p.title);
  if (norm && !byTitle.has(norm)) byTitle.set(norm, p);
}

const matchedIds = new Set();
const companyDir = 'public/data/companies';
for (const file of fs.readdirSync(companyDir)) {
  if (!file.endsWith('.json')) continue;
  const data = JSON.parse(fs.readFileSync(`${companyDir}/${file}`, 'utf8'));
  const qs = Array.isArray(data) ? data : data.questions || [];
  for (const q of qs) {
    const linked =
      bySlug.get(String(q.slug || '').toLowerCase()) ||
      byTitle.get(normalizeTitle(q.title));
    if (linked) matchedIds.add(linked.id);
  }
}

const sortedIds = [...matchedIds].sort();
const companyProblemsPath = 'src/data/companyProblems.ts';
const companyProblemsSrc = fs.readFileSync(companyProblemsPath, 'utf8');

// Format lines cleanly <= 100 chars
const lines = [];
let cur = ' ';
for (const id of sortedIds) {
  const token = `'${id}',`;
  if ((cur + ' ' + token).length > 96) {
    lines.push('  ' + cur.trim());
    cur = token;
  } else {
    cur += ' ' + token;
  }
}
if (cur.trim()) lines.push('  ' + cur.trim());

const replacementBlock = `export const COMPANY_LINKED_PROBLEM_IDS: readonly string[] = [\n${lines.join('\n')}\n];`;
const updatedCompanyProblems = companyProblemsSrc.replace(
  /export const COMPANY_LINKED_PROBLEM_IDS:\s*readonly string\[\]\s*=\s*\[[\s\S]*?\];/,
  replacementBlock,
);

if (updatedCompanyProblems === companyProblemsSrc) {
  console.log('[1/4] companyProblems.ts already up to date (' + sortedIds.length + ' linked IDs)');
} else {
  fs.writeFileSync(companyProblemsPath, updatedCompanyProblems, 'utf8');
  console.log('[1/4] Updated companyProblems.ts -> ' + sortedIds.length + ' linked IDs');
}

// 2. Rebuild Unified Coding Catalog (public/data/unified-coding-catalog.json + src/data/unifiedCatalogSummary.ts)
console.log('[2/4] Rebuilding unified coding catalog...');
execFileSync(process.execPath, ['scripts/build_unified_catalog.mjs'], { stdio: 'inherit' });

// 3. Rebuild DSA_ATLAS_CONTENT_README.md + animated SVGs
console.log('[3/4] Rebuilding DSA_ATLAS_CONTENT_README.md and animated SVG banners...');
execFileSync(process.execPath, ['scripts/build_content_readme.mjs'], { stdio: 'inherit' });

// 4. Integrity check across PROBLEMS & visualizers
const ids = new Set();
const nums = new Set();
let dupId = 0;
let dupNum = 0;
let missingVis = 0;
for (const p of PROBLEMS) {
  if (ids.has(p.id)) dupId++;
  ids.add(p.id);
  if (nums.has(p.number)) dupNum++;
  nums.add(p.number);
  if (p.visualizerUrl && !fs.existsSync('public' + p.visualizerUrl)) {
    console.error('MISSING VISUALIZER:', p.id, p.visualizerUrl);
    missingVis++;
  }
  for (const s of p.solutions || []) {
    if (s.visualizerUrl && !fs.existsSync('public' + s.visualizerUrl)) {
      console.error('MISSING SOLUTION VISUALIZER:', p.id, s.id, s.visualizerUrl);
      missingVis++;
    }
  }
}
console.log('[4/4] Integrity Check:', JSON.stringify({ problems: PROBLEMS.length, dupId, dupNum, missingVis, companyLinkedIds: sortedIds.length }));
if (dupId > 0 || dupNum > 0 || missingVis > 0) process.exit(1);
