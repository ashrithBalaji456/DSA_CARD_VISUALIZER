import React, { useMemo, useState } from 'react';
import { X, HelpCircle, Search, Keyboard, BookOpen } from 'lucide-react';

interface GlossaryTerm {
  short: string;
  full: string;
  meaning: string;
  whereUsed: string;
  category: 'Assessment & Hiring' | 'Coding & DSA' | 'SQL & Databases' | 'Aptitude & CS' | 'UI Badges';
}

const TERMS: GlossaryTerm[] = [
  {
    short: 'OA',
    full: 'Online Assessment',
    meaning:
      'A timed screening test sent by companies before interviews, usually containing coding problems, MCQs, or aptitude questions.',
    whereUsed: 'Company Prep · Aptitude Vault · OA Code Bank',
    category: 'Assessment & Hiring',
  },
  {
    short: 'OOD',
    full: 'Object-Oriented Design',
    meaning:
      'Low-level system design interviews focused on classes, interfaces, relationships, and design patterns (e.g., Design Parking Lot, Chess, Amazon).',
    whereUsed: 'Aptitude → OOD & OA Vault',
    category: 'Assessment & Hiring',
  },
  {
    short: 'DSE / SP / SE',
    full: 'Digital Specialist Engineer / Specialist Programmer / Systems Engineer',
    meaning:
      'Infosys campus & off-campus hiring roles with different coding difficulty tiers and compensation bands.',
    whereUsed: 'Infosys Prep',
    category: 'Assessment & Hiring',
  },
  {
    short: 'DSA',
    full: 'Data Structures & Algorithms',
    meaning:
      'Core problem-solving topics such as Arrays, Linked Lists, Trees, Graphs, Dynamic Programming, Sorting, and Hashing.',
    whereUsed: 'Problems · Company Prep',
    category: 'Coding & DSA',
  },
  {
    short: 'LC',
    full: 'LeetCode',
    meaning:
      'Popular coding practice platform; problem numbers like LC 912 or LC 206 refer to exact LeetCode problem IDs.',
    whereUsed: 'Infosys Prep · Company Prep · Problems',
    category: 'Coding & DSA',
  },
  {
    short: 'Play Card',
    full: 'Interactive Algorithm Visualizer Card',
    meaning:
      'Indicates the problem has an interactive step-by-step HTML visualizer and execution flow built into this site.',
    whereUsed: 'Infosys Prep · Company Prep · Problems',
    category: 'UI Badges',
  },
  {
    short: 'E / M / H',
    full: 'Easy / Medium / Hard',
    meaning:
      'Difficulty count breakdown shown next to each company in the selector (for example: 612E · 1215M · 497H).',
    whereUsed: 'Company Prep selector',
    category: 'UI Badges',
  },
  {
    short: '30d / 3m / 6m / >6m',
    full: '30 Days / 3 Months / 6 Months / More Than 6 Months',
    meaning:
      'Recency window showing when a company asked a problem in interviews or online assessments.',
    whereUsed: 'Company Prep (When Asked & Timeframe tabs)',
    category: 'UI Badges',
  },
  {
    short: 'Src',
    full: 'Source Count',
    meaning:
      'Number of independent campus/interview reports or sheets that cited the question.',
    whereUsed: 'Infosys Prep table',
    category: 'UI Badges',
  },
  {
    short: 'PK / FK',
    full: 'Primary Key / Foreign Key',
    meaning:
      'PK uniquely identifies every row in a table; FK links a column in one table to a Primary Key in another table.',
    whereUsed: 'SQL Zero to Hero (ER Diagrams & Schema Cards)',
    category: 'SQL & Databases',
  },
  {
    short: 'ER Diagram',
    full: 'Entity-Relationship Diagram',
    meaning:
      'A visual blueprint showing database tables (entities), their columns, and how rows connect across tables.',
    whereUsed: 'SQL Zero to Hero',
    category: 'SQL & Databases',
  },
  {
    short: '1 / N / self',
    full: 'One / Many / Self-Referencing Cardinality',
    meaning:
      '(1)────(N) means 1 parent row links to many child rows; (N)────(N) means many-to-many via a bridge table; (self) means a table links to itself (e.g. manager_id → employee_id).',
    whereUsed: 'SQL Zero to Hero (Entity Relationships)',
    category: 'SQL & Databases',
  },
  {
    short: 'CTE',
    full: 'Common Table Expression',
    meaning:
      'A temporary named result set defined with WITH cte_name AS (...) to make complex SQL queries readable and modular.',
    whereUsed: 'SQL Zero to Hero (Part 6 & Part 12)',
    category: 'SQL & Databases',
  },
  {
    short: 'Q&As',
    full: 'Questions & Answers',
    meaning:
      'Practice aptitude and technical questions paired with hidden/revealable answers and explanations.',
    whereUsed: 'Aptitude',
    category: 'Aptitude & CS',
  },
  {
    short: 'DBMS / OS / CN',
    full: 'Database Management Systems / Operating Systems / Computer Networks',
    meaning:
      'Core Computer Science interview subjects tested in technical MCQs and interviews.',
    whereUsed: 'Aptitude → OOD & OA Vault · Technical section',
    category: 'Aptitude & CS',
  },
  {
    short: 'HCF / LCM / DI',
    full: 'Highest Common Factor / Least Common Multiple / Data Interpretation',
    meaning:
      'Common Quantitative Aptitude & chart/table reading topics in placement assessments.',
    whereUsed: 'Aptitude → Topic-Wise & Formulas',
    category: 'Aptitude & CS',
  },
];

const SHORTCUTS = [
  { keys: 'Ctrl + K  or  /', desc: 'Open Quick Problem Search anywhere' },
  { keys: 'Esc', desc: 'Close open modal, dropdown, or search palette' },
  { keys: 'Click +N pill', desc: 'Expand all hidden topic tags inside a table row' },
  { keys: 'Click SQL Diagram', desc: 'Open full-resolution diagram in a new tab' },
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const GlossaryModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TERMS;
    return TERMS.filter(
      (t) =>
        t.short.toLowerCase().includes(q) ||
        t.full.toLowerCase().includes(q) ||
        t.meaning.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    );
  }, [query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-black/85 flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-[#080B14] border border-white/15 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-white/10 bg-[#101727]/90 flex items-start justify-between gap-4 shrink-0">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-[11px] font-mono mb-2">
              <BookOpen className="w-3 h-3" />
              <span>SITE GLOSSARY &amp; SHORTCUTS GUIDE</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Abbreviations, Full Forms &amp; How to Use Shortcuts
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Clear full forms for every short label used across Coding, Company Prep, SQL, and Aptitude.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="px-5 sm:px-6 py-3 border-b border-white/10 bg-[#0b1020] shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any short form (e.g. OA, OOD, CTE, PK, DSE, LC, 30d)..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 flex-1 min-h-0 overflow-y-auto smooth-scroll overscroll-contain space-y-6">
          {/* Keyboard & UI Shortcuts */}
          <div className="rounded-2xl border border-indigo-500/25 bg-indigo-500/[0.06] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider font-bold text-indigo-300">
              <Keyboard className="w-4 h-4" />
              <span>Keyboard &amp; Navigation Shortcuts</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SHORTCUTS.map((s) => (
                <div
                  key={s.keys}
                  className="px-3 py-2 rounded-xl bg-[#0b1020]/90 border border-white/10 flex items-center justify-between gap-3 text-xs"
                >
                  <kbd className="px-2 py-0.5 rounded bg-white/10 border border-white/15 font-mono text-[11px] font-bold text-cyan-200 shrink-0">
                    {s.keys}
                  </kbd>
                  <span className="text-slate-300 text-right">{s.desc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Terms Grid */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider font-bold text-slate-400">
              <HelpCircle className="w-4 h-4 text-cyan-400" />
              <span>Full Forms &amp; Meanings ({filtered.length})</span>
            </div>

            {filtered.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500">
                No matching abbreviations found.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filtered.map((t) => (
                  <div
                    key={t.short}
                    className="rounded-xl border border-white/10 bg-[#0b1020]/90 p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/30 font-mono text-xs font-bold text-cyan-200">
                        {t.short}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">{t.category}</span>
                    </div>
                    <div className="text-sm font-bold text-white">{t.full}</div>
                    <p className="text-xs text-slate-300 leading-relaxed">{t.meaning}</p>
                    <div className="text-[10px] font-mono text-indigo-300/80 pt-1">
                      Used in: {t.whereUsed}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
