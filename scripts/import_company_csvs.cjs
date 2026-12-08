const fs = require('fs');
const path = require('path');

const DEFAULT_SRC = path.join(
  'C:',
  'Users',
  'ashri',
  '.gemini',
  'antigravity',
  'brain',
  '043072ad-5074-4c8f-950b-d6a007cb06c1',
  'scratch',
  'company_zip',
  'leetcode-company-wise-problems-main'
);

const SRC_ROOT = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_SRC;
const OUT_PUBLIC_DIR = path.join(__dirname, '..', 'public', 'data', 'companies');
const OUT_INDEX_TS = path.join(__dirname, '..', 'src', 'data', 'companyIndex.ts');

const TIMEFRAMES = [
  { key: '30d', file: '1. Thirty Days.csv' },
  { key: '3m', file: '2. Three Months.csv' },
  { key: '6m', file: '3. Six Months.csv' },
  { key: 'more6m', file: '4. More Than Six Months.csv' },
  { key: 'all', file: '5. All.csv' },
];

function parseCsvLine(line) {
  const fields = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      fields.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  fields.push(cur);
  return fields;
}

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/\+/g, ' plus ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeDifficulty(raw) {
  const u = String(raw || '').trim().toUpperCase();
  if (u === 'EASY') return 'Easy';
  if (u === 'MEDIUM') return 'Medium';
  if (u === 'HARD') return 'Hard';
  return 'Medium';
}

function extractProblemSlug(link, title) {
  const m = String(link || '').match(/leetcode\.com\/problems\/([^/?#]+)/i);
  if (m) return m[1].toLowerCase();
  return slugify(title);
}

function normalizeAcceptance(raw) {
  const num = parseFloat(raw);
  if (!Number.isFinite(num) || num <= 0) return 0;
  // Dataset stores acceptance as decimal / 100 (e.g. 0.0058036 -> 58.0%)
  const pct = num < 0.02 ? num * 10000 : num <= 1 ? num * 100 : num;
  return Math.round(pct * 10) / 10;
}

function run() {
  if (!fs.existsSync(SRC_ROOT)) {
    console.error('Source folder not found:', SRC_ROOT);
    process.exit(1);
  }

  fs.mkdirSync(OUT_PUBLIC_DIR, { recursive: true });

  const entries = fs
    .readdirSync(SRC_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b));

  const usedSlugs = new Set();
  const companyIndex = [];
  const uniqueProblemSlugs = new Set();
  let totalRows = 0;

  for (const companyName of entries) {
    const companyDir = path.join(SRC_ROOT, companyName);
    let baseSlug = slugify(companyName) || 'company';
    let slug = baseSlug;
    let suffix = 2;
    while (usedSlugs.has(slug)) {
      slug = `${baseSlug}-${suffix++}`;
    }
    usedSlugs.add(slug);

    const problemMap = new Map();
    const tfCounts = { '30d': 0, '3m': 0, '6m': 0, more6m: 0, all: 0 };

    for (const tf of TIMEFRAMES) {
      const csvPath = path.join(companyDir, tf.file);
      if (!fs.existsSync(csvPath)) continue;
      const raw = fs.readFileSync(csvPath, 'utf8').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
      const lines = raw.split('\n').filter((l) => l.trim().length > 0);
      if (lines.length <= 1) continue;

      const header = parseCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
      const idxDiff = header.indexOf('difficulty');
      const idxTitle = header.indexOf('title');
      const idxFreq = header.indexOf('frequency');
      const idxAcc = header.indexOf('acceptance rate');
      const idxLink = header.indexOf('link');
      const idxTopics = header.indexOf('topics');

      let countInTf = 0;
      for (let i = 1; i < lines.length; i++) {
        const cols = parseCsvLine(lines[i]);
        const title = (cols[idxTitle] || '').trim();
        if (!title) continue;
        const link = (cols[idxLink] || '').trim();
        const pSlug = extractProblemSlug(link, title);
        const difficulty = normalizeDifficulty(cols[idxDiff]);
        const freqVal = Math.round((parseFloat(cols[idxFreq]) || 0) * 10) / 10;
        const acceptance = normalizeAcceptance(cols[idxAcc]);
        const topicsRaw = idxTopics >= 0 ? (cols[idxTopics] || '').trim() : '';
        const topics = topicsRaw
          ? topicsRaw
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean)
          : [];

        countInTf++;
        totalRows++;
        uniqueProblemSlugs.add(pSlug);

        let item = problemMap.get(pSlug);
        if (!item) {
          item = {
            slug: pSlug,
            title,
            difficulty,
            acceptance,
            link: link || `https://leetcode.com/problems/${pSlug}/`,
            topics,
            freq: {},
          };
          problemMap.set(pSlug, item);
        } else {
          if (item.topics.length === 0 && topics.length > 0) item.topics = topics;
          if (!item.acceptance && acceptance) item.acceptance = acceptance;
        }
        item.freq[tf.key] = freqVal;
      }
      tfCounts[tf.key] = countInTf;
    }

    const items = Array.from(problemMap.values()).sort((a, b) => {
      const fa = a.freq.all ?? a.freq['6m'] ?? a.freq['3m'] ?? a.freq['30d'] ?? a.freq.more6m ?? 0;
      const fb = b.freq.all ?? b.freq['6m'] ?? b.freq['3m'] ?? b.freq['30d'] ?? b.freq.more6m ?? 0;
      return fb - fa || a.title.localeCompare(b.title);
    });

    if (items.length === 0) continue;

    let easy = 0;
    let medium = 0;
    let hard = 0;
    for (const it of items) {
      if (it.difficulty === 'Easy') easy++;
      else if (it.difficulty === 'Medium') medium++;
      else hard++;
    }

    fs.writeFileSync(path.join(OUT_PUBLIC_DIR, `${slug}.json`), JSON.stringify(items), 'utf8');

    companyIndex.push({
      slug,
      name: companyName,
      totalAll: items.length,
      counts: tfCounts,
      easy,
      medium,
      hard,
    });
  }

  // Sort companies by totalAll descending, then name ascending
  companyIndex.sort((a, b) => b.totalAll - a.totalAll || a.name.localeCompare(b.name));

  const tsOut = `// Auto-generated by scripts/import_company_csvs.cjs — do not edit manually.
export type CompanyTimeframe = 'all' | '30d' | '3m' | '6m' | 'more6m';

export interface CompanyQuestion {
  slug: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  acceptance: number;
  link: string;
  topics: string[];
  freq: Partial<Record<CompanyTimeframe, number>>;
}

export interface CompanyMeta {
  slug: string;
  name: string;
  totalAll: number;
  counts: Record<CompanyTimeframe, number>;
  easy: number;
  medium: number;
  hard: number;
}

export const COMPANY_UNIQUE_PROBLEMS = ${uniqueProblemSlugs.size};

export const COMPANY_INDEX: CompanyMeta[] = ${JSON.stringify(companyIndex, null, 2)};
`;

  fs.writeFileSync(OUT_INDEX_TS, tsOut, 'utf8');
  console.log(
    `Imported ${companyIndex.length} companies (${uniqueProblemSlugs.size} unique LeetCode problems, ${totalRows} CSV rows).`
  );
}

run();
