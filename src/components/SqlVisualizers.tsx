import React, { useMemo, useState } from 'react';
import {
  Database,
  KeyRound,
  Link2,
  Table2,
  ArrowRight,
  GitBranch,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface ParsedColumn {
  name: string;
  type: string;
  isPk: boolean;
  isFk: boolean;
}

interface ParsedTableSchema {
  name: string;
  columns: ParsedColumn[];
  rows: string[][];
}

interface TableRelation {
  fromTable: string;
  toTable: string;
  column: string;
}

function splitTopLevelCommas(str: string): string[] {
  const parts: string[] = [];
  let cur = '';
  let depth = 0;
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    const prev = i > 0 ? str[i - 1] : '';
    if (ch === "'" && !inDouble && prev !== '\\') {
      inSingle = !inSingle;
      cur += ch;
    } else if (ch === '"' && !inSingle && prev !== '\\') {
      inDouble = !inDouble;
      cur += ch;
    } else if (!inSingle && !inDouble) {
      if (ch === '(') depth++;
      else if (ch === ')' && depth > 0) depth--;
      if (ch === ',' && depth === 0) {
        parts.push(cur.trim());
        cur = '';
        continue;
      }
      cur += ch;
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

function extractBalancedParen(str: string, openIdx: number): { body: string; endIdx: number } | null {
  let depth = 0;
  let inSingle = false;
  for (let i = openIdx; i < str.length; i++) {
    const ch = str[i];
    const prev = i > 0 ? str[i - 1] : '';
    if (ch === "'" && prev !== '\\') inSingle = !inSingle;
    else if (!inSingle) {
      if (ch === '(') depth++;
      else if (ch === ')') {
        depth--;
        if (depth === 0) {
          return { body: str.slice(openIdx + 1, i), endIdx: i };
        }
      }
    }
  }
  return null;
}

function formatCellValue(raw: string): string {
  const t = raw.trim();
  if ((t.startsWith("'") && t.endsWith("'")) || (t.startsWith('"') && t.endsWith('"'))) {
    return t.slice(1, -1);
  }
  return t;
}

export function parseSqlSchemaAndData(sql: string): {
  tables: ParsedTableSchema[];
  relations: TableRelation[];
} {
  const cleaned = sql.replace(/--[^\n]*/g, '');
  const tableMap = new Map<string, ParsedTableSchema>();
  const tableOrder: string[] = [];

  // 1. Parse CREATE TABLE blocks
  const createRe = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?[`"']?([a-zA-Z0-9_]+)[`"']?\s*\(/gi;
  let m: RegExpExecArray | null;
  while ((m = createRe.exec(cleaned)) !== null) {
    const tName = m[1];
    const openIdx = m.index + m[0].length - 1;
    const paren = extractBalancedParen(cleaned, openIdx);
    if (!paren) continue;

    const defs = splitTopLevelCommas(paren.body);
    const cols: ParsedColumn[] = [];
    const pkCols = new Set<string>();
    const fkCols = new Set<string>();

    for (const def of defs) {
      const pkConstraint = def.match(/PRIMARY\s+KEY\s*\(([^)]+)\)/i);
      if (/^(?:PRIMARY\s+KEY|UNIQUE|KEY|INDEX|CONSTRAINT|FOREIGN\s+KEY)\b/i.test(def)) {
        if (pkConstraint) {
          pkConstraint[1]
            .split(',')
            .map((c) => c.replace(/[`"'\s]/g, '').toLowerCase())
            .forEach((c) => pkCols.add(c));
        }
        const fkMatch = def.match(/FOREIGN\s+KEY\s*\(([^)]+)\)/i);
        if (fkMatch) {
          fkMatch[1]
            .split(',')
            .map((c) => c.replace(/[`"'\s]/g, '').toLowerCase())
            .forEach((c) => fkCols.add(c));
        }
        continue;
      }

      const colMatch = def.match(/^[`"']?([a-zA-Z0-9_]+)[`"']?\s+([a-zA-Z0-9_]+(?:\([^)]*\))?)/);
      if (!colMatch) continue;
      const colName = colMatch[1];
      const colType = colMatch[2].toUpperCase();
      const isPk = /\bPRIMARY\s+KEY\b/i.test(def);
      const isFk = /\bREFERENCES\b/i.test(def);
      if (isPk) pkCols.add(colName.toLowerCase());
      if (isFk) fkCols.add(colName.toLowerCase());
      cols.push({ name: colName, type: colType, isPk, isFk });
    }

    for (const c of cols) {
      if (pkCols.has(c.name.toLowerCase())) c.isPk = true;
      if (fkCols.has(c.name.toLowerCase())) c.isFk = true;
    }

    if (!tableMap.has(tName.toLowerCase())) {
      tableMap.set(tName.toLowerCase(), { name: tName, columns: cols, rows: [] });
      tableOrder.push(tName.toLowerCase());
    }
  }

  // 2. Parse INSERT INTO ... VALUES (...) blocks
  const insertRe =
    /INSERT\s+INTO\s+[`"']?([a-zA-Z0-9_]+)[`"']?(?:\s*\([^)]*\))?\s*VALUES\s*([\s\S]*?);/gi;
  while ((m = insertRe.exec(cleaned)) !== null) {
    const tName = m[1];
    const tKey = tName.toLowerCase();
    const valuesBlob = m[2];
    let schema = tableMap.get(tKey);
    if (!schema) {
      schema = { name: tName, columns: [], rows: [] };
      tableMap.set(tKey, schema);
      tableOrder.push(tKey);
    }

    let idx = 0;
    while (idx < valuesBlob.length) {
      if (valuesBlob[idx] === '(') {
        const tuple = extractBalancedParen(valuesBlob, idx);
        if (!tuple) break;
        const cells = splitTopLevelCommas(tuple.body).map(formatCellValue);
        schema.rows.push(cells);
        idx = tuple.endIdx + 1;
      } else {
        idx++;
      }
    }
  }

  const tables = tableOrder.map((k) => tableMap.get(k)!).filter((t) => t.columns.length > 0 || t.rows.length > 0);

  // 3. Infer ER relationships when tables share a PK column name (e.g. customer_id / employee_id / product_id)
  const relations: TableRelation[] = [];
  const pkOwner = new Map<string, string>();
  for (const tbl of tables) {
    for (const col of tbl.columns) {
      if (col.isPk) {
        pkOwner.set(col.name.toLowerCase(), tbl.name);
      }
    }
  }
  for (const tbl of tables) {
    for (const col of tbl.columns) {
      const key = col.name.toLowerCase();
      const owner = pkOwner.get(key);
      if (owner && owner.toLowerCase() !== tbl.name.toLowerCase()) {
        col.isFk = true;
        relations.push({ fromTable: owner, toTable: tbl.name, column: col.name });
      }
    }
  }

  return { tables, relations };
}

export interface ExecutionStage {
  order: number;
  clause: string;
  detail: string;
  colorClass: string;
}

export function parseSqlExecutionStages(sql: string): ExecutionStage[] {
  const noComments = sql.replace(/--[^\n]*/g, ' ').replace(/\s+/g, ' ').trim();
  if (!/^(?:WITH|SELECT)\b/i.test(noComments)) return [];
  // Ignore syntax templates with placeholders like "column" / "table_A"
  if (/\btable_A\b|\bfunction_name\b/i.test(noComments)) return [];

  const stages: ExecutionStage[] = [];
  let step = 1;

  const cteMatch = noComments.match(/\bWITH\s+(?:RECURSIVE\s+)?([a-zA-Z0-9_]+)\s+AS\b/i);
  if (cteMatch) {
    stages.push({
      order: step++,
      clause: 'WITH CTE',
      detail: cteMatch[1],
      colorClass: 'border-purple-400/40 bg-purple-500/15 text-purple-200',
    });
  }

  const fromMatch = noComments.match(/\bFROM\s+([a-zA-Z0-9_]+(?:\s+[a-zA-Z0-9_]+)?)/i);
  const joinMatches = [...noComments.matchAll(/\b((?:INNER|LEFT|RIGHT|CROSS|FULL)?\s*JOIN)\s+([a-zA-Z0-9_]+(?:\s+[a-zA-Z0-9_]+)?)/gi)];
  if (fromMatch) {
    const joinText =
      joinMatches.length > 0
        ? ` + ${joinMatches.map((j) => `${j[1].trim()} ${j[2].split(' ')[0]}`).join(', ')}`
        : '';
    stages.push({
      order: step++,
      clause: joinMatches.length > 0 ? 'FROM & JOIN' : 'FROM',
      detail: `${fromMatch[1].split(' ')[0]}${joinText}`,
      colorClass: 'border-sky-400/40 bg-sky-500/15 text-sky-200',
    });
  }

  const whereMatch = noComments.match(/\bWHERE\s+(.+?)(?=\b(?:GROUP BY|HAVING|ORDER BY|LIMIT|UNION|;|$))/i);
  if (whereMatch) {
    const d = whereMatch[1].trim();
    stages.push({
      order: step++,
      clause: 'WHERE',
      detail: d.length > 42 ? `${d.slice(0, 40)}…` : d,
      colorClass: 'border-amber-400/40 bg-amber-500/15 text-amber-200',
    });
  }

  const groupMatch = noComments.match(/\bGROUP BY\s+(.+?)(?=\b(?:HAVING|ORDER BY|LIMIT|UNION|;|$))/i);
  if (groupMatch) {
    stages.push({
      order: step++,
      clause: 'GROUP BY',
      detail: groupMatch[1].trim(),
      colorClass: 'border-indigo-400/40 bg-indigo-500/15 text-indigo-200',
    });
  }

  const havingMatch = noComments.match(/\bHAVING\s+(.+?)(?=\b(?:ORDER BY|LIMIT|UNION|;|$))/i);
  if (havingMatch) {
    const d = havingMatch[1].trim();
    stages.push({
      order: step++,
      clause: 'HAVING',
      detail: d.length > 36 ? `${d.slice(0, 34)}…` : d,
      colorClass: 'border-rose-400/40 bg-rose-500/15 text-rose-200',
    });
  }

  const overMatch = noComments.match(/\b(ROW_NUMBER|RANK|DENSE_RANK|SUM|AVG|COUNT|LAG|LEAD|FIRST_VALUE)\s*\([^)]*\)\s*OVER\s*\(([^)]*)\)/i);
  if (overMatch) {
    const inside = overMatch[2].trim();
    stages.push({
      order: step++,
      clause: `WINDOW (${overMatch[1].toUpperCase()})`,
      detail: inside.length > 40 ? `${inside.slice(0, 38)}…` : inside || 'Full window',
      colorClass: 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200',
    });
  }

  const selectMatch = noComments.match(/\bSELECT\s+(DISTINCT\s+)?(.+?)\s+\bFROM\b/i);
  if (selectMatch) {
    const sel = `${selectMatch[1] || ''}${selectMatch[2]}`.trim();
    stages.push({
      order: step++,
      clause: 'SELECT',
      detail: sel.length > 42 ? `${sel.slice(0, 40)}…` : sel,
      colorClass: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200',
    });
  }

  const orderMatch = noComments.match(/\bORDER BY\s+(.+?)(?=\b(?:LIMIT|;|$))/i);
  if (orderMatch) {
    stages.push({
      order: step++,
      clause: 'ORDER BY',
      detail: orderMatch[1].trim(),
      colorClass: 'border-slate-400/40 bg-white/[0.06] text-slate-200',
    });
  }

  return stages.length >= 2 ? stages : [];
}

export const SqlSchemaVisualizer: React.FC<{ sql: string }> = ({ sql }) => {
  const { tables, relations } = useMemo(() => parseSqlSchemaAndData(sql), [sql]);
  const [expanded, setExpanded] = useState(true);

  if (tables.length === 0) return null;

  return (
    <div className="border-t border-white/10 bg-[#080d1a]/90 p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-sky-300">
          <Database className="w-3.5 h-3.5" />
          <span>
            VISUAL SCHEMA &amp; SAMPLE TABLES ({tables.length}{' '}
            {tables.length === 1 ? 'Table' : 'Tables'}) ·{' '}
            <span className="font-normal text-slate-400">
              PK = Primary Key, FK = Foreign Key
            </span>
          </span>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="text-[11px] font-mono text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
        >
          <span>{expanded ? 'Collapse' : 'Expand'}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {expanded && (
        <div className="space-y-4">
          {/* ER Table Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {tables.map((tbl) => (
              <div
                key={tbl.name}
                className="rounded-xl border border-sky-400/25 bg-[#0b1326] overflow-hidden"
              >
                <div className="px-3 py-2 border-b border-white/10 bg-sky-500/10 flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-sky-200 flex items-center gap-1.5">
                    <Table2 className="w-3.5 h-3.5 text-sky-400" />
                    {tbl.name}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {tbl.rows.length > 0 ? `${tbl.rows.length} rows` : `${tbl.columns.length} cols`}
                  </span>
                </div>

                {tbl.columns.length > 0 && (
                  <div className="divide-y divide-white/[0.05] text-[11px] font-mono">
                    {tbl.columns.map((col) => (
                      <div
                        key={col.name}
                        className="px-3 py-1.5 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          {col.isPk && (
                            <span
                              title="Primary Key"
                              className="px-1 py-0.2 rounded bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[9px] font-bold inline-flex items-center gap-0.5"
                            >
                              <KeyRound className="w-2.5 h-2.5" />
                              PK
                            </span>
                          )}
                          {col.isFk && (
                            <span
                              title="Foreign Key"
                              className="px-1 py-0.2 rounded bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-[9px] font-bold"
                            >
                              FK
                            </span>
                          )}
                          <span className="text-slate-100 truncate">{col.name}</span>
                        </div>
                        <span className="text-slate-400 shrink-0 text-[10px]">{col.type}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Foreign Key / Shared Key Relationships Diagram Bar */}
          {relations.length > 0 && (
            <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/[0.06] px-3.5 py-2.5 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono text-[10px] uppercase tracking-wider text-cyan-300 flex items-center gap-1 mr-1">
                <Link2 className="w-3.5 h-3.5" />
                Relations:
              </span>
              {relations.map((rel, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0b1326] border border-white/10 font-mono text-[11px] text-slate-200"
                >
                  <span className="text-amber-300">{rel.fromTable}</span>
                  <ArrowRight className="w-3 h-3 text-cyan-400" />
                  <span className="text-sky-300">{rel.toTable}</span>
                  <span className="text-slate-400">({rel.column})</span>
                </span>
              ))}
            </div>
          )}

          {/* Sample Data Tables rendered directly from INSERT INTO */}
          {tables.some((t) => t.rows.length > 0) && (
            <div className="space-y-3">
              {tables
                .filter((t) => t.rows.length > 0)
                .map((tbl) => (
                  <div
                    key={`${tbl.name}-rows`}
                    className="rounded-xl border border-white/10 bg-[#060a14] overflow-x-auto"
                  >
                    <div className="px-3 py-1.5 border-b border-white/[0.08] bg-white/[0.03] text-[10px] font-mono uppercase tracking-wider text-emerald-300">
                      Sample Input · {tbl.name} ({tbl.rows.length} rows)
                    </div>
                    <table className="w-full text-left border-collapse text-xs font-mono">
                      {tbl.columns.length > 0 && (
                        <thead>
                          <tr className="border-b border-white/10 bg-white/[0.02] text-[10px] text-slate-400">
                            {tbl.columns.map((c) => (
                              <th key={c.name} className="py-1.5 px-3 font-semibold">
                                {c.name}
                              </th>
                            ))}
                          </tr>
                        </thead>
                      )}
                      <tbody className="divide-y divide-white/[0.05]">
                        {tbl.rows.slice(0, 12).map((row, ri) => (
                          <tr key={ri} className="hover:bg-white/[0.03]">
                            {row.map((cell, ci) => (
                              <td
                                key={ci}
                                className={`py-1.5 px-3 whitespace-nowrap ${
                                  cell.toUpperCase() === 'NULL'
                                    ? 'text-slate-500 italic'
                                    : 'text-slate-200'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {tbl.rows.length > 12 && (
                      <div className="px-3 py-1.5 text-[10px] font-mono text-slate-500 border-t border-white/[0.05]">
                        Showing first 12 of {tbl.rows.length} rows
                      </div>
                    )}
                  </div>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const SqlQueryFlowDiagram: React.FC<{ sql: string }> = ({ sql }) => {
  const stages = useMemo(() => parseSqlExecutionStages(sql), [sql]);
  if (stages.length === 0) return null;

  return (
    <div className="border-t border-white/10 bg-[#080d1a]/80 px-4 py-3 space-y-2">
      <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-cyan-300">
        <GitBranch className="w-3 h-3" />
        <span>Query Execution Flow</span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {stages.map((st, idx) => (
          <React.Fragment key={st.order}>
            <div className={`px-2.5 py-1.5 rounded-xl border text-[11px] ${st.colorClass}`}>
              <div className="font-mono font-bold text-[10px] opacity-85">
                {st.order}. {st.clause}
              </div>
              <div className="font-mono text-[11px] text-white/90 mt-0.5">{st.detail}</div>
            </div>
            {idx < stages.length - 1 && (
              <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
