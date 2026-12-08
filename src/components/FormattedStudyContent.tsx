import React, { useState } from 'react';
import { ExternalLink, Copy, Check } from 'lucide-react';
import { SqlSchemaVisualizer, SqlQueryFlowDiagram } from './SqlVisualizers';

interface Props {
  content: string;
}

const EXPERIENCE_DIVIDER_RE =
  /^(?:(?:Interview\s+)?Experience\s*\d*|Candidate\s*\d*|Internship\s+Prepmat|Placement\s+Prepmat|Prepmat)\s*[:–—-]?$/i;

const HEADING_LINE_RE =
  /^(?:#{1,4}\s+.+|(?:Round|Part|Section|Step|Stage|Phase|Question|Slot|Shift|Set)\s+\d*[^.\n]{0,80}|(?:Coding Part|Interview Round|Technical Round|HR Round|Communication Round|Personal Interview|Resume Tips|Tips|Overview|Eligibility|Selection Process|Exam Pattern|Key Takeaways|Preparation Tips|Important Topics|Topics Covered|Prerequisites|Constraints|Requirements|Class Diagram|Use Case Diagram|Activity Diagram|Code|Summary|Conclusion)(?:\s*[:–—-].*)?)$/i;

const INLINE_TOKEN_RE =
  /(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|https?:\/\/[^\s)<>]+)/g;

function headingToAnchorId(text: string): string {
  // Match GitHub-flavored Markdown heading anchor slugs:
  // strip inline markdown punctuation/emojis while preserving leading/internal whitespace as '-'
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s/g, '-');
}

function normalizeAnchorKey(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function cleanLinkLabel(label: string): string {
  return label.replace(/\\([_*`])/g, '$1').replace(/`/g, '');
}

function scrollToStudyAnchor(triggerEl: HTMLElement, rawHref: string): void {
  const slug = rawHref.startsWith('#') ? rawHref.slice(1) : rawHref;
  if (!slug) return;
  const root = triggerEl.closest('[data-study-content="true"]') ?? document;
  const escapedSlug = typeof CSS !== 'undefined' && typeof CSS.escape === 'function' ? CSS.escape(slug) : slug;
  const byExactSlug = root.querySelector<HTMLElement>(
    `[id="${escapedSlug}"], [data-anchor-gh="${escapedSlug}"]`,
  );
  const norm = normalizeAnchorKey(slug);
  const escapedNorm = typeof CSS !== 'undefined' && typeof CSS.escape === 'function' ? CSS.escape(norm) : norm;
  const target =
    byExactSlug ??
    (norm ? root.querySelector<HTMLElement>(`[data-anchor-norm="${escapedNorm}"]`) : null) ??
    document.getElementById(slug);
  if (!target) return;

  let parent: HTMLElement | null = target.parentElement;
  while (parent && parent !== document.body) {
    const style = window.getComputedStyle(parent);
    if (
      (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
      parent.scrollHeight > parent.clientHeight
    ) {
      const parentRect = parent.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const offsetTop = parent.scrollTop + (targetRect.top - parentRect.top) - 16;
      parent.scrollTo({ top: Math.max(0, offsetTop), behavior: 'smooth' });
      return;
    }
    parent = parent.parentElement;
  }

  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderRichInline(text: string): React.ReactNode {
  // Convert any nested image-links [![alt](img)](url) or inline ![alt](img) cleanly
  const normalized = text.replace(/\[!\[([^\]]*)\]\([^)]+\)\]\(([^)]+)\)/g, '[$1]($2)');
  const parts = normalized.split(INLINE_TOKEN_RE);
  if (parts.length === 1) return normalized;
  return parts.map((part, idx) => {
    if (!part) return null;

    // Markdown link [label](url)
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      if (href.startsWith('#')) {
        return (
          <button
            key={idx}
            type="button"
            onClick={(e) => scrollToStudyAnchor(e.currentTarget, href)}
            className="text-cyan-300 hover:text-cyan-200 underline underline-offset-2 cursor-pointer text-left"
          >
            {cleanLinkLabel(label)}
          </button>
        );
      }
      return (
        <a
          key={idx}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 underline underline-offset-2 break-all"
        >
          <span>{label}</span>
          <ExternalLink className="w-3 h-3 inline shrink-0" />
        </a>
      );
    }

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
          {renderRichInline(part.slice(2, -2))}
        </strong>
      );
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length >= 3) {
      return (
        <em key={idx} className="italic text-slate-200">
          {part.slice(1, -1)}
        </em>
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

const CodeBlockView: React.FC<{ lang: string; code: string }> = ({ lang, code }) => {
  const [copied, setCopied] = useState(false);
  const isSql = lang.trim().toLowerCase() === 'sql';
  return (
    <div className="my-3 rounded-xl border border-white/10 bg-[#050811] overflow-hidden">
      <div className="px-3.5 py-1.5 border-b border-white/[0.08] bg-white/[0.03] flex items-center justify-between">
        <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-300">
          {lang || 'CODE'}
        </span>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          }}
          className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-white cursor-pointer"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-4 font-mono text-xs text-cyan-100 overflow-x-auto leading-relaxed">
        <code>{code}</code>
      </pre>
      {isSql && <SqlSchemaVisualizer sql={code} />}
      {isSql && <SqlQueryFlowDiagram sql={code} />}
    </div>
  );
};

export const FormattedStudyContent: React.FC<Props> = ({ content }) => {
  const blocks: React.ReactNode[] = [];
  const rawLines = content.replace(/\r\n/g, '\n').split('\n');

  let inCode = false;
  let codeLang = '';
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
        codeLang = line.slice(3).trim();
        codeBuf = [];
      } else {
        inCode = false;
        blocks.push(
          <CodeBlockView key={`code-${idx}`} lang={codeLang} code={codeBuf.join('\n')} />
        );
        codeLang = '';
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

    // Markdown image: ![alt](url) or linked badge [![alt](img)](link)
    const mdImgMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    const htmlImgMatch = line.match(/<img\s+[^>]*src=["']([^"']+)["'][^>]*>/i);
    if (mdImgMatch || htmlImgMatch) {
      flushList(`list-img-${idx}`);
      flushTable(`tbl-img-${idx}`);
      const src = mdImgMatch ? mdImgMatch[2] : htmlImgMatch![1];
      const altMatch = line.match(/alt=["']([^"']*)["']/i);
      const alt = mdImgMatch ? mdImgMatch[1] : altMatch ? altMatch[1] : 'Diagram';
      const isBadge = src.includes('img.shields.io');
      if (isBadge) {
        blocks.push(
          <img
            key={`badge-${idx}`}
            src={src}
            alt={alt}
            loading="lazy"
            className="inline-block h-6 mr-2 my-1 rounded"
          />
        );
      } else {
        blocks.push(
          <figure
            key={`img-${idx}`}
            className="my-4 rounded-2xl border border-white/15 bg-[#050811] p-3 overflow-hidden"
          >
            <a href={src} target="_blank" rel="noopener noreferrer" className="block group">
              <img
                src={src}
                alt={alt || 'Diagram'}
                loading="lazy"
                className="w-full max-w-4xl mx-auto rounded-xl object-contain transition-transform duration-200 group-hover:scale-[1.01]"
              />
            </a>
            {alt && alt.toLowerCase() !== 'image' && (
              <figcaption className="mt-2 text-center text-xs font-mono text-slate-400">
                {alt} (click image to open full size)
              </figcaption>
            )}
          </figure>
        );
      }
      return;
    }

    // Strip pure layout HTML wrapper tags (<p align="center">, </p>, <br/>, etc.) cleanly
    if (/^<\/?(?:p|div|br|center)\b[^>]*>$/i.test(line)) {
      return;
    }

    // Markdown horizontal rule
    if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(line)) {
      flushList(`list-hr-${idx}`);
      flushTable(`tbl-hr-${idx}`);
      blocks.push(<hr key={`hr-${idx}`} className="border-t border-white/10 my-3" />);
      return;
    }

    // Pipe table rows
    if (isPipeTableRow(line)) {
      flushList(`list-tbl-${idx}`);
      tableBuf.push(parsePipeCells(line));
      return;
    } else {
      flushTable(`tbl-end-${idx}`);
    }

    // Blockquotes ("> ...") — strip inner ### heading markers cleanly
    const quoteMatch = line.match(/^>\s*(.+)$/);
    if (quoteMatch) {
      flushList(`list-q-${idx}`);
      const quoteBody = quoteMatch[1].replace(/^#{1,4}\s+/, '').trim();
      blocks.push(
        <div
          key={`q-${idx}`}
          className="px-3.5 py-2.5 rounded-r-xl border-l-2 border-indigo-400 bg-indigo-500/10 text-xs sm:text-sm text-indigo-100 leading-relaxed"
        >
          {renderRichInline(quoteBody)}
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
      const anchorId = headingToAnchorId(headingText);
      const anchorNorm = normalizeAnchorKey(headingText);
      blocks.push(
        <div
          id={anchorId}
          data-anchor-gh={anchorId}
          data-anchor-norm={anchorNorm}
          key={`h-${idx}`}
          className="pt-3 pb-1 border-b border-white/[0.08] flex items-center gap-2 scroll-mt-6"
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
      <CodeBlockView key="code-end" lang={codeLang} code={codeBuf.join('\n')} />
    );
  }

  return (
    <div data-study-content="true" className="space-y-2.5">
      {blocks}
    </div>
  );
};
