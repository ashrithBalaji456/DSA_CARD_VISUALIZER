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

function parsePracticeQuestions(md, prefixSlug) {
  const clean = stripBom(md);
  // Match ### Q1. Title or ### Q1: Title or ### Q1 - Title
  const re = /^###\s+Q(\d+)[.:\-\s]+([^\n]*)\n([\s\S]*?)(?=^###\s+Q\d+|^##\s+Part|\Z)/gm;
  // Also fallback split by ### Q(\d+)
  const matches = [...clean.matchAll(/^###\s+Q(\d+)[.:\-\s]*([^\n]*)/gm)];
  const questions = [];

  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    const num = Number(m[1]);
    const title = (m[2] || '').trim();
    const start = m.index + m[0].length;
    const nextMatch = matches[i + 1];
    let body = clean.slice(start, nextMatch ? nextMatch.index : clean.length).trim();

    // Trim trailing horizontal rules or Part headers
    body = body.replace(/\n---\s*$/g, '').replace(/\n##\s+Part\s+[A-Z].*$/s, '').trim();

    // Split Question vs Solution/Answer
    let questionText = body;
    let solutionText = '';
    let answerText = '';

    const solMatch = body.match(/\*\*Solution\*\*|\*\*Explanation\*\*|\*\*Answer\s*:/i);
    if (solMatch && solMatch.index !== undefined) {
      questionText = body.slice(0, solMatch.index).trim();
      const rest = body.slice(solMatch.index).trim();
      const ansMatch = rest.match(/\*\*Answer\s*:\s*([^*]+?)\*\*/i);
      if (ansMatch) {
        answerText = ansMatch[1].replace(/`/g, '').trim();
      }
      solutionText = rest
        .replace(/^\*\*Solution\*\*\s*/i, '')
        .replace(/^\*\*Explanation\*\*\s*/i, '')
        .replace(/\n---\s*$/g, '')
        .trim();
    }

    if (questionText.length < 10) continue;

    questions.push({
      id: `${prefixSlug}-q${num}`,
      number: num,
      title,
      question: questionText,
      solution: solutionText,
      answer: answerText,
    });
  }
  return questions;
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
