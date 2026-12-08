import React from 'react';
import { ExternalLink } from 'lucide-react';

interface Props {
  content: string;
}

const EXPERIENCE_DIVIDER_RE =
  /^(?:(?:Interview\s+)?Experience\s*\d*|Candidate\s*\d*|Internship\s+Prepmat|Placement\s+Prepmat|Prepmat)\s*[:–—-]?$/i;

const HEADING_LINE_RE =
  /^(?:#{1,4}\s+.+|(?:Round|Part|Section|Step|Stage|Phase|Question|Slot|Shift|Set)\s+\d*[^.\n]{0,80}|(?:Coding Part|Interview Round|Technical Round|HR Round|Communication Round|Personal Interview|Resume Tips|Tips|Overview|Eligibility|Selection Process|Exam Pattern|Key Takeaways|Preparation Tips|Important Topics|Topics Covered|Prerequisites|Constraints|Requirements|Class Diagram|Use Case Diagram|Activity Diagram|Code|Summary|Conclusion)(?:\s*[:–—-].*)?)$/i;

const INLINE_TOKEN_RE = /(`[^`]+`|\*\*[^*]+\*\*|https?:\/\/[^\s)<>]+)/g;

function renderRichInline(text: string): React.ReactNode {
  const parts = text.split(INLINE_TOKEN_RE);
  if (parts.length === 1) return text;
  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded-md bg-indigo-500/15 border border-indigo-400/25 font-mono text-[12px] text-cyan-200"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (/^https?:\/\//i.test(part)) {
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 underline underline-offset-2 break-all"
        >
          <span>{part}</span>
          <ExternalLink className="w-3 h-3 inline shrink-0" />
        </a>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function isPipeTableRow(line: string): boolean {
  return (line.startsWith('|') && line.endsWith('|') && line.length > 2) || line.includes(' | ');
}

function isMarkdownSeparatorRow(cells: string[]): boolean {
  return cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c.trim()));
}

function parsePipeCells(line: string): string[] {
  const trimmed = line.replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((c) => c.trim());
}

export const FormattedStudyContent: React.FC<Props> = ({ content }) => {
  const blocks: React.ReactNode[] = [];
  const rawLines = content.replace(/\r\n/g, '\n').split('\n');

  let inCode = false;
  let codeBuf: string[] = [];
  let listBuf: { ordered: boolean; num?: string; text: string }[] = [];
  let tableBuf: string[][] = [];

  const flushList = (keyPrefix: string) => {
    if (listBuf.length === 0) return;
    blocks.push(
      <ul key={keyPrefix} className="space-y-1.5 pl-1 my-2">
        {listBuf.map((item, i) => (
          <li key={i} className="flex items-start gap-2.5 text-sm text-slate-200 leading-relaxed">
            {item.ordered ? (
              <span className="mt-0.5 px-1.5 py-0.5 rounded bg-indigo-500/15 border border-indigo-400/25 font-mono text-[11px] font-bold text-indigo-300 shrink-0">
                {item.num}
              </span>
            ) : (
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
            )}
            <span className="flex-1">{renderRichInline(item.text)}</span>
          </li>
        ))}
      </ul>
    );
    listBuf = [];
  };

  const flushTable = (keyPrefix: string) => {
    if (tableBuf.length === 0) return;
    const rows = tableBuf.filter((cells) => !isMarkdownSeparatorRow(cells));
    tableBuf = [];
    if (rows.length === 0) return;

    const hasHeader = rows.length > 1;
    const headerCells = hasHeader ? rows[0] : null;
    const bodyRows = hasHeader ? rows.slice(1) : rows;

    blocks.push(
      <div
        key={keyPrefix}
        className="my-3 rounded-xl border border-white/10 bg-white/[0.02] overflow-x-auto"
      >
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          {headerCells && (
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.04] text-[11px] font-mono uppercase tracking-wider text-cyan-300">
                {headerCells.map((cell, ci) => (
                  <th key={ci} className="py-2.5 px-4 font-semibold">
                    {renderRichInline(cell)}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody className="divide-y divide-white/[0.06]">
            {bodyRows.map((cells, ri) => (
              <tr key={ri} className="hover:bg-white/[0.03] transition-colors">
                {cells.map((cell, ci) => (
                  <td
                    key={ci}
                    className={`py-2.5 px-4 leading-relaxed ${
                      ci === 0 ? 'font-semibold text-slate-100' : 'text-slate-300'
                    }`}
                  >
                    {renderRichInline(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  rawLines.forEach((rawLine, idx) => {
    const line = rawLine.trim();

    // Handle ``` code fences
    if (line.startsWith('```')) {
      flushList(`list-${idx}`);
      flushTable(`tbl-${idx}`);
      if (!inCode) {
        inCode = true;
        codeBuf = [];
      } else {
        inCode = false;
        blocks.push(
          <pre
            key={`code-${idx}`}
            className="my-3 p-4 rounded-xl bg-[#050811] border border-white/10 font-mono text-xs text-cyan-100 overflow-x-auto leading-relaxed"
          >
            <code>{codeBuf.join('\n')}</code>
          </pre>
        );
        codeBuf = [];
      }
      return;
    }

    if (inCode) {
      codeBuf.push(rawLine);
      return;
    }

    if (!line) {
      flushList(`list-empty-${idx}`);
      flushTable(`tbl-empty-${idx}`);
      return;
    }

    // Markdown horizontal rule
    if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(line)) {
      flushList(`list-hr-${idx}`);
      flushTable(`tbl-hr-${idx}`);
      blocks.push(<hr key={`hr-${idx}`} className="border-t border-white/10 my-3" />);
      return;
    }

    // Pipe table rows (group consecutive rows & ignore separator row)
    if (isPipeTableRow(line)) {
      flushList(`list-tbl-${idx}`);
      tableBuf.push(parsePipeCells(line));
      return;
    } else {
      flushTable(`tbl-end-${idx}`);
    }

    // Blockquotes ("> ...")
    const quoteMatch = line.match(/^>\s*(.+)$/);
    if (quoteMatch) {
      flushList(`list-q-${idx}`);
      blocks.push(
        <div
          key={`q-${idx}`}
          className="px-3.5 py-2 rounded-r-xl border-l-2 border-indigo-400 bg-indigo-500/10 text-xs sm:text-sm text-indigo-100 leading-relaxed"
        >
          {renderRichInline(quoteMatch[1])}
        </div>
      );
      return;
    }

    // Distinct banner for each candidate's Interview Experience / Prepmat block
    if (line.length < 70 && EXPERIENCE_DIVIDER_RE.test(line)) {
      flushList(`list-exp-${idx}`);
      const expTitle = line.replace(/[:–—-]+$/, '').trim();
      blocks.push(
        <div
          key={`exp-${idx}`}
          className="mt-5 mb-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-500/20 via-purple-500/15 to-transparent border border-indigo-400/30 flex items-center gap-2"
        >
          <span className="w-2 h-2 rounded-full bg-indigo-400 shrink-0" />
          <span className="text-xs font-mono uppercase tracking-wider font-bold text-indigo-200">
            {expTitle}
          </span>
        </div>
      );
      return;
    }

    // Markdown or structural headings
    const mdHeading = line.match(/^(#{1,4})\s+(.+)$/);
    if (mdHeading || (line.length < 95 && HEADING_LINE_RE.test(line))) {
      flushList(`list-h-${idx}`);
      const headingText = (mdHeading ? mdHeading[2] : line).replace(/[:–—-]+$/, '').trim();
      blocks.push(
        <div
          key={`h-${idx}`}
          className="pt-3 pb-1 border-b border-white/[0.08] flex items-center gap-2"
        >
          <span className="w-1 h-4 rounded-full bg-gradient-to-b from-cyan-400 to-indigo-500 shrink-0" />
          <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
            {renderRichInline(headingText)}
          </h3>
        </div>
      );
      return;
    }

    // Unordered bullets
    const bulletMatch = line.match(/^(?:•|-|\*)\s+(.+)$/);
    if (bulletMatch) {
      listBuf.push({ ordered: false, text: bulletMatch[1].trim() });
      return;
    }

    // Numbered items
    const numMatch = line.match(/^(\d{1,2})[.)]\s+(.+)$/);
    if (numMatch) {
      listBuf.push({ ordered: true, num: numMatch[1], text: numMatch[2].trim() });
      return;
    }

    // Highlight callout lines (Answer / Tip / Note)
    if (/^(?:\*\*)?(?:Answer|Ans|Tip|Note|Important|Key|Result)\s*:/i.test(line)) {
      flushList(`list-note-${idx}`);
      blocks.push(
        <div
          key={`note-${idx}`}
          className="px-3.5 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/25 text-sm text-emerald-100 leading-relaxed"
        >
          {renderRichInline(line)}
        </div>
      );
      return;
    }

    // Standard paragraph
    flushList(`list-p-${idx}`);
    blocks.push(
      <p key={`p-${idx}`} className="text-sm text-slate-300 leading-relaxed">
        {renderRichInline(line)}
      </p>
    );
  });

  flushList('list-end');
  flushTable('tbl-end');

  if (inCode && codeBuf.length > 0) {
    blocks.push(
      <pre
        key="code-end"
        className="my-3 p-4 rounded-xl bg-[#050811] border border-white/10 font-mono text-xs text-cyan-100 overflow-x-auto leading-relaxed"
      >
        <code>{codeBuf.join('\n')}</code>
      </pre>
    );
  }

  return <div className="space-y-2.5">{blocks}</div>;
};
