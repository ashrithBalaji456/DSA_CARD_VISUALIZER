import fs from 'fs';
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

const PROBLEMS = loadMod('src/data/problems.ts').PROBLEMS;
const COMPANY_MOD = loadMod('src/data/companyIndex.ts');
const COMPANY_INDEX = COMPANY_MOD.COMPANY_INDEX;
const COMPANY_UNIQUE_PROBLEMS = COMPANY_MOD.COMPANY_UNIQUE_PROBLEMS;
const COMPANY_LINKED_PROBLEM_IDS = loadMod('src/data/companyProblems.ts').COMPANY_LINKED_PROBLEM_IDS;
const INFOSYS_MOD = loadMod('src/data/infosysBank.ts');
const INFOSYS_QUESTIONS = INFOSYS_MOD.INFOSYS_QUESTIONS;
const INFOSYS_PLAN = INFOSYS_MOD.INFOSYS_PLAN;
const INFOSYS_TOTAL_CITATIONS = INFOSYS_MOD.INFOSYS_TOTAL_CITATIONS;
const INFOSYS_DEC6_QUESTIONS = loadMod('src/data/infosysDec6Bank.ts').INFOSYS_DEC6_QUESTIONS;
const SQL_COURSE_INDEX = loadMod('src/data/sqlCourseIndex.ts').SQL_COURSE_INDEX;
const APTITUDE_MOD = loadMod('src/data/aptitudeIndex.ts');
const APTITUDE_COMPANY_INDEX = APTITUDE_MOD.APTITUDE_COMPANY_INDEX;
const APTITUDE_TOTAL_QUESTIONS = APTITUDE_MOD.APTITUDE_TOTAL_QUESTIONS;
const APT_TOPICS_MOD = loadMod('src/data/aptitudeTopicsIndex.ts');
const APTITUDE_TOPICS_INDEX = APT_TOPICS_MOD.APTITUDE_TOPICS_INDEX;
const APTITUDE_COMPANY_GUIDES = APT_TOPICS_MOD.APTITUDE_COMPANY_GUIDES;
const APTITUDE_TOPICS_TOTAL_QUESTIONS = APT_TOPICS_MOD.APTITUDE_TOPICS_TOTAL_QUESTIONS;
const OA_MOD = loadMod('src/data/oaCodeIndex.ts');
const OA_CODE_INDEX = OA_MOD.OA_CODE_INDEX;
const OA_CODE_TOTAL = OA_MOD.OA_CODE_TOTAL;
const CUSTOM_CODE_PRESETS = loadMod('src/data/customCodePresets.ts').CUSTOM_CODE_PRESETS;
const UNIFIED_MOD = loadMod('src/data/unifiedCatalogSummary.ts');
const UNIFIED_CATEGORIES = UNIFIED_MOD.UNIFIED_CATEGORIES;
const UNIFIED_CATALOG_TOTAL_ITEMS = UNIFIED_MOD.UNIFIED_CATALOG_TOTAL_ITEMS;

const overridesSrc = fs.readFileSync('src/data/infosysProblems.ts', 'utf8');
const INFOSYS_OVERRIDES = eval(
  '(' + overridesSrc.match(/INFOSYS_SLUG_TO_PROBLEM_ID[^=]*=\s*(\{[\s\S]*?\});/)[1] + ')',
);

const diffBadge = (d) =>
  d === 'Easy' ? '🟢 Easy' : d === 'Medium' ? '🟡 Medium' : '🔴 Hard';

const esc = (s = '') => String(s).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();

function getPrimaryCategory(p) {
  const c0 = (p.categories && p.categories[0]) || 'Arrays';
  if (c0 === 'Linked List') return 'Linked Lists';
  if (c0 === 'Simulation') return 'Simulation & Matrix';
  return c0;
}

const preferredCatOrder = [
  'Arrays',
  'Strings',
  'Hashing',
  'Two Pointers',
  'Sliding Window',
  'Binary Search',
  'Sorting',
  'Linked Lists',
  'Stacks',
  'Queues',
  'Trees',
  'Binary Search Trees',
  'Graphs',
  'Dynamic Programming',
  'Greedy',
  'Backtracking',
  'Heaps / Priority Queues',
  'Tries',
  'Bit Manipulation',
  'Math & Number Theory',
  'Math',
  'Simulation & Matrix',
];

const grouped = new Map();
for (const p of PROBLEMS) {
  const cat = getPrimaryCategory(p);
  if (!grouped.has(cat)) grouped.set(cat, []);
  grouped.get(cat).push(p);
}

const catOrder = [
  ...preferredCatOrder.filter((c) => grouped.has(c)),
  ...[...grouped.keys()].filter((c) => !preferredCatOrder.includes(c)),
];

const totalProblems = PROBLEMS.length;
const totalApproachPlayCards = PROBLEMS.reduce(
  (sum, p) =>
    sum +
    (p.solutions && p.solutions.length > 0
      ? p.solutions.filter((s) => s.visualizerUrl).length
      : p.visualizerUrl
      ? 1
      : 0),
  0,
);
const totalDec6PlayCards = INFOSYS_DEC6_QUESTIONS.filter((q) => !!q.visualizerUrl).length;
const totalPlayCardViews = totalApproachPlayCards + totalDec6PlayCards;
const multiApproachCount = PROBLEMS.filter((p) => p.solutions && p.solutions.length > 1).length;

const diffCounts = {
  Easy: PROBLEMS.filter((p) => p.difficulty === 'Easy').length,
  Medium: PROBLEMS.filter((p) => p.difficulty === 'Medium').length,
  Hard: PROBLEMS.filter((p) => p.difficulty === 'Hard').length,
};

// Infosys stats & exact Play Card linkage
const infDiff = { Easy: 0, Medium: 0, Hard: 0 };
const infTopics = {};
const infRoles = {};
for (const q of INFOSYS_QUESTIONS) {
  infDiff[q.difficulty] = (infDiff[q.difficulty] || 0) + 1;
  infTopics[q.topic] = (infTopics[q.topic] || 0) + 1;
  for (const r of q.roles || []) infRoles[r] = (infRoles[r] || 0) + 1;
}

const byId = new Map(PROBLEMS.map((p) => [p.id, p]));
const byNum = new Map();
for (const p of PROBLEMS) if (p.number && !byNum.has(p.number)) byNum.set(p.number, p);
const byTitle = new Map(PROBLEMS.map((p) => [p.title.toLowerCase().trim(), p]));

let infosysLinkedCount = 0;
for (const q of INFOSYS_QUESTIONS) {
  const overrideId = INFOSYS_OVERRIDES[q.slug];
  let matched = overrideId ? byId.get(overrideId) : undefined;
  if (!matched && q.leetcodeNumber && byNum.has(q.leetcodeNumber)) matched = byNum.get(q.leetcodeNumber);
  if (!matched && q.leetcodeExact) {
    const clean = String(q.leetcode || '').replace(/^(?:LC\s*)?\d+\s*[.:-]?\s*/i, '').trim().toLowerCase();
    matched = byTitle.get(clean);
  }
  if (!matched) matched = byTitle.get(q.name.toLowerCase().trim());
  if (matched) infosysLinkedCount++;
}

const catMeta = {
  'Arrays': { emoji: '🧊', color: '0EA5E9', desc: 'Prefix Sums, Boyer-Moore Voting, Kadane, Permutations, In-Place Partitioning & Multiset Hashing' },
  'Strings': { emoji: '🔤', color: 'A855F7', desc: 'Anagrams, Bijections, Frequency Arrays, Isomorphic Mappings & Palindrome Patterns' },
  'Hashing': { emoji: '🔑', color: 'EC4899', desc: 'HashMaps, HashSets, Frequency Counting & Fast Lookups' },
  'Two Pointers': { emoji: '🎯', color: '06B6D4', desc: 'Converging Ends, Sorted Search, Container Bottlenecks & Trapping Rain Water' },
  'Sliding Window': { emoji: '🪟', color: '10B981', desc: 'Fixed/Variable Windows, Monotonic Deques, Distinct Budgets & Inclusion-Exclusion Subarrays' },
  'Binary Search': { emoji: '🔍', color: '6366F1', desc: 'Sorted Space Bisection, Lower/Upper Bounds & Answer-Space Search' },
  'Sorting': { emoji: '📊', color: 'F59E0B', desc: 'Divide & Conquer Merge Sort & Inversion Counting' },
  'Linked Lists': { emoji: '🔗', color: '14B8A6', desc: 'Fast & Slow Pointers, In-Place Reversal (Iterative + Recursive) & Deduplication' },
  'Stacks': { emoji: '📚', color: 'F97316', desc: 'Monotonic Stacks, Dual-Stack Min Snapshot, RPN Evaluation & Stack-Backed Queues' },
  'Queues': { emoji: '🎟️', color: '84CC16', desc: 'FIFO Buffers, Circular Queues & Level-Order Pipelines' },
  'Trees': { emoji: '🌳', color: '22C55E', desc: 'Traversals, Recursion Trees, Diameter & Structural Tree Operations' },
  'Binary Search Trees': { emoji: '🌲', color: '10B981', desc: 'BST Validation, Range Queries & Ordered Search' },
  'Graphs': { emoji: '🕸️', color: '3B82F6', desc: 'Multi-Directional Grid BFS Shortest Path & Traversals' },
  'Dynamic Programming': { emoji: '🧠', color: '8B5CF6', desc: 'State Transitions, Memoization, Tabulation & Space Optimization' },
  'Greedy': { emoji: '⚡', color: 'EAB308', desc: 'Interval Scheduling, Balloon Piercing, Sweep Line, Fractional Knapsack & Layer Slicing' },
  'Backtracking': { emoji: '🧬', color: 'F43F5E', desc: 'Duplicate-Pruned Permutations & Recursion State Exploration' },
  'Heaps / Priority Queues': { emoji: '⛰️', color: 'D946EF', desc: 'Bounded Top-K Max-Heap Selection' },
  'Tries': { emoji: '🌿', color: '0284C7', desc: 'Prefix Trees & Word Matching' },
  'Bit Manipulation': { emoji: '💾', color: '065F46', desc: 'Bitmasks, XOR Invariants & Binary Operations' },
  'Math & Number Theory': { emoji: '🔢', color: 'BE123C', desc: 'Sieve of Eratosthenes, Range Primes, Nearest/Next/Previous Prime & Nth Prime' },
  'Math': { emoji: '📐', color: 'FB7185', desc: 'Fibonacci Recursion Trees, Memoization & Rolling O(1) State' },
  'Simulation & Matrix': { emoji: '🎛️', color: '6366F1', desc: 'Bounded State Simulation & Exhaustive Parameter Search' },
};

const specialSheetNames = new Set(['Final 450 DSA Sheet', 'NeetCode 150', 'Blind 75', 'All SQL Problems']);
const curatedSheets = COMPANY_INDEX.filter((c) => specialSheetNames.has(c.name));
const actualCompanies = COMPANY_INDEX.filter((c) => !specialSheetNames.has(c.name));
const top50Companies = actualCompanies.slice(0, 50);
const remainingCompanies = actualCompanies.slice(50);

const totalAptitudeQs = APTITUDE_TOTAL_QUESTIONS + APTITUDE_TOPICS_TOTAL_QUESTIONS;

// Update animated SVGs dynamically so counts & bar ratios stay accurate
const heroSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 260" width="100%" height="260" role="img" aria-label="DSA Atlas Content Encyclopedia Banner">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#070B18"/>
      <stop offset="45%" stop-color="#0F1733"/>
      <stop offset="100%" stop-color="#130D2B"/>
    </linearGradient>
    <linearGradient id="titleGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#38BDF8">
        <animate attributeName="stop-color" values="#38BDF8;#818CF8;#EC4899;#38BDF8" dur="7s" repeatCount="indefinite"/>
      </stop>
      <stop offset="50%" stop-color="#A855F7">
        <animate attributeName="stop-color" values="#A855F7;#38BDF8;#22C55E;#A855F7" dur="7s" repeatCount="indefinite"/>
      </stop>
      <stop offset="100%" stop-color="#F43F5E">
        <animate attributeName="stop-color" values="#F43F5E;#34D399;#818CF8;#F43F5E" dur="7s" repeatCount="indefinite"/>
      </stop>
    </linearGradient>
    <linearGradient id="railGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#38BDF8" stop-opacity="0"/>
      <stop offset="50%" stop-color="#38BDF8" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#A855F7" stop-opacity="0"/>
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="8" result="blur"/>
      <feComposite in="SourceGraphic" in2="blur" operator="over"/>
    </filter>
    <style>
      @keyframes floatSlow {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-8px); }
      }
      @keyframes pulseOrb {
        0%, 100% { opacity: 0.35; transform: scale(1); }
        50% { opacity: 0.7; transform: scale(1.08); }
      }
      @keyframes dashMove {
        to { stroke-dashoffset: -120; }
      }
      @keyframes scanBeam {
        0% { transform: translateX(-260px); opacity: 0; }
        25% { opacity: 0.85; }
        75% { opacity: 0.85; }
        100% { transform: translateX(1240px); opacity: 0; }
      }
      .float-1 { animation: floatSlow 4.5s ease-in-out infinite; }
      .float-2 { animation: floatSlow 5.5s ease-in-out infinite 0.8s; }
      .orb { transform-origin: center; animation: pulseOrb 5s ease-in-out infinite; }
      .dash { stroke-dasharray: 10 10; animation: dashMove 4s linear infinite; }
      .beam { animation: scanBeam 5.5s ease-in-out infinite; }
    </style>
  </defs>

  <rect width="1200" height="260" rx="22" fill="url(#bgGrad)"/>
  <rect x="2" y="2" width="1196" height="256" rx="20" fill="none" stroke="url(#titleGrad)" stroke-opacity="0.45" stroke-width="2"/>

  <circle class="orb" cx="150" cy="60" r="85" fill="#38BDF8" opacity="0.12"/>
  <circle class="orb" cx="1050" cy="190" r="105" fill="#A855F7" opacity="0.14"/>
  <circle class="orb" cx="620" cy="30" r="70" fill="#EC4899" opacity="0.09"/>

  <g stroke="#FFFFFF" stroke-opacity="0.04" stroke-width="1">
    <line x1="0" y1="65" x2="1200" y2="65"/>
    <line x1="0" y1="130" x2="1200" y2="130"/>
    <line x1="0" y1="195" x2="1200" y2="195"/>
    <line x1="200" y1="0" x2="200" y2="260"/>
    <line x1="400" y1="0" x2="400" y2="260"/>
    <line x1="600" y1="0" x2="600" y2="260"/>
    <line x1="800" y1="0" x2="800" y2="260"/>
    <line x1="1000" y1="0" x2="1000" y2="260"/>
  </g>

  <path class="dash" d="M 40 218 Q 300 185 600 215 T 1160 205" fill="none" stroke="#38BDF8" stroke-opacity="0.45" stroke-width="2"/>
  <path class="dash" d="M 40 42 Q 350 75 650 38 T 1160 50" fill="none" stroke="#EC4899" stroke-opacity="0.35" stroke-width="1.5"/>
  <rect class="beam" x="0" y="253" width="220" height="4" rx="2" fill="url(#railGrad)"/>

  <g class="float-1" transform="translate(65, 76)">
    <rect width="108" height="108" rx="20" fill="#0F172A" fill-opacity="0.88" stroke="#38BDF8" stroke-opacity="0.7" stroke-width="2"/>
    <rect x="16" y="18" width="76" height="10" rx="5" fill="#38BDF8" fill-opacity="0.35"/>
    <rect x="16" y="36" width="52" height="8" rx="4" fill="#A855F7" fill-opacity="0.5"/>
    <polygon points="44,58 72,74 44,90" fill="#22D3EE" filter="url(#glow)"/>
  </g>

  <g class="float-2" transform="translate(1025, 76)">
    <rect width="110" height="108" rx="20" fill="#0F172A" fill-opacity="0.88" stroke="#A855F7" stroke-opacity="0.7" stroke-width="2"/>
    <rect x="18" y="64" width="14" height="28" rx="4" fill="#38BDF8">
      <animate attributeName="height" values="28;48;28" dur="2.2s" repeatCount="indefinite"/>
      <animate attributeName="y" values="64;44;64" dur="2.2s" repeatCount="indefinite"/>
    </rect>
    <rect x="38" y="42" width="14" height="50" rx="4" fill="#A855F7">
      <animate attributeName="height" values="50;26;50" dur="2.6s" repeatCount="indefinite"/>
      <animate attributeName="y" values="42;66;42" dur="2.6s" repeatCount="indefinite"/>
    </rect>
    <rect x="58" y="30" width="14" height="62" rx="4" fill="#EC4899">
      <animate attributeName="height" values="62;38;62" dur="2.0s" repeatCount="indefinite"/>
      <animate attributeName="y" values="30;54;30" dur="2.0s" repeatCount="indefinite"/>
    </rect>
    <rect x="78" y="52" width="14" height="40" rx="4" fill="#10B981">
      <animate attributeName="height" values="40;60;40" dur="2.4s" repeatCount="indefinite"/>
      <animate attributeName="y" values="52;32;52" dur="2.4s" repeatCount="indefinite"/>
    </rect>
  </g>

  <text x="600" y="98" text-anchor="middle" font-family="Segoe UI, system-ui, -apple-system, sans-serif" font-size="44" font-weight="800" fill="url(#titleGrad)" letter-spacing="1.2">
    DSA ATLAS — CONTENT &amp; PLAY CARD GUIDE
  </text>
  <text x="600" y="138" text-anchor="middle" font-family="Segoe UI, system-ui, -apple-system, sans-serif" font-size="18" font-weight="500" fill="#E2E8F0">
    ${totalProblems} Interactive DSA Play Cards  •  ${COMPANY_INDEX.length} Companies &amp; Sheets  •  ${INFOSYS_QUESTIONS.length} Infosys Questions  •  SQL Zero to Hero  •  ${totalAptitudeQs.toLocaleString()} Aptitude Qs  •  Live Java Visualizer
  </text>

  <g transform="translate(228, 168)" font-family="Segoe UI, system-ui, sans-serif" font-size="13" font-weight="700">
    <rect x="0" y="0" width="166" height="32" rx="16" fill="#0EA5E9" fill-opacity="0.18" stroke="#38BDF8" stroke-opacity="0.65"/>
    <text x="83" y="21" text-anchor="middle" fill="#7DD3FC">🎬 ${totalPlayCardViews} Play Card Views</text>

    <rect x="184" y="0" width="184" height="32" rx="16" fill="#8B5CF6" fill-opacity="0.18" stroke="#A78BFA" stroke-opacity="0.65"/>
    <text x="276" y="21" text-anchor="middle" fill="#DDD6FE">🏢 ${COMPANY_UNIQUE_PROBLEMS.toLocaleString()} Company Problems</text>

    <rect x="386" y="0" width="168" height="32" rx="16" fill="#10B981" fill-opacity="0.18" stroke="#34D399" stroke-opacity="0.65"/>
    <text x="470" y="21" text-anchor="middle" fill="#A7F3D0">🗄️ ${SQL_COURSE_INDEX.length} SQL Modules</text>

    <rect x="572" y="0" width="172" height="32" rx="16" fill="#F59E0B" fill-opacity="0.18" stroke="#FBBF24" stroke-opacity="0.65"/>
    <text x="658" y="21" text-anchor="middle" fill="#FDE68A">🧪 ${OA_CODE_TOTAL} OA Code Bank</text>
  </g>
</svg>
`;

const servicesSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 320" width="100%" height="320" role="img" aria-label="DSA Atlas Learning Ecosystem Services">
  <defs>
    <linearGradient id="cardBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0B1120"/>
      <stop offset="100%" stop-color="#111827"/>
    </linearGradient>
    <style>
      @keyframes flowDash {
        to { stroke-dashoffset: -40; }
      }
      @keyframes cardPulse {
        0%, 100% { opacity: 0.7; }
        50% { opacity: 1; }
      }
      .flow { stroke-dasharray: 8 6; animation: flowDash 2.2s linear infinite; }
      .glow-stroke { animation: cardPulse 3s ease-in-out infinite; }
    </style>
  </defs>

  <rect width="1200" height="320" rx="18" fill="#070B16" stroke="#1E293B" stroke-width="2"/>

  <g transform="translate(475, 110)">
    <rect width="250" height="100" rx="18" fill="url(#cardBg)" stroke="#6366F1" stroke-width="2.5" class="glow-stroke"/>
    <text x="125" y="38" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="18" font-weight="800" fill="#FFFFFF">🧭 DSA ATLAS HUB</text>
    <text x="125" y="62" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="13" font-weight="600" fill="#A5B4FC">${UNIFIED_CATALOG_TOTAL_ITEMS.toLocaleString()} Unified Coding Items</text>
    <text x="125" y="82" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="12" fill="#94A3B8">+ ${totalAptitudeQs.toLocaleString()} Aptitude &amp; Live Java Sandbox</text>
  </g>

  <path class="flow" d="M 475 140 L 310 68" fill="none" stroke="#38BDF8" stroke-width="2.2"/>
  <path class="flow" d="M 475 160 L 310 160" fill="none" stroke="#10B981" stroke-width="2.2"/>
  <path class="flow" d="M 475 180 L 310 252" fill="none" stroke="#A855F7" stroke-width="2.2"/>
  <path class="flow" d="M 725 140 L 890 68" fill="none" stroke="#F59E0B" stroke-width="2.2"/>
  <path class="flow" d="M 725 160 L 890 160" fill="none" stroke="#06B6D4" stroke-width="2.2"/>
  <path class="flow" d="M 725 180 L 890 252" fill="none" stroke="#EC4899" stroke-width="2.2"/>

  <g transform="translate(30, 26)">
    <rect width="280" height="76" rx="14" fill="url(#cardBg)" stroke="#38BDF8" stroke-width="2"/>
    <text x="18" y="31" font-family="Segoe UI, sans-serif" font-size="15" font-weight="700" fill="#7DD3FC">🎬 Interactive Play Cards</text>
    <text x="18" y="54" font-family="Segoe UI, sans-serif" font-size="12.5" fill="#CBD5E1">${totalProblems} DSA Problems • ${totalApproachPlayCards} Approach Views</text>
  </g>

  <g transform="translate(30, 122)">
    <rect width="280" height="76" rx="14" fill="url(#cardBg)" stroke="#10B981" stroke-width="2"/>
    <text x="18" y="31" font-family="Segoe UI, sans-serif" font-size="15" font-weight="700" fill="#6EE7B7">💼 Infosys Prep + Dec 6</text>
    <text x="18" y="54" font-family="Segoe UI, sans-serif" font-size="12.5" fill="#CBD5E1">${INFOSYS_QUESTIONS.length} Qs • 30-Day Plan • ${totalDec6PlayCards} 3D Exam Visuals</text>
  </g>

  <g transform="translate(30, 218)">
    <rect width="280" height="76" rx="14" fill="url(#cardBg)" stroke="#A855F7" stroke-width="2"/>
    <text x="18" y="31" font-family="Segoe UI, sans-serif" font-size="15" font-weight="700" fill="#E9D5FF">🏢 Company Prep &amp; OA Bank</text>
    <text x="18" y="54" font-family="Segoe UI, sans-serif" font-size="12.5" fill="#CBD5E1">${COMPANY_INDEX.length} Companies/Sheets • ${OA_CODE_TOTAL} OA Code Qs</text>
  </g>

  <g transform="translate(890, 26)">
    <rect width="280" height="76" rx="14" fill="url(#cardBg)" stroke="#F59E0B" stroke-width="2"/>
    <text x="18" y="31" font-family="Segoe UI, sans-serif" font-size="15" font-weight="700" fill="#FDE68A">🗄️ SQL Zero to Hero</text>
    <text x="18" y="54" font-family="Segoe UI, sans-serif" font-size="12.5" fill="#CBD5E1">${SQL_COURSE_INDEX.length} Modules • LC SQL 50 • ER &amp; Flow Visuals</text>
  </g>

  <g transform="translate(890, 122)">
    <rect width="280" height="76" rx="14" fill="url(#cardBg)" stroke="#06B6D4" stroke-width="2"/>
    <text x="18" y="31" font-family="Segoe UI, sans-serif" font-size="15" font-weight="700" fill="#A5F3FC">⚡ Live Java Code Sandbox</text>
    <text x="18" y="54" font-family="Segoe UI, sans-serif" font-size="12.5" fill="#CBD5E1">Java 8–22 • Bars/Trees/Graphs/Heap/Crash</text>
  </g>

  <g transform="translate(890, 218)">
    <rect width="280" height="76" rx="14" fill="url(#cardBg)" stroke="#EC4899" stroke-width="2"/>
    <text x="18" y="31" font-family="Segoe UI, sans-serif" font-size="15" font-weight="700" fill="#FBCFE8">🎓 Aptitude &amp; Reasoning Hub</text>
    <text x="18" y="54" font-family="Segoe UI, sans-serif" font-size="12.5" fill="#CBD5E1">${totalAptitudeQs.toLocaleString()} Qs • ${APTITUDE_TOPICS_INDEX.length} Topics • ${APTITUDE_COMPANY_GUIDES.length} Company Guides</text>
  </g>
</svg>
`;

const trackW = 1144;
const easyW = Math.round((diffCounts.Easy / totalProblems) * trackW);
const hardW = Math.max(24, Math.round((diffCounts.Hard / totalProblems) * trackW));
const medW = trackW - easyW - hardW;
const easyPct = ((diffCounts.Easy / totalProblems) * 100).toFixed(1);
const medPct = ((diffCounts.Medium / totalProblems) * 100).toFixed(1);
const hardPct = ((diffCounts.Hard / totalProblems) * 100).toFixed(1);

const barSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 110" width="100%" height="110" role="img" aria-label="Play Card Difficulty Breakdown">
  <defs>
    <style>
      @keyframes growBar {
        from { transform: scaleX(0.15); }
        to { transform: scaleX(1); }
      }
      @keyframes glowText {
        0%, 100% { opacity: 0.85; }
        50% { opacity: 1; }
      }
      .bar-anim {
        transform-origin: left center;
        animation: growBar 1.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      .pulse-txt {
        animation: glowText 2.5s ease-in-out infinite;
      }
    </style>
  </defs>
  <rect width="1200" height="110" rx="16" fill="#0A1020" stroke="#1E293B" stroke-width="1.5"/>
  <text x="28" y="34" font-family="Segoe UI, sans-serif" font-size="14.5" font-weight="700" fill="#E2E8F0">
    🎬 PLAY CARD COVERAGE — ${totalProblems} / ${totalProblems} Curated DSA Problems (100%) + ${totalDec6PlayCards} Infosys 6th Dec 3D Exam Visualizers = ${totalPlayCardViews} Interactive Play Card Views
  </text>

  <rect x="28" y="50" width="${trackW}" height="22" rx="11" fill="#1E293B"/>
  <rect class="bar-anim" x="28" y="50" width="${easyW}" height="22" rx="11" fill="#10B981"/>
  <rect class="bar-anim" x="${28 + easyW - 10}" y="50" width="${medW + 10}" height="22" fill="#F59E0B"/>
  <rect class="bar-anim" x="${28 + easyW + medW}" y="50" width="${hardW}" height="22" rx="11" fill="#EF4444"/>

  <g font-family="Segoe UI, sans-serif" font-size="12.5" font-weight="700" class="pulse-txt">
    <circle cx="38" cy="92" r="5" fill="#10B981"/>
    <text x="50" y="96" fill="#6EE7B7">Easy: ${diffCounts.Easy} Problems (${easyPct}%)</text>

    <circle cx="280" cy="92" r="5" fill="#F59E0B"/>
    <text x="292" y="96" fill="#FDE68A">Medium: ${diffCounts.Medium} Problems (${medPct}%)</text>

    <circle cx="550" cy="92" r="5" fill="#EF4444"/>
    <text x="562" y="96" fill="#FCA5A5">Hard: ${diffCounts.Hard} Problems (${hardPct}%)</text>

    <circle cx="805" cy="92" r="5" fill="#38BDF8"/>
    <text x="817" y="96" fill="#7DD3FC">${multiApproachCount} Multi-Approach Cards • ${totalApproachPlayCards} Approach Play Cards + ${totalDec6PlayCards} Infosys 3D Cards</text>
  </g>
</svg>
`;

fs.mkdirSync('docs/assets', { recursive: true });
fs.writeFileSync('docs/assets/hero-banner.svg', heroSvg, 'utf8');
fs.writeFileSync('docs/assets/services-pulse.svg', servicesSvg, 'utf8');
fs.writeFileSync('docs/assets/playcard-difficulty-bar.svg', barSvg, 'utf8');

const backticks = '```';
const md = [];

md.push(`<div align="center">

<img src="./docs/assets/hero-banner.svg" alt="DSA Atlas Content & Play Card Encyclopedia" width="100%" />

<br/><br/>

[![Curated DSA Problems](https://img.shields.io/badge/DSA_Play_Cards-${totalProblems}_Problems-0EA5E9?style=for-the-badge&logo=leetcode&logoColor=white)](#4--complete-dsa-problem-library--play-cards-by-category)
[![Approach Visualizers](https://img.shields.io/badge/Interactive_Play_Card_Views-${totalPlayCardViews}_Visualizers-8B5CF6?style=for-the-badge&logo=youtube&logoColor=white)](#2--what-are-play-cards--where-are-they-available)
[![Unified Coding Catalog](https://img.shields.io/badge/Unified_Coding_Items-${UNIFIED_CATALOG_TOTAL_ITEMS.toLocaleString()}-10B981?style=for-the-badge&logo=databricks&logoColor=white)](#1--website-services-at-a-glance)
[![Companies Covered](https://img.shields.io/badge/Companies_%26_Sheets-${COMPANY_INDEX.length}-F59E0B?style=for-the-badge&logo=glassdoor&logoColor=white)](#7--company-prep-directory-${COMPANY_INDEX.length}-companies--sheets)
[![Infosys Prep](https://img.shields.io/badge/Infosys_Bank-${INFOSYS_QUESTIONS.length}_Questions-06B6D4?style=for-the-badge&logo=infosys&logoColor=white)](#6--infosys-prep-hub--6th-december-3d-exam-pack)
[![SQL Zero to Hero](https://img.shields.io/badge/SQL_Zero_to_Hero-${SQL_COURSE_INDEX.length}_Modules-EC4899?style=for-the-badge&logo=mysql&logoColor=white)](#9--sql-zero-to-hero--visualizers)
[![Aptitude Hub](https://img.shields.io/badge/Aptitude_%26_Placement-${totalAptitudeQs.toLocaleString()}_Qs-F43F5E?style=for-the-badge&logo=academia&logoColor=white)](#10--aptitude-reasoning-verbal--placement-hub)

</div>

> **What is this guide?**
> A complete, learner-focused catalog of **every problem, interactive Play Card, company question bank, SQL course module, aptitude topic, and study service** inside **DSA Atlas** — organized cleanly by category and topic so you can navigate directly to what you want to master.

<img src="./docs/assets/animated-wave-divider.svg" alt="Animated Divider" width="100%" />

## 📑 Quick Navigation

| Section | What You'll Find Inside |
| :--- | :--- |
| [**1. Website Services Overview**](#-1-website-services-at-a-glance) | All 10 learning hubs, interactive sandbox, progress tracking & search tools |
| [**2. Play Cards Coverage Map**](#-2-what-are-play-cards--where-are-they-available) | Exact breakdown of all **${totalPlayCardViews}** interactive Play Card visualizers across DSA, Companies & Infosys |
| [**3. Category Distribution**](#-3-category-coverage-summary) | All **${UNIFIED_CATEGORIES.length} unified coding topics** & **${totalProblems} curated Play Card problems** at a glance |
| [**4. All ${totalProblems} DSA Problems by Category**](#-4-complete-dsa-problem-library--play-cards-by-category) | Every single problem in category-separated tables with Difficulty, Play Cards, Patterns & Complexities |
| [**5. Live Java Code Sandbox**](#-5-live-java-code-sandbox--bug-debugger) | Trace your own Java code (Java 8–22), **${CUSTOM_CODE_PRESETS.length} ready presets**, memory & recursion tree visualizers |
| [**6. Infosys Prep + 6th Dec Exam**](#-6-infosys-prep-hub--6th-december-3d-exam-pack) | **${INFOSYS_QUESTIONS.length}** Infosys questions, **${totalDec6PlayCards} animated 3D Dec 6th visualizers** & **30-Day Study Plan** |
| [**7. Company Prep Directory**](#-7-company-prep-directory-${COMPANY_INDEX.length}-companies--sheets) | **${COMPANY_UNIQUE_PROBLEMS.toLocaleString()}** unique questions across **${actualCompanies.length} companies** & **${curatedSheets.length} curated sheets** (\`30d\` / \`3m\` / \`6m\` / \`>6m\`) |
| [**8. OA Code Bank**](#-8-oa-code-bank-${OA_CODE_TOTAL}-real-online-assessment-solutions) | **${OA_CODE_TOTAL}** real Online Assessment solutions spanning **${OA_CODE_INDEX.length}** companies |
| [**9. SQL Zero to Hero**](#-9-sql-zero-to-hero--visualizers) | **${SQL_COURSE_INDEX.length}** structured modules, **LeetCode SQL 50**, ER Diagrams & live SQL Query Flow Visualizers |
| [**10. Aptitude & Placement Hub**](#-10-aptitude-reasoning-verbal--placement-hub) | **${totalAptitudeQs.toLocaleString()}** questions across **${APTITUDE_TOPICS_INDEX.length} topics**, **${APTITUDE_COMPANY_GUIDES.length} company exam guides** & **${APTITUDE_COMPANY_INDEX.length} placement banks** |

---

## 🌟 1. Website Services at a Glance

<div align="center">
<img src="./docs/assets/services-pulse.svg" alt="DSA Atlas Services Architecture" width="100%" />
</div>

${backticks}mermaid
flowchart LR
    A["🧭 DSA Atlas Hub"] --> B["🎬 ${totalProblems} DSA Problems<br/>${totalApproachPlayCards} Play Card Views"]
    A --> C["💼 Infosys Prep<br/>${INFOSYS_QUESTIONS.length} Qs + 30-Day Plan + ${totalDec6PlayCards} Dec 6 3D Cards"]
    A --> D["🏢 Company Prep<br/>${COMPANY_INDEX.length} Companies/Sheets • ${COMPANY_UNIQUE_PROBLEMS.toLocaleString()} Unique Qs"]
    A --> E["🧪 OA Code Bank<br/>${OA_CODE_TOTAL} Solutions • ${OA_CODE_INDEX.length} Companies"]
    A --> F["🗄️ SQL Zero to Hero<br/>${SQL_COURSE_INDEX.length} Modules + ER & Clause Visualizers"]
    A --> G["⚡ Live Java Sandbox<br/>Step Debugger + Bars/Trees/Graphs/Heap"]
    A --> H["🎓 Aptitude & Placement<br/>${totalAptitudeQs.toLocaleString()} Qs • ${APTITUDE_TOPICS_INDEX.length} Topics • ${APTITUDE_COMPANY_GUIDES.length} Exam Guides"]
    A --> I["📊 Unified Analytics<br/>${UNIFIED_CATALOG_TOTAL_ITEMS.toLocaleString()} Trackable Items + JSON Backup"]
${backticks}

### Complete Service Directory

| Service / Section | What It Offers Learners | Scale & Highlights |
| :--- | :--- | :--- |
| **🏠 Dashboard & Latest Additions** | Quick-launch hub featuring recently added visualizers, solve streaks, and direct jumps to every study track | Live recent drops feed sorted by date |
| **📚 DSA Problem Library** | Hand-crafted problem cards with input/output specs, official & edge-case examples, step-by-step memory snapshots, key observations, common pitfalls & related problems | **${totalProblems} Problems** • **${totalApproachPlayCards} Approach Visualizers** |
| **🎬 Interactive Play Cards** | Dedicated animated HTML visualizers embedded directly in problems with step-by-step controls, variable states, pointers & multi-approach comparison tabs | **100% Play Card coverage** across all **${totalProblems}** DSA problems + **${totalDec6PlayCards}** Infosys Dec 6 3D cards |
| **⚡ Live Java Code Sandbox** | Paste any Java code or method (Java 8, 11, 17, 21, 22 auto-detected), step forward/backward line-by-line, inspect live Call Stack & Heap objects, Recursion Trees & Runtime Crashes | **${CUSTOM_CODE_PRESETS.length} Ready Presets** + Custom Input Args + Audio/Haptic Step Feedback |
| **💼 Infosys Prep Hub** | Real campus & off-campus question bank filterable by **SP**, **DSE**, **System Engineer**, and **Power Programmer** roles, exam years & frequency citations | **${INFOSYS_QUESTIONS.length} Questions** • **${INFOSYS_TOTAL_CITATIONS.toLocaleString()} Citations** • **30-Day Plan** • **${totalDec6PlayCards} Dec 6 3D Cards** |
| **🏢 Company Prep Explorer** | Filter real interview questions by company, curated sheet, difficulty, topic, or **When Asked** recency (\`30d\`, \`3m\`, \`6m\`, \`>6m\`, \`All\`) | **${COMPANY_INDEX.length} Companies & Sheets** • **${COMPANY_UNIQUE_PROBLEMS.toLocaleString()} Unique Problems** • **${COMPANY_LINKED_PROBLEM_IDS.length} Linked Play Cards** |
| **🧪 OA Code Bank** | Real Online Assessment problem statements with complete working code solutions organized by company | **${OA_CODE_TOTAL} OA Solutions** across **${OA_CODE_INDEX.length} Companies** |
| **🗄️ SQL Zero to Hero** | End-to-end MySQL curriculum from sample database & filtering to Window Functions, Recursive CTEs, Indexes, **LeetCode SQL 50** & company SQL interviews | **${SQL_COURSE_INDEX.length} Study Modules** + Interactive **ER Diagrams** & **SQL Clause Execution Visualizers** |
| **🎓 Aptitude & Placement Hub** | Isolated placement prep track with **Topic Drills** (Formulas + Notes + Common Mistakes), **Company Exam Guides**, **Company Placement Banks**, **Shuffle by Topic** & **All Questions** mode | **${totalAptitudeQs.toLocaleString()} Questions** • **${APTITUDE_TOPICS_INDEX.length} Topics** • **${APTITUDE_COMPANY_GUIDES.length} Guides** • **${APTITUDE_COMPANY_INDEX.length} Company Banks** |
| **🔖 Bookmarks, Search & Progress** | Save revision problems, search instantly across problem IDs/titles/patterns, track unified mastery across **${UNIFIED_CATALOG_TOTAL_ITEMS.toLocaleString()} items**, export/import JSON backups & consult the built-in **Glossary** (\`OA\`, \`OOD\`, \`DSE/SP\`, \`Play Card\`, \`PK/FK\`) | Unified Coding Analytics + Separate Aptitude Analytics Report |

<img src="./docs/assets/animated-wave-divider.svg" alt="Animated Divider" width="100%" />

## 🎬 2. What Are Play Cards & Where Are They Available?

> A **Play Card** is an interactive, step-by-step animated visual walkthrough built directly into a question so you can **watch pointers move, sliding windows expand/shrink, stacks push/pop, hash maps populate, and memory update in real time** instead of only reading static solutions.

<div align="center">
<img src="./docs/assets/playcard-difficulty-bar.svg" alt="Play Card Difficulty Distribution" width="100%" />
</div>

### Play Card Availability Across the Entire Platform

| Platform Section | Questions Covered | Play Card Availability | Play Card Details |
| :--- | :---: | :---: | :--- |
| **DSA Problem Library** | **${totalProblems}** | ✅ **100% Covered (${totalProblems}/${totalProblems})** | **${totalApproachPlayCards} individual approach Play Cards** (**${multiApproachCount} problems** let you switch between multiple animated approaches like Optimal vs. Brute Force!) |
| **Infosys 6th Dec Exam Archive** | **${INFOSYS_DEC6_QUESTIONS.length}** | ✅ **100% Covered (${totalDec6PlayCards}/${INFOSYS_DEC6_QUESTIONS.length})** | **${totalDec6PlayCards} dedicated 3D & interactive animated visualizers** tailored to the 6th December Infosys exam questions |
| **Company Prep Explorer** | **${COMPANY_UNIQUE_PROBLEMS.toLocaleString()}** | 🎯 **${COMPANY_LINKED_PROBLEM_IDS.length} Directly Linked Play Cards** | Shows a live **Play Card** badge directly inside Google, Amazon, Meta, Microsoft, NeetCode 150, Blind 75, Final 450 & other company tables |
| **Infosys Prep Bank** | **${INFOSYS_QUESTIONS.length}** | 🎯 **${infosysLinkedCount} Directly Linked Play Cards** | High-frequency Infosys questions link straight to interactive Play Cards (plus one-click **"Visualize My Code"** into the Live Java Sandbox) |
| **SQL Zero to Hero** | **${SQL_COURSE_INDEX.length} Modules** | 🗄️ **Interactive SQL Visualizers** | Interactive **ER Diagrams**, **Schema Tables**, and **Clause-by-Clause SQL Query Flow Visualizers** (\`FROM\` → \`JOIN\` → \`WHERE\` → \`GROUP BY\` → \`HAVING\` → \`SELECT\` → \`ORDER BY\`) |
| **Live Java Code Sandbox** | **Unlimited Custom Java Code** | ⚡ **Dynamic Auto-Generated Play Cards** | Generates live animations for **any custom Java code** using ${CUSTOM_CODE_PRESETS.length} presets or user-pasted solutions |

<img src="./docs/assets/animated-wave-divider.svg" alt="Animated Divider" width="100%" />

## 📊 3. Category Coverage Summary

Every problem in DSA Atlas is tagged across **20 Core DSA Categories** plus **Unified Coding Tracks (\`${UNIFIED_CATALOG_TOTAL_ITEMS.toLocaleString()}\` total trackable items)**:

${backticks}mermaid
pie showData
    title Curated Play Card Problems by Difficulty (${totalProblems} Total)
    "Easy (${diffCounts.Easy})" : ${diffCounts.Easy}
    "Medium (${diffCounts.Medium})" : ${diffCounts.Medium}
    "Hard (${diffCounts.Hard})" : ${diffCounts.Hard}
${backticks}

### Unified Coding Catalog vs. Interactive Play Card Coverage

| # | Topic / Category | Curated Play Card Problems (Tagged) | Unified Coding Catalog Items |
| :---: | :--- | :---: | :---: |
${UNIFIED_CATEGORIES.map((uc, idx) => {
  const taggedCount = PROBLEMS.filter((p) => (p.categories || []).includes(uc.name)).length;
  const playLabel = taggedCount > 0 ? '🎬 **' + taggedCount + '** Play Card problems' : '🏢 Covered via Company / OA Banks';
  return '| ' + (idx + 1) + ' | **' + uc.name + '** | ' + playLabel + ' | **' + uc.total.toLocaleString() + '** items |';
}).join('\n')}

<img src="./docs/assets/animated-wave-divider.svg" alt="Animated Divider" width="100%" />

## 📚 4. Complete DSA Problem Library & Play Cards by Category

All **${totalProblems} curated DSA problems** are listed below in **category-separated tables** (grouped by primary category; all secondary topic tags are shown in the **Tags** column). Every single entry includes a **🎬 Play Card**!
`);

let totalListed = 0;

for (const cat of catOrder) {
  const list = grouped.get(cat) || [];
  if (list.length === 0) continue;
  totalListed += list.length;
  const meta = catMeta[cat] || { emoji: '📘', color: '6366F1', desc: 'Curated algorithmic problems and interactive visualizations' };
  const totalCatVisualizers = list.reduce(
    (sum, p) => sum + (p.solutions && p.solutions.length > 0 ? p.solutions.filter((s) => s.visualizerUrl).length : 1),
    0,
  );

  md.push(`### ${meta.emoji} ${cat}

[![Problems](https://img.shields.io/badge/Problems-${list.length}-${meta.color}?style=flat-square)](#) [![Play Cards](https://img.shields.io/badge/Play_Cards-${totalCatVisualizers}_Views-10B981?style=flat-square)](#)

> *${meta.desc}*

| # | Problem Title | Difficulty | Tags | Play Cards & Approaches | Core Pattern | Time / Space |
| :---: | :--- | :---: | :--- | :--- | :--- | :---: |`);

  for (const p of list) {
    const sols =
      p.solutions && p.solutions.length > 0
        ? p.solutions.map((s) => (s.visualizerUrl ? '🎬 ' : '📄 ') + esc(s.label)).join('<br/>')
        : '🎬 Interactive Play Card';
    const visCount = p.solutions && p.solutions.length > 0 ? p.solutions.filter((s) => s.visualizerUrl).length : 1;
    const badgeTag = visCount > 1 ? '**' + visCount + ' Play Cards:**<br/>' + sols : sols;
    const tags = (p.categories || []).map((c) => '`' + c + '`').join(' ');
    const numDisplay = p.number >= 9000 ? '`#' + p.number + '` *(Bank)*' : '`#' + p.number + '`';
    md.push(
      '| ' +
        numDisplay +
        ' | **' +
        esc(p.title) +
        '** | ' +
        diffBadge(p.difficulty) +
        ' | ' +
        tags +
        ' | ' +
        badgeTag +
        ' | ' +
        esc(p.importantPattern || '-') +
        ' | `' +
        esc(p.timeComplexity) +
        '` / `' +
        esc(p.spaceComplexity) +
        '` |',
    );
  }
  md.push('');
}

if (totalListed !== totalProblems) {
  throw new Error(`Mismatch! Listed ${totalListed} vs ${totalProblems}`);
}

md.push(`<img src="./docs/assets/animated-wave-divider.svg" alt="Animated Divider" width="100%" />

## ⚡ 5. Live Java Code Sandbox & Bug Debugger

The **Code Sandbox** lets learners paste **any custom Java snippet** (full \`Main\` class or standalone LeetCode \`Solution\` method) and watch it turn into an animated Play Card step-by-step.

### Supported Visual Structures & Learning Capabilities

| Capability | Details |
| :--- | :--- |
| **Java Version Auto-Detection** | Supports **Java 8, 11, 17, 21, and 22** (or explicit selection) with automatic entry-point wrapping for LeetCode-style \`Solution\` methods |
| **Array Display Modes** | Switch anytime between **Boxes**, **Proportional Glowing Bars**, and **Bars + Boxes** with unique per-element colors & smooth swap lift animations |
| **Data Structures Rendered** | **1D/2D Arrays**, **2D DP Grids**, **Stacks**, **Queues / Deques**, **HashMaps / HashSets**, **Linked Lists** (with pointer arrows), **Binary Trees**, **Graphs**, **Min/Max Heaps**, and **Union-Find (DSU) Forests** |
| **Recursion & Call Hierarchy Tree** | Live hierarchical recursion tree showing active frames, return values, **Memo Hit** badges, and exceptions |
| **Call Stack & Heap Memory Inspector** | Live byte-level Heap & Stack Frame inspector showing object handles (\`#54\`, \`#56\`), dotted reference connectors, Aux objects, and GC-eligible highlights |
| **Runtime Bug & Crash Debugger** | Replays every valid execution step right up to a runtime exception (e.g. \`ArrayIndexOutOfBoundsException\`, \`NullPointerException\`) and highlights the exact crash line |
| **Playback & Sensory Controls** | **Prev / Next / Play / Pause / Reset / End**, \`0.5x–4x\` speed, **Full-Screen Mode**, **Console Output** per step, and toggleable **Audio Beep + Haptic Vibration** |

### Built-In Sandbox Starter Presets (${CUSTOM_CODE_PRESETS.length} Ready-to-Run Visualizers)

| # | Preset Title | Visual Mode Badge | What It Demonstrates |
| :---: | :--- | :---: | :--- |
${CUSTOM_CODE_PRESETS.map((p, i) => '| ' + (i + 1) + ' | **' + esc(p.title) + '** | `' + esc(p.badge) + '` | ' + esc(p.description) + ' |').join('\n')}

<img src="./docs/assets/animated-wave-divider.svg" alt="Animated Divider" width="100%" />

## 💼 6. Infosys Prep Hub & 6th December 3D Exam Pack

[![Infosys Bank](https://img.shields.io/badge/Infosys_Question_Bank-${INFOSYS_QUESTIONS.length}_Questions-06B6D4?style=flat-square)](#) [![Citations](https://img.shields.io/badge/Campus_Citations-${INFOSYS_TOTAL_CITATIONS.toLocaleString()}-8B5CF6?style=flat-square)](#) [![Study Plan](https://img.shields.io/badge/Structured_Roadmap-30_Days-10B981?style=flat-square)](#) [![Dec 6 Pack](https://img.shields.io/badge/6th_Dec_Exam-${totalDec6PlayCards}_3D_Visualizers-F59E0B?style=flat-square)](#)

### 🌟 Special Track: 6th December Infosys Exam (${INFOSYS_DEC6_QUESTIONS.length} Interactive 3D Play Cards)

| # | Problem Title | Difficulty | Technique & Topics | Complexity (Time / Space) | Interactive Play Card |
| :---: | :--- | :---: | :--- | :---: | :---: |
${INFOSYS_DEC6_QUESTIONS.map((q) => '| ' + q.number + ' | **' + esc(q.title) + '** | ' + diffBadge(q.difficulty) + ' | **' + esc(q.technique) + '** (' + q.topics.map((t) => '`' + t + '`').join(' ') + ') | `' + esc(q.timeComplexity) + '` / `' + esc(q.spaceComplexity) + '` | 🎬 **' + esc(q.visualizerLabel) + '** |').join('\n')}

### 📊 Infosys Main Bank Breakdown (${INFOSYS_QUESTIONS.length} Questions)

- **Difficulty Split:** 🟢 **Easy:** \`${infDiff.Easy}\` • 🟡 **Medium:** \`${infDiff.Medium}\` • 🔴 **Hard:** \`${infDiff.Hard}\`
- **Hiring Roles Covered:** **SP** (\`${infRoles['SP'] || 0}\`), **Power Programmer** (\`${infRoles['Power Programmer'] || 0}\`), **System Engineer** (\`${infRoles['System Engineer'] || 0}\`), **DSE** (\`${infRoles['DSE'] || 0}\`)
- **Play Card & Sandbox Integration:** **${infosysLinkedCount} questions** link directly to interactive Play Cards, plus every question features full statements, role/year tags, citation counts, LeetCode/GFG/HackerRank/Codeforces links, and **"Visualize My Code"** launch into the Java Sandbox.

<details open>
<summary><b>📂 All ${Object.keys(infTopics).length} Topics Covered in Infosys Prep Bank (Click to Collapse)</b></summary>

| Topic | Questions | Topic | Questions | Topic | Questions | Topic | Questions |
| :--- | :---: | :--- | :---: | :--- | :---: | :--- | :---: |
${(() => {
  const entries = Object.entries(infTopics).sort((a, b) => b[1] - a[1]);
  const rows = [];
  for (let i = 0; i < entries.length; i += 4) {
    const chunk = entries.slice(i, i + 4);
    while (chunk.length < 4) chunk.push(['—', '']);
    rows.push('| ' + chunk.map(([k, v]) => '**' + k + '** | ' + (v === '' ? '—' : '`' + v + '`')).join(' | ') + ' |');
  }
  return rows.join('\n');
})()}

</details>

<details>
<summary><b>🗓️ 30-Day Infosys Mastery Roadmap (Click to Expand All ${INFOSYS_PLAN.length} Days)</b></summary>

| Day | Phase & Tier | Focus Topic | Planned Practice Focus |
| :---: | :--- | :--- | :--- |
${INFOSYS_PLAN.map((d) => '| **Day ' + d.day + '** | `' + esc(d.phase) + '` • ' + esc(d.tier) + ' | **' + esc(d.title) + '** | ' + esc(d.focus) + ' *(~' + d.slugs.length + ' Qs)* |').join('\n')}

</details>

<img src="./docs/assets/animated-wave-divider.svg" alt="Animated Divider" width="100%" />

## 🏢 7. Company Prep Directory (${COMPANY_INDEX.length} Companies & Sheets)

[![Total Companies](https://img.shields.io/badge/Companies_%26_Sheets-${COMPANY_INDEX.length}-A855F7?style=flat-square)](#) [![Unique Problems](https://img.shields.io/badge/Unique_Problems-${COMPANY_UNIQUE_PROBLEMS.toLocaleString()}-38BDF8?style=flat-square)](#) [![Linked Play Cards](https://img.shields.io/badge/Linked_Play_Cards-${COMPANY_LINKED_PROBLEM_IDS.length}-10B981?style=flat-square)](#)

Every company lets learners filter questions by **Timeframe Asked** (**30 Days**, **3 Months**, **6 Months**, **>6 Months**, **All Time**), **Difficulty**, **Topic**, **Acceptance Rate**, and **Play Card Availability** (**${COMPANY_LINKED_PROBLEM_IDS.length} company problems** jump straight into interactive Play Cards).

### 📋 Curated Coding Sheets & Track Packs Included

| Sheet / Pack Name | Total Questions | 🟢 Easy | 🟡 Medium | 🔴 Hard |
| :--- | :---: | :---: | :---: | :---: |
${curatedSheets.map((c) => '| **' + esc(c.name) + '** | **' + c.totalAll + '** | ' + c.easy + ' | ' + c.medium + ' | ' + c.hard + ' |').join('\n')}

### 🏆 Top 50 Companies by Interview Question Volume

| Rank | Company | Total Qs | 🟢 Easy | 🟡 Medium | 🔴 Hard | Last 30d | Last 3m | Last 6m |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
${top50Companies.map((c, i) => '| ' + (i + 1) + ' | **' + esc(c.name) + '** | **' + c.totalAll + '** | ' + c.easy + ' | ' + c.medium + ' | ' + c.hard + ' | ' + c.counts['30d'] + ' | ' + c.counts['3m'] + ' | ' + c.counts['6m'] + ' |').join('\n')}

<details>
<summary><b>🌐 Remaining ${remainingCompanies.length} Companies Covered in Full Directory (Click to Expand)</b></summary>

${remainingCompanies.map((c) => '`' + c.name + ' (' + c.totalAll + ')`').join(' • ')}

</details>

<img src="./docs/assets/animated-wave-divider.svg" alt="Animated Divider" width="100%" />

## 🧪 8. OA Code Bank (${OA_CODE_TOTAL} Real Online Assessment Solutions)

Inside **Company Prep → OA Code Bank**, learners get **${OA_CODE_TOTAL} real Online Assessment coding questions and working solutions** collected from **${OA_CODE_INDEX.length} companies**:

| Company | OA Solutions | Company | OA Solutions | Company | OA Solutions |
| :--- | :---: | :--- | :---: | :--- | :---: |
${(() => {
  const rows = [];
  for (let i = 0; i < OA_CODE_INDEX.length; i += 3) {
    const chunk = OA_CODE_INDEX.slice(i, i + 3);
    while (chunk.length < 3) chunk.push({ name: '—', count: '' });
    rows.push('| ' + chunk.map((c) => '**' + esc(c.name) + '** | ' + (c.count === '' ? '—' : '`' + c.count + '`')).join(' | ') + ' |');
  }
  return rows.join('\n');
})()}

<img src="./docs/assets/animated-wave-divider.svg" alt="Animated Divider" width="100%" />

## 🗄️ 9. SQL Zero to Hero & Visualizers

[![SQL Modules](https://img.shields.io/badge/Curriculum_Modules-${SQL_COURSE_INDEX.length}-06B6D4?style=flat-square)](#) [![LeetCode SQL 50](https://img.shields.io/badge/LeetCode_SQL_50-5_Complete_Sets-10B981?style=flat-square)](#) [![Company SQL](https://img.shields.io/badge/Company_SQL-Accenture_%26_TCS-F59E0B?style=flat-square)](#)

### Interactive Visual Learning Tools Inside SQL Zero to Hero
- **Interactive Entity-Relationship (ER) Diagrams & Schema Cards:** Visualizes \`PK\` (Primary Keys), \`FK\` (Foreign Keys), column types, and table relationships on the \`employer_database\` dataset.
- **SQL Query Execution Clause Flow Visualizers:** Step-by-step visual pipeline showing how MySQL processes **\`FROM\`** → **\`JOIN\`** → **\`WHERE\`** (including subqueries & outer queries) → **\`GROUP BY\`** → **\`HAVING\`** → **\`SELECT\`** → **\`ORDER BY\`**.

### Complete SQL Curriculum (${SQL_COURSE_INDEX.length} Modules)

| Section | # of Modules | Included Modules & Topics |
| :--- | :---: | :--- |
| **Course Overview** | 1 | Complete Curriculum Roadmap |
| **Core MySQL Chapters (00–13)** | 14 | Sample DB (\`employer_database\`), Filtering Data, Aggregate Functions & \`GROUP BY\`/\`HAVING\`, JOINs (with Visual Diagram), Subqueries, Window Functions, CTEs, String/Date/CASE Functions, Views, Stored Procedures, Triggers, \`UNION\`/\`UNION ALL\`, Recursive CTEs, Indexes (with Visual Diagram) |
| **LeetCode SQL 50** | 5 | Set 1: Select & Basic Joins • Set 2: Joins & Aggregation • Set 3: Window Functions & First-Row Logic • Set 4: Advanced Windows & Conditional Logic • Set 5: Strings, Regex & Set Operations |
| **SQL Interview Practice Sets** | 6 | Problem Sets 1 through 6 covering progressive SQL interview scenarios |
| **Company SQL Interviews** | 2 | **Accenture SQL Interview Questions** • **TCS SQL Interview Questions** |
| **Bonus Patterns** | 1 | **The Rolling Sum Pattern** |

<img src="./docs/assets/animated-wave-divider.svg" alt="Animated Divider" width="100%" />

## 🎓 10. Aptitude, Reasoning, Verbal & Placement Hub

[![Total Aptitude Qs](https://img.shields.io/badge/Total_Questions-${totalAptitudeQs.toLocaleString()}-EC4899?style=flat-square)](#) [![Topics](https://img.shields.io/badge/Structured_Topics-${APTITUDE_TOPICS_INDEX.length}-8B5CF6?style=flat-square)](#) [![Company Guides](https://img.shields.io/badge/Exam_Guides-${APTITUDE_COMPANY_GUIDES.length}_Companies-F59E0B?style=flat-square)](#)

Designed as an **isolated placement readiness workspace** (tracked separately from coding progress) featuring **Formula Sheets**, **Study Notes**, **Common Mistakes**, **Shuffle by Topic**, **View All Questions at Once**, **Show/Hide Answers**, **Bookmarks**, and a dedicated **Aptitude Analytics Report**.

### A. Topic-Wise Practice Library (${APTITUDE_TOPICS_INDEX.length} Topics • ${APTITUDE_TOPICS_TOTAL_QUESTIONS.toLocaleString()} Questions across Topics & Guides)

| Section | Topics Count | Covered Topics (with Question Counts, Formulas, Notes & Mistakes) |
| :--- | :---: | :--- |
| **📐 Quantitative Aptitude** | **${APTITUDE_TOPICS_INDEX.filter((t) => t.section === 'quantitative').length}** (${APTITUDE_TOPICS_INDEX.filter((t) => t.section === 'quantitative').reduce((s, t) => s + t.questionCount, 0)} Qs) | ${APTITUDE_TOPICS_INDEX.filter((t) => t.section === 'quantitative').map((t) => t.name + ' (`' + t.questionCount + '`)').join(', ')} |
| **🧠 Logical Reasoning** | **${APTITUDE_TOPICS_INDEX.filter((t) => t.section === 'reasoning').length}** (${APTITUDE_TOPICS_INDEX.filter((t) => t.section === 'reasoning').reduce((s, t) => s + t.questionCount, 0)} Qs) | ${APTITUDE_TOPICS_INDEX.filter((t) => t.section === 'reasoning').map((t) => t.name + ' (`' + t.questionCount + '`)').join(', ')} |
| **🗣️ Verbal Ability** | **${APTITUDE_TOPICS_INDEX.filter((t) => t.section === 'verbal').length}** (${APTITUDE_TOPICS_INDEX.filter((t) => t.section === 'verbal').reduce((s, t) => s + t.questionCount, 0)} Qs) | ${APTITUDE_TOPICS_INDEX.filter((t) => t.section === 'verbal').map((t) => t.name + ' (`' + t.questionCount + '`)').join(', ')} |
| **📈 Data Interpretation** | **${APTITUDE_TOPICS_INDEX.filter((t) => t.section === 'data-interpretation').length}** (${APTITUDE_TOPICS_INDEX.filter((t) => t.section === 'data-interpretation').reduce((s, t) => s + t.questionCount, 0)} Qs) | ${APTITUDE_TOPICS_INDEX.filter((t) => t.section === 'data-interpretation').map((t) => t.name + ' (`' + t.questionCount + '`)').join(', ')} |

### B. Company Exam Pattern Guides (${APTITUDE_COMPANY_GUIDES.length} Companies • ${APTITUDE_COMPANY_GUIDES.reduce((s, g) => s + g.questionCount, 0)} Questions)

${APTITUDE_COMPANY_GUIDES.map((g) => '`' + g.name + ' (' + g.questionCount + ' Qs + Exam Pattern)`').join(' • ')}

### C. Company Placement Q&A Banks (${APTITUDE_COMPANY_INDEX.length} Banks • ${APTITUDE_TOTAL_QUESTIONS} Questions)

| Placement / Company Bank | Questions | Placement / Company Bank | Questions | Placement / Company Bank | Questions |
| :--- | :---: | :--- | :---: | :--- | :---: |
${(() => {
  const rows = [];
  for (let i = 0; i < APTITUDE_COMPANY_INDEX.length; i += 3) {
    const chunk = APTITUDE_COMPANY_INDEX.slice(i, i + 3);
    while (chunk.length < 3) chunk.push({ name: '—', totalCount: '' });
    rows.push('| ' + chunk.map((c) => '**' + esc(c.name) + '** | ' + (c.totalCount === '' ? '—' : '`' + c.totalCount + '`')).join(' | ') + ' |');
  }
  return rows.join('\n');
})()}

<img src="./docs/assets/animated-wave-divider.svg" alt="Animated Divider" width="100%" />

<div align="center">

### 🧭 Built for Complete Coding, SQL, Company & Placement Mastery
**${totalProblems} DSA Play Card Problems** • **${totalPlayCardViews} Animated Visualizers** • **${COMPANY_INDEX.length} Companies & Sheets** • **${INFOSYS_QUESTIONS.length} Infosys Questions** • **${SQL_COURSE_INDEX.length} SQL Modules** • **${totalAptitudeQs.toLocaleString()} Aptitude Questions**

</div>`);

const outPath = 'DSA_ATLAS_CONTENT_README.md';
fs.writeFileSync(outPath, md.join('\n') + '\n', 'utf8');
console.log(JSON.stringify({
  readme: outPath,
  problemsListed: totalListed,
  totalProblems,
  totalPlayCardViews,
  infosysLinkedCount,
  companyLinkedCount: COMPANY_LINKED_PROBLEM_IDS.length,
  lines: md.join('\n').split('\n').length,
}));
