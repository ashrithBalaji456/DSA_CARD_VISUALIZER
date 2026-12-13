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
  'aptitude_main',
  'Aptitude-main'
);

const SRC_ROOT = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_SRC;
const OUT_PUBLIC = path.join(__dirname, '..', 'public', 'data', 'aptitude-topics');
const OUT_INDEX_TS = path.join(__dirname, '..', 'src', 'data', 'aptitudeTopicsIndex.ts');

const SECTIONS = [
  { dir: '01-quantitative', key: 'quantitative', label: 'Quantitative' },
  { dir: '02-reasoning', key: 'reasoning', label: 'Logical Reasoning' },
  { dir: '03-verbal', key: 'verbal', label: 'Verbal Ability' },
  { dir: '04-data-interpretation', key: 'data-interpretation', label: 'Data Interpretation' },
];

function stripBom(str) {
  return str.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
}

function titleFromFolder(folderName) {
  const clean = folderName.replace(/^\d+-/, '');
  return clean
    .split('-')
    .map((w) => {
      if (w === 'hcf') return 'HCF';
      if (w === 'lcm') return 'LCM';
      if (w === 'tcs') return 'TCS';
      if (w === 'nqt') return 'NQT';
      if (w === 'hcltech') return 'HCLTech';
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(' ');
}

function cleanMdCell(cell) {
  return (cell || '')
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .trim();
}

function extractKeysFromTables(markdownText, targetMap) {
  const lines = markdownText.split('\n');
  let headers = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line.startsWith('|') || !line.endsWith('|')) {
      headers = null;
      continue;
    }
    const cells = line
      .slice(1, -1)
      .split('|')
      .map((c) => c.trim());

    // Header row followed by separator row
    if (!headers && i + 1 < lines.length && /^\|[\s:|\-]+\|$/.test(lines[i + 1].trim())) {
      headers = cells.map((c) => cleanMdCell(c).toLowerCase());
      i++; // skip separator
      continue;
    }
    if (!headers || cells.length < 2) continue;

    const qCol = headers.findIndex((h) => h === 'q' || h === 'q.' || h === 'question');
    const qIdx = qCol >= 0 ? qCol : 0;
    const rawQ = cleanMdCell(cells[qIdx]).replace(/^Q/i, '');
    if (!/^\d+$/.test(rawQ)) continue;
    const num = Number(rawQ);

    const ansIdx = headers.findIndex((h) => h === 'ans' || h === 'answer');
    const valIdx = headers.findIndex((h) => h === 'value');
    const ruleIdx = headers.findIndex((h) =>
      ['explanation', 'rule', 'concept', 'key reason', 'reason', 'solution', 'pattern'].includes(h)
    );

    const ansRaw = cleanMdCell(cells[ansIdx >= 0 ? ansIdx : 1]);
    const valRaw = valIdx >= 0 ? cleanMdCell(cells[valIdx]) : '';
    const ruleRaw =
      ruleIdx >= 0
        ? cleanMdCell(cells[ruleIdx])
        : cells.length >= 3 && valIdx < 0
        ? cleanMdCell(cells[2])
        : '';

    const fullAns = valRaw && valRaw !== ansRaw ? `${ansRaw} (${valRaw})` : ansRaw;
    if (fullAns) {
      targetMap.set(num, { answer: fullAns, solution: ruleRaw });
    }
  }
}

function parsePracticeQuestions(md, prefixSlug) {
  const clean = stripBom(md);
  if (!clean || clean.length < 180) return [];

  // 1. Collect <details> answer keys (used in Number Series, etc.)
  const detailsKeyMap = new Map();
  let withoutDetails = clean.replace(/<details[\s\S]*?<\/details>/gi, (block) => {
    extractKeysFromTables(block, detailsKeyMap);
    return '\n';
  });

  // 2. Split off trailing Answer Key / Score / Revision section
  const keySectionRe =
    /^#{1,3}\s+(?:Part\s+[C-Z]\s*[—\-:]\s*)?(?:✅\s*)?(?:Answer\s+Key|Solutions?\s+Key|Answers)\b/im;
  const keyMatch = withoutDetails.match(keySectionRe);
  const bottomKeyMap = new Map();
  let qZone = withoutDetails;

  if (keyMatch && keyMatch.index !== undefined) {
    const keySlice = withoutDetails.slice(keyMatch.index);
    extractKeysFromTables(keySlice, bottomKeyMap);
    // Also support ### Note on Q10 blocks inside Answer Key
    for (const nm of keySlice.matchAll(/^###\s+Note on Q(\d+)[^\n]*\n([\s\S]*?)(?=^###\s+|^#\s+|$)/gm)) {
      const nNum = Number(nm[1]);
      const prev = bottomKeyMap.get(nNum);
      if (prev) {
        bottomKeyMap.set(nNum, {
          answer: prev.answer,
          solution: (prev.solution ? prev.solution + '\n\n' : '') + nm[2].trim(),
        });
      }
    }
    qZone = withoutDetails.slice(0, keyMatch.index).trim();
  }

  // Strip trailing Score / Wrap-up / Mistake Log sections if no Answer Key heading existed
  qZone = qZone
    .replace(/\n#{1,3}\s+(?:📊\s*Score|⏱️?\s*Timed Practice|🏁\s*Wrap-up|##?\s*Quick Self-Check)[\s\S]*$/i, '')
    .trim();

  // 3. Parse line-by-line keeping track of Set/Passage/Caselet context & inline vs Part-B mode
  const lines = qZone.split('\n');
  const rawQuestions = [];
  let inPartBOrMock = false;
  let activeContextHeading = '';
  let activeContextLines = [];
  let collectingContext = false;
  let currentQ = null;

  const isContextContainerHeading = (line) =>
    /^#{1,3}\s+(?:🟢|🟡|🟠|🔵|🔴|🟣|📖|🧠)?\s*(?:Set\s+\d+|Passage\s+\d+|Caselet\s+\d+)\b/i.test(line);

  const isLevelOrSectionBoundary = (line) =>
    /^#{1,3}\s+/.test(line) &&
    !/^#{2,3}\s+Q\d+/i.test(line) &&
    !/^###\s+(?:Answer|Solution|Your Answer|Explanation)/i.test(line);

  const isQuestionStart = (line) => {
    const mHeading = line.match(/^#{2,3}\s+Q(\d+)[.:\-\s]*(.*)$/i);
    if (mHeading) return { num: Number(mHeading[1]), title: (mHeading[2] || '').trim(), firstLine: '' };
    const mBold = line.match(/^\*\*Q(\d+)\*\*\s*(.*)$/i);
    if (mBold) {
      return {
        num: Number(mBold[1]),
        title: '',
        firstLine: (mBold[2] || '').replace(/^[🟢🟡🟠🔵🔴🟣\s]+/, '').trim(),
      };
    }
    return null;
  };

  const finalizeCurrentQ = () => {
    if (!currentQ) return;
    let body = currentQ.lines.join('\n').trim();
    // Strip trailing horizontal rules and "Your Answer" fill-in boxes
    body = body
      .replace(/\n###\s+Your Answer[\s\S]*$/i, '')
      .replace(/\n---\s*$/g, '')
      .replace(/\n\|[\s\S]*Attempted[\s\S]*$/i, '')
      .trim();

    let questionText = body;
    let solutionText = '';
    let answerText = '';

    const inlineSplit = body.match(/(?:^|\n)(?:###\s+Answer\b|\*\*Solution\*\*|\*\*Explanation\*\*|\*\*Answer\s*:)/i);
    if (inlineSplit && inlineSplit.index !== undefined) {
      questionText = body.slice(0, inlineSplit.index).trim();
      const rest = body.slice(inlineSplit.index).trim();
      const ansMatch =
        rest.match(/\*\*Answer\s*:\s*([^*]+?)\*\*/i) ||
        rest.match(/^###\s+Answer\s*\n+([^\n]+)/i);
      if (ansMatch) {
        answerText = ansMatch[1].replace(/`/g, '').replace(/\*\*/g, '').trim();
      }
      solutionText = rest
        .replace(/^###\s+Answer\s*/i, '')
        .replace(/^\*\*Solution\*\*\s*/i, '')
        .replace(/^\*\*Explanation\*\*\s*/i, '')
        .replace(/\n---\s*$/g, '')
        .trim();
    }

    if (!answerText) {
      const fromDetails = detailsKeyMap.get(currentQ.num);
      const fromBottom = bottomKeyMap.get(currentQ.num);
      const picked = fromDetails || fromBottom;
      if (picked) {
        answerText = picked.answer;
        if (!solutionText && picked.solution) solutionText = picked.solution;
      }
    }

    questionText = questionText.replace(/\n---\s*$/g, '').trim();
    const looksLikeOptionsOnly = /^(?:\*?\*?[A-Ea-e][.)]|\([a-eA-E]\)|- |```|> )/.test(questionText);
    let displayTitle = currentQ.title;
    if (displayTitle && (questionText.length < 15 || looksLikeOptionsOnly)) {
      questionText = questionText ? `${displayTitle}\n\n${questionText}` : displayTitle;
      if (displayTitle.length > 45 || displayTitle.endsWith('?') || displayTitle.endsWith('.')) {
        displayTitle = '';
      }
    }
    if (currentQ.contextBlock && questionText.length > 0) {
      questionText = `${currentQ.contextBlock}\n\n---\n\n${questionText}`;
    }

    if (questionText.length >= 10 && (answerText || solutionText)) {
      rawQuestions.push({
        title: displayTitle,
        question: questionText,
        solution: solutionText,
        answer: answerText,
      });
    }
    currentQ = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Detect start of Part B / C / Timed Practice
    if (/^#{1,2}\s+Part\s+[B-C]\b/i.test(trimmed)) {
      finalizeCurrentQ();
      inPartBOrMock = true;
      activeContextHeading = '';
      activeContextLines = [];
      collectingContext = false;
      continue;
    }

    const qStart = isQuestionStart(trimmed);
    if (qStart) {
      finalizeCurrentQ();
      collectingContext = false;
      const ctxStr =
        activeContextHeading && activeContextLines.length > 0
          ? `**${activeContextHeading.replace(/^#+\s*/, '').trim()}**\n\n${activeContextLines
              .join('\n')
              .replace(/\n---\s*$/g, '')
              .trim()}`
          : '';
      currentQ = {
        num: qStart.num,
        title: qStart.title,
        inPartB: inPartBOrMock,
        contextBlock: ctxStr,
        lines: qStart.firstLine ? [qStart.firstLine] : [],
      };
      continue;
    }

    if (isContextContainerHeading(trimmed)) {
      finalizeCurrentQ();
      activeContextHeading = trimmed;
      activeContextLines = [];
      collectingContext = true;
      continue;
    }

    if (isLevelOrSectionBoundary(trimmed)) {
      finalizeCurrentQ();
      // Non-Set heading resets Set context if it starts a new major section (except Challenge Questions continuing an active passage/set)
      if (/^#\s+/.test(trimmed) && !/Challenge Questions/i.test(trimmed)) {
        activeContextHeading = '';
        activeContextLines = [];
      }
      collectingContext = false;
      continue;
    }

    if (currentQ) {
      if (trimmed === '---') {
        // Horizontal rule before a Set/Section heading ends current question cleanly
        let peek = i + 1;
        while (peek < lines.length && !lines[peek].trim()) peek++;
        if (peek < lines.length && /^#{1,3}\s+/.test(lines[peek].trim())) {
          finalizeCurrentQ();
          continue;
        }
      }
      currentQ.lines.push(line);
    } else if (collectingContext) {
      activeContextLines.push(line);
    }
  }
  finalizeCurrentQ();

  return rawQuestions.map((q, idx) => ({
    id: `${prefixSlug}-q${idx + 1}`,
    number: idx + 1,
    title: q.title,
    question: q.question,
    solution: q.solution,
    answer: q.answer,
  }));
}

function run() {
  if (!fs.existsSync(SRC_ROOT)) {
    console.error('Source folder not found:', SRC_ROOT);
    process.exit(1);
  }

  fs.mkdirSync(OUT_PUBLIC, { recursive: true });
  for (const old of fs.readdirSync(OUT_PUBLIC)) {
    if (old.endsWith('.json')) fs.unlinkSync(path.join(OUT_PUBLIC, old));
  }

  const topicsIndex = [];
  let totalPracticeQuestions = 0;

  for (const sec of SECTIONS) {
    const secDir = path.join(SRC_ROOT, sec.dir);
    if (!fs.existsSync(secDir)) continue;

    const topicDirs = fs
      .readdirSync(secDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();

    for (const tDirName of topicDirs) {
      const tPath = path.join(secDir, tDirName);
      const cleanName = titleFromFolder(tDirName);
      const slug = `${sec.key}-${tDirName.replace(/^\d+-/, '')}`;

      const readOpt = (fname) => {
        const p = path.join(tPath, fname);
        return fs.existsSync(p) ? stripBom(fs.readFileSync(p, 'utf8')) : '';
      };

      const formulas = readOpt('formulas.md');
      const notes = readOpt('notes.md');
      const mistakes = readOpt('mistakes.md');
      const practiceRaw = readOpt('practice.md');
      const questions = parsePracticeQuestions(practiceRaw, slug);

      totalPracticeQuestions += questions.length;

      fs.writeFileSync(
        path.join(OUT_PUBLIC, `${slug}.json`),
        JSON.stringify({
          slug,
          name: cleanName,
          section: sec.key,
          sectionLabel: sec.label,
          formulas,
          notes,
          mistakes,
          questions,
        }),
        'utf8'
      );

      topicsIndex.push({
        slug,
        name: cleanName,
        section: sec.key,
        sectionLabel: sec.label,
        questionCount: questions.length,
        hasFormulas: formulas.length > 0,
        hasNotes: notes.length > 0,
        hasMistakes: mistakes.length > 0,
      });
    }
  }

  // Also import 05-company-wise (8 company exam pattern + previous questions guides)
  const cwDir = path.join(SRC_ROOT, '05-company-wise');
  const companyGuides = [];
  if (fs.existsSync(cwDir)) {
    const cDirs = fs
      .readdirSync(cwDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();

    for (const cName of cDirs) {
      const cPath = path.join(cwDir, cName);
      const pattern = fs.existsSync(path.join(cPath, 'pattern.md'))
        ? stripBom(fs.readFileSync(path.join(cPath, 'pattern.md'), 'utf8'))
        : '';
      const prevRaw = fs.existsSync(path.join(cPath, 'previous-questions.md'))
        ? stripBom(fs.readFileSync(path.join(cPath, 'previous-questions.md'), 'utf8'))
        : '';
      const slug = `guide-${cName}`;
      const questions = parsePracticeQuestions(prevRaw, slug);
      totalPracticeQuestions += questions.length;

      fs.writeFileSync(
        path.join(OUT_PUBLIC, `${slug}.json`),
        JSON.stringify({
          slug,
          name: titleFromFolder(cName),
          section: 'company-guide',
          sectionLabel: 'Company Exam Pattern',
          formulas: pattern,
          notes: prevRaw,
          mistakes: '',
          questions,
        }),
        'utf8'
      );

      companyGuides.push({
        slug,
        name: titleFromFolder(cName),
        questionCount: questions.length,
        hasPattern: pattern.length > 0,
      });
    }
  }

  const tsOut = `// Auto-generated by scripts/import_aptitude_topics.cjs — do not edit manually.
export type AptitudeTopicSection = 'quantitative' | 'reasoning' | 'verbal' | 'data-interpretation';

export interface AptitudeTopicQuestion {
  id: string;
  number: number;
  title: string;
  question: string;
  solution: string;
  answer: string;
}

export interface AptitudeTopicData {
  slug: string;
  name: string;
  section: AptitudeTopicSection | 'company-guide';
  sectionLabel: string;
  formulas: string;
  notes: string;
  mistakes: string;
  questions: AptitudeTopicQuestion[];
}

export interface AptitudeTopicMeta {
  slug: string;
  name: string;
  section: AptitudeTopicSection;
  sectionLabel: string;
  questionCount: number;
  hasFormulas: boolean;
  hasNotes: boolean;
  hasMistakes: boolean;
}

export interface AptitudeCompanyGuideMeta {
  slug: string;
  name: string;
  questionCount: number;
  hasPattern: boolean;
}

export const APTITUDE_TOPICS_TOTAL_QUESTIONS = ${totalPracticeQuestions};

export const APTITUDE_TOPICS_INDEX: AptitudeTopicMeta[] = ${JSON.stringify(topicsIndex, null, 2)};

export const APTITUDE_COMPANY_GUIDES: AptitudeCompanyGuideMeta[] = ${JSON.stringify(companyGuides, null, 2)};
`;

  fs.writeFileSync(OUT_INDEX_TS, tsOut, 'utf8');
  console.log(
    `Imported ${topicsIndex.length} topics + ${companyGuides.length} company guides (${totalPracticeQuestions} practice questions).`
  );
}

run();
