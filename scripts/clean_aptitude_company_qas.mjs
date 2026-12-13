import fs from 'fs';
import path from 'path';

const DRY_RUN = process.argv.includes('--dry-run');
const DIR = path.join(process.cwd(), 'public', 'data', 'aptitude');
const INDEX_PATH = path.join(process.cwd(), 'src', 'data', 'aptitudeIndex.ts');

function fixEncodingAndBoilerplate(raw) {
  if (!raw) return '';
  let s = raw
    .replace(/\u200b/g, '')
    .replace(/â€‹/g, '')
    .replace(/â€™|â€˜/g, "'")
    .replace(/â€œ|â€\u009d|â€/g, '"')
    .replace(/â€“/g, '–')
    .replace(/â€”/g, '—')
    .replace(/Ã—|Ã--/g, '×')
    .replace(/■|\x7f/g, ' ');

  s = s
    .replace(/Latest\s+[A-Za-z0-9\s\-&]+?(?:Solutions\s+)?Placement\s+Test\s+(?:Question\s+)?Paper\b/gi, '')
    .replace(/Wipro\s+Elite\s+NLTH\s+Samp[^\n]*/gi, '')
    .replace(/Free\s+Placement\s+Preparation[^\n]*/gi, '')
    .replace(/Visit\s+PrepInsta\.com[^\n*]*/gi, '')
    .replace(/Questions?\s+and\s+Answers?\s+with\s+Explanation\b/gi, '')
    .replace(/BUY\s+ENGLISH\s+PAPER\s+HERE[^\n]*/gi, '')
    .replace(/https?:\/\/(?:www\.)?(?:freshersnow|myplacementprep|t\.me)\S*/gi, '')
    .replace(/(?:www\.)?(?:MyPlacementPrep\.com|freshersnow\.com)\S*/gi, '')
    .replace(/\/\/www\.freshersnow\.com\S*/gi, '')
    .replace(/\b(?:Extracted\s+)?[Ff]rom\s+source\b\.?/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return s;
}

const STOP_WORDS = new Set([
  'that', 'this', 'with', 'from', 'have', 'will', 'been', 'they', 'what', 'which',
  'where', 'when', 'then', 'than', 'explanation', 'solution', 'answer', 'total',
  'number', 'given', 'find', 'here', 'into', 'each', 'there', 'their', 'about',
  'would', 'could', 'should', 'question', 'option', 'options', 'hence', 'therefore',
  'respectively', 'between', 'among', 'equal', 'following', 'correct', 'true', 'false',
  'above', 'below', 'both', 'only', 'same', 'such', 'other', 'some', 'more', 'most',
  'very', 'much', 'many', 'also', 'after', 'before', 'first', 'second', 'third',
]);

function extractOptionsMap(qText) {
  const opts = new Map();
  const re = /(?:^|\n|\s)\(?([a-eA-E])[.)]\s+([^\n]+)/g;
  let m;
  while ((m = re.exec(qText)) !== null) {
    const letter = m[1].toLowerCase();
    const val = m[2].split(/\s+\(?[a-eA-E][.)]\s+/)[0].trim();
    if (val) opts.set(letter, val.toLowerCase());
  }
  return opts;
}

function measureCheckableAlignment(q, a, optsMap) {
  const hasExp = /\b(?:Explanation|Solution)\s*:/i.test(a) || a.length > 26;
  const leadingVal = a
    .split(/\n|Explanation:|Solution:/i)[0]
    .replace(/^(?:Option\s+)?[a-eA-E][.):\s]+/i, '')
    .replace(/^[a-eA-E]\s+/, '')
    .trim()
    .toLowerCase();
  const isBareLetter = /^(?:Option\s+)?[a-eA-E]\.?$/i.test(a.split(/\n|Explanation:|Solution:/i)[0].trim());

  // 1. Check MCQ option text match if Q has options and A gives an explicit non-letter value
  let mcqCheckable = false;
  let mcqMatched = false;
  if (optsMap.size >= 2 && !isBareLetter && leadingVal.length >= 2 && leadingVal.length <= 50) {
    const optVals = [...optsMap.values()];
    const normLead = leadingVal.replace(/[^a-z0-9]/g, '');
    if (normLead.length >= 2 && !/^0+$/.test(normLead)) {
      mcqCheckable = true;
      mcqMatched = optVals.some((ov) => {
        const normOv = ov.replace(/[^a-z0-9]/g, '');
        return ov === leadingVal || normOv === normLead || (normLead.length >= 3 && (ov.includes(leadingVal) || normOv.includes(normLead)));
      });
    }
  }

  // 2. Check content-word / multi-digit-number overlap for multi-word answers / explanations
  let expCheckable = false;
  let expOverlapCount = 0;
  if (hasExp && !/^option\s+[a-e]\b/i.test(a.trim())) {
    const qWords = (q.toLowerCase().match(/[a-z]{4,}/g) || []);
    const qStems = new Set(qWords.map((w) => w.slice(0, 5)));
    const qFull = new Set(qWords);
    const qNums = new Set((q.match(/\b\d+(?:\.\d+)?\b/g) || []).filter((n) => Number(n) >= 10));

    const aWords = [...new Set(
      (a.toLowerCase().match(/[a-z]{4,}/g) || []).filter((w) => !STOP_WORDS.has(w))
    )];
    const aNums = [...new Set((a.match(/\b\d+(?:\.\d+)?\b/g) || []).filter((n) => Number(n) >= 10))];

    const wHit = aWords.filter((w) => qFull.has(w) || qStems.has(w.slice(0, 5))).length;
    const nHit = aNums.filter((n) => qNums.has(n)).length;
    expOverlapCount = wHit + nHit;
    if (aWords.length >= 2) {
      expCheckable = true;
    }
  }

  return { mcqCheckable, mcqMatched, expCheckable, expOverlapCount };
}

function validateStructure(item) {
  let q = fixEncodingAndBoilerplate(item.question || '');
  let a = fixEncodingAndBoilerplate(item.answer || '');

  q = q.replace(/(\([a-eA-E]\)|(?:^|\n)[a-eA-E][.)]\s+[^\n]+?)\s*(?::\s*(?:[a-eA-E]\b|[a-zA-Z]\s*=\s*\S+|\d+(?:\.\d+)?)|\s+\d*\s*\([A-E]\))\s*$/m, '$1').trim();
  q = q.replace(/^\.\s+(?=[A-Z])/, '').trim();
  a = a.replace(/\n*Explanation:\s*$/i, '').trim();

  if (!q || !a) return { ok: false, reason: 'empty' };
  if (q.length < 30 || q.length > 1600) return { ok: false, reason: 'length' };
  if (/[Å¶ÆŒÇ]|âˆ'|Ãƒ/.test(q + ' ' + a)) return { ok: false, reason: 'garbled_encoding' };
  if (/^Do you have any active backlog\b/i.test(q)) return { ok: false, reason: 'hr_form_noise' };

  if (
    /^program to\b|^(?:write a|print\s+\d|can namespaces|explain why|what are the features|fibonacci series example|predict the output of following|all the very best for your interview)/i.test(q) ||
    /\b(?:example\s+program\s+in\s+c|programs?\)\s*\d+$|\d+\s+output\s*:|programming questions to be prepared)/i.test(q)
  ) {
    return { ok: false, reason: 'program_or_assignment' };
  }
  if (/^[a-z]{1,3}\s+[a-z]/.test(a) && !/^(?:a|an|if|in|on|at|or|no|to|of|by|is|as|it|up|we|he|so)\s+/i.test(a) && !/^[a-e][.)]\s+/i.test(a)) {
    return { ok: false, reason: 'broken_answer_start' };
  }
  if (/(?:\bwer\s*[–:\-]|\bops\s*:|\b(?:verify from options|image taken|fresherworld|iascgl|without warranty|buy english paper|long discussion|4\s+questions)\b|\bquestions?\s*\n)/i.test(q + ' ' + a)) {
    return { ok: false, reason: 'pdf_artifact' };
  }
  if (/^\s*(?:Remainder\s+\d|Next number to|Formula\s*:|Shortcut\s*:|Trick\s*:|Note\s*:|Every group should|Consider the given statements)\b/i.test(q)) {
    return { ok: false, reason: 'note_or_fragment' };
  }
  if (/\b(?:as shown|following figure|given figure|in the figure|above figure|below diagram|in the diagram|diagram below|given graph|graph above|see figure|figure below|chart below)\b/i.test(q)) {
    return { ok: false, reason: 'missing_diagram' };
  }
  if (/^\d+(?:[.,]\d+)?\s*&/.test(q) || /^[\d.,\s&]+Then\b/i.test(q) || /^\d+\s+OUTPUT\b/i.test(q)) {
    return { ok: false, reason: 'clipped_start' };
  }
  if (/^[a-z]/.test(q) && !/^(?:main\b|int\b|char\b|float\b|double\b|void\b|struct\b|#include|#define|a\s+|an\s+|the\s+|if\s+|in\s+|for\s+|while\s+|find\s+|what\s+|which\s+|how\s+|when\s+|where\s+)/i.test(q)) {
    return { ok: false, reason: 'lowercase_clip' };
  }
  if (/^to\s+[a-z]+\s+the\b/i.test(q)) return { ok: false, reason: 'lowercase_clip' };
  if (/^[?.!,:;)\]]/.test(a)) return { ok: false, reason: 'broken_answer_start' };
  if (/\s+\d+\)\s*\.\s*[A-Z]/.test(q)) return { ok: false, reason: 'merged_questions_in_q' };

  if (q.length < 75 && /\b(?:he|she|his|her|they|them|their|above|earned after)\b/i.test(q) && !/\b(?:a man|a woman|a boy|a girl|a person|ram|shyam|ravi|raju|john|arun|rohit|ajay|vijay|sona|tina)\b/i.test(q)) {
    return { ok: false, reason: 'orphan_subquestion' };
  }
  if (!q.includes('?') && /\s=\s/.test(q) && !/\b(find|what|which|calculate|determine|solve|evaluate|output|print|predict|how|if|main|printf|int)\b/i.test(q)) {
    return { ok: false, reason: 'formula_as_q' };
  }
  if (/[,:\-]$/.test(q) || /\n\(?[a-eA-E][.)]\s*$/i.test(q)) return { ok: false, reason: 'truncated_end' };
  if (/[?.!)]\s+\d{1,4}$/.test(q) || /\b[cC]\+\+\s+\d{1,4}$/.test(q)) return { ok: false, reason: 'trailing_page_num' };
  if (/\s\b(?:the|of|in|at|on|with|and|or|to|for|is|was|are|were|from|by|an|whose|which|that)\s*$/i.test(q)) return { ok: false, reason: 'dangling_word' };
  if (/\s\d{2,4}$/.test(q) && !q.includes('?') && !/\b[a-dA-D][.)]\s+/.test(q) && !/\b(?:output|print|value|series)\b/i.test(q)) {
    return { ok: false, reason: 'trailing_page_num' };
  }

  if (/\b[B-D]\.\s+[^\n]+\s+[C-E]\.\s+[^\n]+:\s*/i.test(a)) return { ok: false, reason: 'leaked_options_in_answer' };
  if (/\bQuestion\s*:|\b\d+\.\s+(?:Advanced|Find|If|In|What|Which|A\s)\b/i.test(a) || /^\d+\.\s+[A-Z]/.test(a)) {
    return { ok: false, reason: 'merged_next_question' };
  }

  const optsMap = extractOptionsMap(q);
  if (/^[A-E]\.?$/i.test(a) && optsMap.size < 2) return { ok: false, reason: 'letter_without_options' };
  if (/^[A-E]\s+Explanation:/i.test(a) && optsMap.size < 2 && !/\([A-E]\)/.test(q)) {
    return { ok: false, reason: 'letter_without_options' };
  }
  if (/^TRUE$|^FALSE$/i.test(a) && !/\b(?:true|false)\b/i.test(q) && optsMap.size === 0) {
    return { ok: false, reason: 'true_false_mismatch' };
  }

  return { ok: true, q, a, optsMap };
}

const existingIndexSrc = fs.readFileSync(INDEX_PATH, 'utf8');
const nameMap = new Map();
for (const m of existingIndexSrc.matchAll(/"slug":\s*"([^"]+)",\s*"name":\s*"([^"]+)"/g)) {
  nameMap.set(m[1], m[2]);
}

const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.json')).sort();
const reasons = {};
let totalBefore = 0;
let totalAfter = 0;
const nextIndex = [];

for (const file of files) {
  const slug = file.replace(/\.json$/, '');
  const fullPath = path.join(DIR, file);
  const rawList = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  totalBefore += rawList.length;

  // Pass 1: measure alignment health per (company, section)
  const sectionHealth = { placement: { checkable: 0, matched: 0 }, technical: { checkable: 0, matched: 0 } };
  const staged = rawList.map((item) => {
    const sec = item.section === 'technical' ? 'technical' : 'placement';
    const st = validateStructure(item);
    if (!st.ok) return { item, sec, st, align: null };
    const align = measureCheckableAlignment(st.q, st.a, st.optsMap);
    if (align.mcqCheckable || align.expCheckable) {
      sectionHealth[sec].checkable++;
      const passed = (!align.mcqCheckable || align.mcqMatched) && (!align.expCheckable || align.expOverlapCount >= 1);
      if (passed) sectionHealth[sec].matched++;
    }
    return { item, sec, st, align };
  });

  const isSectionShifted = {
    placement: sectionHealth.placement.checkable >= 5 && (sectionHealth.placement.matched / sectionHealth.placement.checkable) < 0.45,
    technical: sectionHealth.technical.checkable >= 5 && (sectionHealth.technical.matched / sectionHealth.technical.checkable) < 0.45,
  };

  // Pass 2: filter strictly
  const seenNorm = new Set();
  const cleaned = [];
  let placementCount = 0;
  let technicalCount = 0;

  for (const { sec, st, align } of staged) {
    if (!st.ok) {
      reasons[st.reason] = (reasons[st.reason] || 0) + 1;
      continue;
    }
    if (align.mcqCheckable && !align.mcqMatched) {
      reasons.mcq_option_mismatch = (reasons.mcq_option_mismatch || 0) + 1;
      continue;
    }
    if (align.expCheckable && align.expOverlapCount === 0) {
      reasons.semantic_mismatch = (reasons.semantic_mismatch || 0) + 1;
      continue;
    }
    if (isSectionShifted[sec]) {
      // Only keep items in shifted PDFs that independently self-verify
      const selfVerified = (align.mcqCheckable && align.mcqMatched) || (align.expCheckable && align.expOverlapCount >= 2);
      if (!selfVerified) {
        reasons.unverified_in_shifted_pdf = (reasons.unverified_in_shifted_pdf || 0) + 1;
        continue;
      }
    }

    const norm = st.q.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (seenNorm.has(norm)) {
      reasons.duplicate = (reasons.duplicate || 0) + 1;
      continue;
    }
    seenNorm.add(norm);

    if (sec === 'technical') technicalCount++;
    else placementCount++;

    const seqNum = sec === 'technical' ? technicalCount : placementCount;
    cleaned.push({
      id: `${slug}-${sec}-${seqNum}`,
      number: cleaned.length + 1,
      section: sec,
      question: st.q,
      answer: st.a,
    });
  }

  totalAfter += cleaned.length;
  if (!DRY_RUN) {
    fs.writeFileSync(fullPath, JSON.stringify(cleaned, null, 2), 'utf8');
  }
  if (cleaned.length > 0) {
    nextIndex.push({
      slug,
      name: nameMap.get(slug) || slug.toUpperCase(),
      placementCount,
      technicalCount,
      totalCount: cleaned.length,
    });
  }
}

nextIndex.sort((a, b) => b.totalCount - a.totalCount || a.name.localeCompare(b.name));

if (!DRY_RUN) {
  const tsOut = `// Auto-generated & verified by scripts/clean_aptitude_company_qas.mjs — do not edit manually.
export type AptitudeSection = 'placement' | 'technical';

export interface AptitudeQuestion {
  id: string;
  number: number;
  section: AptitudeSection;
  question: string;
  answer: string;
}

export interface AptitudeCompanyMeta {
  slug: string;
  name: string;
  placementCount: number;
  technicalCount: number;
  totalCount: number;
}

export const APTITUDE_TOTAL_QUESTIONS = ${totalAfter};

export const APTITUDE_COMPANY_INDEX: AptitudeCompanyMeta[] = ${JSON.stringify(nextIndex, null, 2)};
`;
  fs.writeFileSync(INDEX_PATH, tsOut, 'utf8');
}

console.log({ DRY_RUN, totalBefore, totalAfter, removed: totalBefore - totalAfter, companiesActive: nextIndex.length, reasons });
console.log('Top companies:', nextIndex.slice(0, 12).map(c => `${c.slug}:${c.totalCount}`).join(', '));
