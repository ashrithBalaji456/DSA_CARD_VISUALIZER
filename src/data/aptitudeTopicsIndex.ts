// Auto-generated & verified by scripts/import_aptitude_topics.cjs & populate_missing_reasoning_topics.mjs — do not edit manually.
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

export const APTITUDE_TOPICS_TOTAL_QUESTIONS = 1235;

export const APTITUDE_TOPICS_INDEX: AptitudeTopicMeta[] = [
  {
    "slug": "quantitative-ages",
    "name": "Ages",
    "section": "quantitative",
    "sectionLabel": "Quantitative",
    "questionCount": 25,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "quantitative-algebra",
    "name": "Algebra",
    "section": "quantitative",
    "sectionLabel": "Quantitative",
    "questionCount": 25,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "quantitative-averages",
    "name": "Averages",
    "section": "quantitative",
    "sectionLabel": "Quantitative",
    "questionCount": 25,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "quantitative-boats-streams",
    "name": "Boats Streams",
    "section": "quantitative",
    "sectionLabel": "Quantitative",
    "questionCount": 25,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "quantitative-geometry-mensuration",
    "name": "Geometry Mensuration",
    "section": "quantitative",
    "sectionLabel": "Quantitative",
    "questionCount": 25,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "quantitative-hcf-lcm",
    "name": "HCF LCM",
    "section": "quantitative",
    "sectionLabel": "Quantitative",
    "questionCount": 25,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "quantitative-mixtures-alligation",
    "name": "Mixtures Alligation",
    "section": "quantitative",
    "sectionLabel": "Quantitative",
    "questionCount": 25,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "quantitative-number-system",
    "name": "Number System",
    "section": "quantitative",
    "sectionLabel": "Quantitative",
    "questionCount": 25,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "quantitative-percentages",
    "name": "Percentages",
    "section": "quantitative",
    "sectionLabel": "Quantitative",
    "questionCount": 25,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "quantitative-permutation-combination",
    "name": "Permutation Combination",
    "section": "quantitative",
    "sectionLabel": "Quantitative",
    "questionCount": 25,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "quantitative-pipes-cisterns",
    "name": "Pipes Cisterns",
    "section": "quantitative",
    "sectionLabel": "Quantitative",
    "questionCount": 25,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "quantitative-probability",
    "name": "Probability",
    "section": "quantitative",
    "sectionLabel": "Quantitative",
    "questionCount": 25,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "quantitative-profit-loss-discount",
    "name": "Profit Loss Discount",
    "section": "quantitative",
    "sectionLabel": "Quantitative",
    "questionCount": 25,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "quantitative-progressions",
    "name": "Progressions",
    "section": "quantitative",
    "sectionLabel": "Quantitative",
    "questionCount": 25,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "quantitative-ratio-proportion",
    "name": "Ratio Proportion",
    "section": "quantitative",
    "sectionLabel": "Quantitative",
    "questionCount": 25,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "quantitative-simple-compound-interest",
    "name": "Simple Compound Interest",
    "section": "quantitative",
    "sectionLabel": "Quantitative",
    "questionCount": 25,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "quantitative-time-speed-distance",
    "name": "Time Speed Distance",
    "section": "quantitative",
    "sectionLabel": "Quantitative",
    "questionCount": 25,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "quantitative-time-work",
    "name": "Time Work",
    "section": "quantitative",
    "sectionLabel": "Quantitative",
    "questionCount": 25,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "reasoning-calendars-clocks",
    "name": "Calendars & Clocks",
    "section": "reasoning",
    "sectionLabel": "Logical Reasoning",
    "questionCount": 20,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "reasoning-alphabet-series",
    "name": "Alphabet Series",
    "section": "reasoning",
    "sectionLabel": "Logical Reasoning",
    "questionCount": 10,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "reasoning-analogy-classification",
    "name": "Analogy Classification",
    "section": "reasoning",
    "sectionLabel": "Logical Reasoning",
    "questionCount": 10,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "reasoning-blood-relations",
    "name": "Blood Relations",
    "section": "reasoning",
    "sectionLabel": "Logical Reasoning",
    "questionCount": 10,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "reasoning-coding-decoding",
    "name": "Coding Decoding",
    "section": "reasoning",
    "sectionLabel": "Logical Reasoning",
    "questionCount": 10,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "reasoning-data-sufficiency",
    "name": "Data Sufficiency",
    "section": "reasoning",
    "sectionLabel": "Logical Reasoning",
    "questionCount": 10,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "reasoning-direction-sense",
    "name": "Direction Sense",
    "section": "reasoning",
    "sectionLabel": "Logical Reasoning",
    "questionCount": 10,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "reasoning-number-series",
    "name": "Number Series",
    "section": "reasoning",
    "sectionLabel": "Logical Reasoning",
    "questionCount": 160,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "reasoning-puzzles",
    "name": "Puzzles",
    "section": "reasoning",
    "sectionLabel": "Logical Reasoning",
    "questionCount": 10,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "reasoning-ranking-ordering",
    "name": "Ranking Ordering",
    "section": "reasoning",
    "sectionLabel": "Logical Reasoning",
    "questionCount": 10,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "reasoning-seating-arrangement",
    "name": "Seating Arrangement",
    "section": "reasoning",
    "sectionLabel": "Logical Reasoning",
    "questionCount": 10,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "reasoning-statement-reasoning",
    "name": "Statement Reasoning",
    "section": "reasoning",
    "sectionLabel": "Logical Reasoning",
    "questionCount": 10,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "reasoning-syllogism",
    "name": "Syllogism",
    "section": "reasoning",
    "sectionLabel": "Logical Reasoning",
    "questionCount": 10,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "reasoning-visual-reasoning",
    "name": "Visual Reasoning",
    "section": "reasoning",
    "sectionLabel": "Logical Reasoning",
    "questionCount": 10,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "verbal-error-spotting-sentence-correction",
    "name": "Error Spotting Sentence Correction",
    "section": "verbal",
    "sectionLabel": "Verbal Ability",
    "questionCount": 30,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "verbal-fill-in-the-blanks",
    "name": "Fill In The Blanks",
    "section": "verbal",
    "sectionLabel": "Verbal Ability",
    "questionCount": 30,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "verbal-grammar-basics",
    "name": "Grammar Basics",
    "section": "verbal",
    "sectionLabel": "Verbal Ability",
    "questionCount": 45,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "verbal-para-jumbles",
    "name": "Para Jumbles",
    "section": "verbal",
    "sectionLabel": "Verbal Ability",
    "questionCount": 15,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "verbal-reading-comprehension",
    "name": "Reading Comprehension",
    "section": "verbal",
    "sectionLabel": "Verbal Ability",
    "questionCount": 25,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "verbal-vocabulary",
    "name": "Vocabulary",
    "section": "verbal",
    "sectionLabel": "Verbal Ability",
    "questionCount": 30,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "verbal-voice-and-speech",
    "name": "Voice And Speech",
    "section": "verbal",
    "sectionLabel": "Verbal Ability",
    "questionCount": 30,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "data-interpretation-bar-line-graphs",
    "name": "Bar Line Graphs",
    "section": "data-interpretation",
    "sectionLabel": "Data Interpretation",
    "questionCount": 30,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "data-interpretation-caselets",
    "name": "Caselets",
    "section": "data-interpretation",
    "sectionLabel": "Data Interpretation",
    "questionCount": 35,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "data-interpretation-pie-charts",
    "name": "Pie Charts",
    "section": "data-interpretation",
    "sectionLabel": "Data Interpretation",
    "questionCount": 30,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  },
  {
    "slug": "data-interpretation-tables",
    "name": "Tables",
    "section": "data-interpretation",
    "sectionLabel": "Data Interpretation",
    "questionCount": 30,
    "hasFormulas": true,
    "hasNotes": true,
    "hasMistakes": true
  }
];

export const APTITUDE_COMPANY_GUIDES: AptitudeCompanyGuideMeta[] = [
  {
    "slug": "guide-accenture",
    "name": "Accenture",
    "questionCount": 10,
    "hasPattern": true
  },
  {
    "slug": "guide-capgemini",
    "name": "Capgemini",
    "questionCount": 14,
    "hasPattern": true
  },
  {
    "slug": "guide-cognizant",
    "name": "Cognizant",
    "questionCount": 11,
    "hasPattern": true
  },
  {
    "slug": "guide-hcltech",
    "name": "HCLTech",
    "questionCount": 21,
    "hasPattern": true
  },
  {
    "slug": "guide-infosys",
    "name": "Infosys",
    "questionCount": 37,
    "hasPattern": true
  },
  {
    "slug": "guide-tcs-nqt",
    "name": "TCS NQT",
    "questionCount": 6,
    "hasPattern": true
  },
  {
    "slug": "guide-tech-mahindra",
    "name": "Tech Mahindra",
    "questionCount": 18,
    "hasPattern": true
  },
  {
    "slug": "guide-wipro",
    "name": "Wipro",
    "questionCount": 38,
    "hasPattern": true
  }
];
