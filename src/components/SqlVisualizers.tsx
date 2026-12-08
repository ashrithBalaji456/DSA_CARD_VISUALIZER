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

export interface SqlQueryFlow {
  queryIndex: number;
  stages: ExecutionStage[];
}

function splitTopLevelStatements(sql: string): string[] {
  const cleaned = sql
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/--[^\n]*/g, ' ')
    .trim();
  const stmts: string[] = [];
  let cur = '';
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inTick = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const prev = i > 0 ? cleaned[i - 1] : '';
    if (ch === "'" && !inDouble && !inTick && prev !== '\\') {
      inSingle = !inSingle;
      cur += ch;
    } else if (ch === '"' && !inSingle && !inTick && prev !== '\\') {
      inDouble = !inDouble;
      cur += ch;
    } else if (ch === '`' && !inSingle && !inDouble) {
      inTick = !inTick;
      cur += ch;
    } else if (!inSingle && !inDouble && !inTick) {
      if (ch === '(') depth++;
      else if (ch === ')' && depth > 0) depth--;
      if (ch === ';' && depth === 0) {
        const s = cur.replace(/\s+/g, ' ').trim();
        if (s) stmts.push(s);
        cur = '';
        continue;
      }
      cur += ch;
    } else {
      cur += ch;
    }
  }
  const tail = cur.replace(/\s+/g, ' ').trim();
  if (tail) stmts.push(tail);
  return stmts;
}

function truncateFlowDetail(text: string, max = 46): string {
  const t = text.replace(/\s+/g, ' ').trim();
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

function extractBalancedSqlParen(
  str: string,
  openIdx: number,
): { body: string; endIdx: number } | null {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inTick = false;
  for (let i = openIdx; i < str.length; i++) {
    const ch = str[i];
    const prev = i > 0 ? str[i - 1] : '';
    if (ch === "'" && !inDouble && !inTick && prev !== '\\') inSingle = !inSingle;
    else if (ch === '"' && !inSingle && !inTick && prev !== '\\') inDouble = !inDouble;
    else if (ch === '`' && !inSingle && !inDouble) inTick = !inTick;
    else if (!inSingle && !inDouble && !inTick) {
      if (ch === '(') depth++;
      else if (ch === ')') {
        depth--;
        if (depth === 0) return { body: str.slice(openIdx + 1, i), endIdx: i };
      }
    }
  }
  return null;
}

function extractSubqueries(text: string): string[] {
  const subs: string[] = [];
  let i = 0;
  let inSingle = false;
  let inDouble = false;
  while (i < text.length) {
    const ch = text[i];
    const prev = i > 0 ? text[i - 1] : '';
    if (ch === "'" && !inDouble && prev !== '\\') {
      inSingle = !inSingle;
      i++;
      continue;
    }
    if (ch === '"' && !inSingle && prev !== '\\') {
      inDouble = !inDouble;
      i++;
      continue;
    }
    if (!inSingle && !inDouble && ch === '(') {
      const bal = extractBalancedSqlParen(text, i);
      if (bal && /^\s*(?:WITH|SELECT)\b/i.test(bal.body)) {
        subs.push(bal.body.trim());
        i = bal.endIdx + 1;
        continue;
      }
    }
    i++;
  }
  return subs;
}

function collapseSubqueriesForDisplay(text: string): string {
  let out = '';
  let i = 0;
  let inSingle = false;
  let inDouble = false;
  while (i < text.length) {
    const ch = text[i];
    const prev = i > 0 ? text[i - 1] : '';
    if (ch === "'" && !inDouble && prev !== '\\') {
      inSingle = !inSingle;
      out += ch;
      i++;
      continue;
    }
    if (ch === '"' && !inSingle && prev !== '\\') {
      inDouble = !inDouble;
      out += ch;
      i++;
      continue;
    }
    if (!inSingle && !inDouble && ch === '(') {
      const bal = extractBalancedSqlParen(text, i);
      if (bal && /^\s*(?:WITH|SELECT)\b/i.test(bal.body)) {
        out += '(subquery)';
        i = bal.endIdx + 1;
        continue;
      }
    }
    out += ch;
    i++;
  }
  return out.replace(/\s+/g, ' ').trim();
}

const TOP_CLAUSE_RE =
  /^(SELECT|FROM|WHERE|GROUP\s+BY|HAVING|WINDOW|ORDER\s+BY|LIMIT|UNION\s+ALL|UNION|INTERSECT|EXCEPT)\b/i;

function findTopLevelClauses(sql: string): { kw: string; index: number; endOfKw: number }[] {
  const hits: { kw: string; index: number; endOfKw: number }[] = [];
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inTick = false;

  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    const prev = i > 0 ? sql[i - 1] : '';
    if (ch === "'" && !inDouble && !inTick && prev !== '\\') {
      inSingle = !inSingle;
      continue;
    }
    if (ch === '"' && !inSingle && !inTick && prev !== '\\') {
      inDouble = !inDouble;
      continue;
    }
    if (ch === '`' && !inSingle && !inDouble) {
      inTick = !inTick;
      continue;
    }
    if (inSingle || inDouble || inTick) continue;

    if (ch === '(') {
      depth++;
      continue;
    }
    if (ch === ')') {
      if (depth > 0) depth--;
      continue;
    }
    if (depth !== 0) continue;

    if (i === 0 || !/[a-zA-Z0-9_]/.test(prev)) {
      const m = sql.slice(i).match(TOP_CLAUSE_RE);
      if (m) {
        const kw = m[1].toUpperCase().replace(/\s+/g, ' ');
        hits.push({ kw, index: i, endOfKw: i + m[0].length });
        i += m[0].length - 1;
      }
    }
  }
  return hits;
}

function summarizeFromClause(fromBody: string): { hasJoin: boolean; detail: string } {
  const cleanFrom = collapseSubqueriesForDisplay(fromBody);
  const firstJoinIdx = cleanFrom.search(
    /\b(?:(?:INNER|LEFT(?:\s+OUTER)?|RIGHT(?:\s+OUTER)?|FULL(?:\s+OUTER)?|CROSS)\s+)?JOIN\b/i,
  );
  const basePart = (firstJoinIdx === -1 ? cleanFrom : cleanFrom.slice(0, firstJoinIdx)).trim();
  const baseTables = basePart
    .split(',')
    .map((s) => s.trim().split(/\s+/)[0])
    .filter(Boolean)
    .join(', ');
  const joinRe =
    /\b((?:INNER|LEFT(?:\s+OUTER)?|RIGHT(?:\s+OUTER)?|FULL(?:\s+OUTER)?|CROSS)?\s*JOIN)\s+(\([^)]+\)|[a-zA-Z0-9_.`]+)/gi;
  const joins: string[] = [];
  let jm: RegExpExecArray | null;
  while ((jm = joinRe.exec(cleanFrom)) !== null) {
    joins.push(`${jm[1].replace(/\s+/g, ' ').trim().toUpperCase()} ${jm[2]}`);
  }
  return {
    hasJoin: joins.length > 0,
    detail: joins.length > 0 ? `${baseTables} + ${joins.join(', ')}` : baseTables || cleanFrom,
  };
}

function findWindowExprs(text: string): { fn: string; spec: string }[] {
  const re =
    /\b(ROW_NUMBER|RANK|DENSE_RANK|NTILE|SUM|AVG|COUNT|MIN|MAX|LAG|LEAD|FIRST_VALUE|LAST_VALUE)\s*\(/gi;
  const found: { fn: string; spec: string }[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const p1 = extractBalancedSqlParen(text, m.index + m[0].length - 1);
    if (!p1) continue;
    const after = text.slice(p1.endIdx + 1);
    const overM = after.match(/^\s*OVER\s*\(/i);
    if (overM) {
      const p2 = extractBalancedSqlParen(text, p1.endIdx + 1 + overM[0].length - 1);
      if (p2) {
        found.push({ fn: m[1].toUpperCase(), spec: p2.body.trim() });
      }
    }
  }
  return found;
}

function parseWithCtes(stmt: string): { ctes: { name: string; body: string }[]; mainQuery: string } {
  const afterWith = stmt.replace(/^WITH\s+(?:RECURSIVE\s+)?/i, '');
  let idx = stmt.length - afterWith.length;
  const ctes: { name: string; body: string }[] = [];

  while (idx < stmt.length) {
    const rest = stmt.slice(idx);
    const m = rest.match(/^\s*([a-zA-Z0-9_`]+)(?:\s*\([^)]*\))?\s+AS\s*\(/i);
    if (!m) break;
    const openIdx = idx + m[0].length - 1;
    const paren = extractBalancedSqlParen(stmt, openIdx);
    if (!paren) break;
    ctes.push({ name: m[1], body: paren.body.trim() });
    idx = paren.endIdx + 1;
    while (idx < stmt.length && /\s/.test(stmt[idx])) idx++;
    if (stmt[idx] === ',') idx++;
    else break;
  }

  return { ctes, mainQuery: stmt.slice(idx).trim() };
}

type RawStage = Omit<ExecutionStage, 'order'>;

function buildRawStages(stmt: string, scopeLabel = '', depth = 0): RawStage[] {
  const s = stmt
    .replace(/^EXPLAIN\s+(?:ANALYZE\s+)?/i, '')
    .replace(/;+\s*$/, '')
    .trim();
  if (!s) return [];
  const stages: RawStage[] = [];

  // 1. CTEs (WITH ... AS (...))
  if (/^WITH\b/i.test(s)) {
    const { ctes, mainQuery } = parseWithCtes(s);
    if (ctes.length === 1 && depth === 0) {
      stages.push(...buildRawStages(ctes[0].body, `CTE (${ctes[0].name})`, depth + 1));
    } else {
      for (const cte of ctes) {
        const inner = buildRawStages(cte.body, '', depth + 1);
        const summary =
          inner.map((x) => `${x.clause}: ${x.detail}`).join(' → ') || truncateFlowDetail(cte.body, 56);
        stages.push({
          clause: `CTE (${cte.name})`,
          detail: truncateFlowDetail(summary, 76),
          colorClass: 'border-purple-400/40 bg-purple-500/15 text-purple-200',
        });
      }
    }
    if (mainQuery) {
      stages.push(
        ...buildRawStages(mainQuery, ctes.length > 0 && !scopeLabel ? 'OUTER' : scopeLabel, depth),
      );
    }
    return stages;
  }

  // 2. DELETE statements
  if (/^DELETE\b/i.test(s)) {
    const hits = findTopLevelClauses(s);
    const fromHit = hits.find((h) => h.kw === 'FROM');
    if (fromHit) {
      const fromEnd = hits.find((h) => h.index > fromHit.index)?.index ?? s.length;
      const f = summarizeFromClause(s.slice(fromHit.endOfKw, fromEnd));
      stages.push({
        clause: f.hasJoin ? 'FROM & JOIN' : 'FROM',
        detail: truncateFlowDetail(f.detail),
        colorClass: 'border-sky-400/40 bg-sky-500/15 text-sky-200',
      });
    }
    const whereHit = hits.find((h) => h.kw === 'WHERE');
    if (whereHit) {
      const wEnd = hits.find((h) => h.index > whereHit.index)?.index ?? s.length;
      const wBody = s.slice(whereHit.endOfKw, wEnd).trim();
      if (depth === 0) {
        for (const sub of extractSubqueries(wBody).slice(0, 1)) {
          stages.push(...buildRawStages(sub, 'SUBQUERY', depth + 1));
        }
      }
      stages.push({
        clause: 'WHERE',
        detail: truncateFlowDetail(collapseSubqueriesForDisplay(wBody)),
        colorClass: 'border-amber-400/40 bg-amber-500/15 text-amber-200',
      });
    }
    stages.push({
      clause: 'DELETE',
      detail: 'Remove matched rows',
      colorClass: 'border-rose-400/40 bg-rose-500/15 text-rose-200',
    });
    return stages;
  }

  // 3. UPDATE statements
  const updM = s.match(/^UPDATE\s+(.+?)\s+SET\s+(.+)/i);
  if (updM) {
    const f = summarizeFromClause(updM[1]);
    stages.push({
      clause: f.hasJoin ? 'TARGET & JOIN' : 'TARGET',
      detail: truncateFlowDetail(f.detail),
      colorClass: 'border-sky-400/40 bg-sky-500/15 text-sky-200',
    });
    const setHits = findTopLevelClauses(updM[2]);
    const whereHit = setHits.find((h) => h.kw === 'WHERE');
    const setBody = whereHit ? updM[2].slice(0, whereHit.index).trim() : updM[2].trim();
    if (whereHit) {
      const wEnd = setHits.find((h) => h.index > whereHit.index)?.index ?? updM[2].length;
      const wBody = updM[2].slice(whereHit.endOfKw, wEnd).trim();
      if (depth === 0) {
        for (const sub of extractSubqueries(wBody).slice(0, 1)) {
          stages.push(...buildRawStages(sub, 'SUBQUERY', depth + 1));
        }
      }
      stages.push({
        clause: 'WHERE',
        detail: truncateFlowDetail(collapseSubqueriesForDisplay(wBody)),
        colorClass: 'border-amber-400/40 bg-amber-500/15 text-amber-200',
      });
    }
    stages.push({
      clause: 'SET',
      detail: truncateFlowDetail(collapseSubqueriesForDisplay(setBody)),
      colorClass: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200',
    });
    return stages;
  }

  // 4. Set operations (UNION / INTERSECT / EXCEPT)
  const hits = findTopLevelClauses(s);
  const setOps = hits.filter((h) => /^(UNION|UNION ALL|INTERSECT|EXCEPT)$/.test(h.kw));
  if (setOps.length > 0 && depth === 0) {
    let prevIdx = 0;
    for (const op of setOps) {
      const branch = s.slice(prevIdx, op.index).trim();
      stages.push(...buildRawStages(branch, scopeLabel, depth + 1));
      stages.push({
        clause: op.kw,
        detail: 'Combine result sets',
        colorClass: 'border-teal-400/40 bg-teal-500/15 text-teal-200',
      });
      prevIdx = op.endOfKw;
    }
    const tail = s.slice(prevIdx).trim();
    const tailHits = findTopLevelClauses(tail);
    const tailOrder = tailHits.find((h) => h.kw === 'ORDER BY');
    const tailLimit = tailHits.find((h) => h.kw === 'LIMIT');
    const branchCut = tailOrder?.index ?? tailLimit?.index ?? tail.length;
    stages.push(...buildRawStages(tail.slice(0, branchCut).trim(), scopeLabel, depth + 1));
    if (tailOrder) {
      const end = tailLimit?.index ?? tail.length;
      stages.push({
        clause: 'ORDER BY',
        detail: truncateFlowDetail(tail.slice(tailOrder.endOfKw, end)),
        colorClass: 'border-slate-400/40 bg-white/[0.06] text-slate-200',
      });
    }
    if (tailLimit) {
      stages.push({
        clause: 'LIMIT',
        detail: truncateFlowDetail(tail.slice(tailLimit.endOfKw)),
        colorClass: 'border-slate-400/40 bg-white/[0.06] text-slate-200',
      });
    }
    return stages;
  }

  if (hits.length === 0) return [];

  const getBody = (kw: string): string | null => {
    const idx = hits.findIndex((h) => h.kw === kw);
    if (idx === -1) return null;
    const start = hits[idx].endOfKw;
    const end = idx + 1 < hits.length ? hits[idx + 1].index : s.length;
    return s.slice(start, end).trim();
  };

  const selectBody = getBody('SELECT');
  const fromBody = getBody('FROM');
  const whereBody = getBody('WHERE');
  const groupBody = getBody('GROUP BY');
  const havingBody = getBody('HAVING');
  const windowBody = getBody('WINDOW');
  const orderBody = getBody('ORDER BY');
  const limitBody = getBody('LIMIT');

  const fromSubs = fromBody ? extractSubqueries(fromBody) : [];
  const whereSubs = whereBody ? extractSubqueries(whereBody) : [];
  const havingSubs = havingBody ? extractSubqueries(havingBody) : [];
  const selectSubs = selectBody ? extractSubqueries(selectBody) : [];

  const hasNested =
    depth === 0 && fromSubs.length + whereSubs.length + havingSubs.length + selectSubs.length > 0;
  const pfx = scopeLabel ? `${scopeLabel} ` : hasNested ? 'OUTER ' : '';
  const isSubScope = scopeLabel.startsWith('SUBQUERY');

  if (depth === 0) {
    for (const sub of fromSubs.slice(0, 1)) {
      stages.push(...buildRawStages(sub, 'SUBQUERY', depth + 1));
    }
    for (const sub of whereSubs.slice(0, 1)) {
      stages.push(...buildRawStages(sub, 'SUBQUERY', depth + 1));
    }
    for (const sub of havingSubs.slice(0, 1)) {
      stages.push(...buildRawStages(sub, 'SUBQUERY', depth + 1));
    }
  }

  if (fromBody) {
    const f = summarizeFromClause(fromBody);
    stages.push({
      clause: `${pfx}${f.hasJoin ? 'FROM & JOIN' : 'FROM'}`,
      detail: truncateFlowDetail(f.detail),
      colorClass: isSubScope
        ? 'border-violet-400/40 bg-violet-500/15 text-violet-200'
        : 'border-sky-400/40 bg-sky-500/15 text-sky-200',
    });
  }

  if (whereBody) {
    stages.push({
      clause: `${pfx}WHERE`,
      detail: truncateFlowDetail(collapseSubqueriesForDisplay(whereBody)),
      colorClass: 'border-amber-400/40 bg-amber-500/15 text-amber-200',
    });
  }

  if (groupBody) {
    stages.push({
      clause: `${pfx}GROUP BY`,
      detail: truncateFlowDetail(groupBody),
      colorClass: 'border-indigo-400/40 bg-indigo-500/15 text-indigo-200',
    });
  }

  if (havingBody) {
    stages.push({
      clause: `${pfx}HAVING`,
      detail: truncateFlowDetail(collapseSubqueriesForDisplay(havingBody)),
      colorClass: 'border-rose-400/40 bg-rose-500/15 text-rose-200',
    });
  }

  if (selectBody || orderBody || windowBody) {
    const wins = findWindowExprs(`${selectBody || ''} ${orderBody || ''}`);
    if (wins.length > 0) {
      const w = wins[0];
      stages.push({
        clause: `${pfx}WINDOW (${w.fn})`,
        detail: truncateFlowDetail(w.spec || 'Full window'),
        colorClass: 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200',
      });
    } else if (windowBody) {
      stages.push({
        clause: `${pfx}WINDOW`,
        detail: truncateFlowDetail(windowBody),
        colorClass: 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200',
      });
    }
  }

  if (depth === 0 && selectSubs.length > 0) {
    for (const sub of selectSubs.slice(0, 1)) {
      stages.push(...buildRawStages(sub, 'SUBQUERY', depth + 1));
    }
  }

  if (selectBody) {
    const distinctM = selectBody.match(/^DISTINCT\s+(.+)/i);
    const selExpr = collapseSubqueriesForDisplay(distinctM ? distinctM[1] : selectBody);
    stages.push({
      clause: `${pfx}${distinctM ? 'SELECT DISTINCT' : 'SELECT'}`,
      detail: truncateFlowDetail(selExpr),
      colorClass: isSubScope
        ? 'border-violet-400/40 bg-violet-500/15 text-violet-200'
        : 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200',
    });
  }

  if (orderBody) {
    stages.push({
      clause: `${pfx}ORDER BY`,
      detail: truncateFlowDetail(orderBody),
      colorClass: 'border-slate-400/40 bg-white/[0.06] text-slate-200',
    });
  }

  if (limitBody) {
    stages.push({
      clause: `${pfx}LIMIT`,
      detail: truncateFlowDetail(limitBody),
      colorClass: 'border-slate-400/40 bg-white/[0.06] text-slate-200',
    });
  }

  return stages;
}

export function parseSqlExecutionFlows(sql: string): SqlQueryFlow[] {
  // Ignore syntax templates with placeholders like "column" / "table_A"
  if (/\btable_A\b|\bfunction_name\b/i.test(sql)) return [];

  const stmts = splitTopLevelStatements(sql);
  const flows: SqlQueryFlow[] = [];
  for (const raw of stmts) {
    const stripped = raw.replace(/^EXPLAIN\s+(?:ANALYZE\s+)?/i, '').trim();
    if (!/^(?:WITH|SELECT|UPDATE|DELETE)\b/i.test(stripped)) continue;
    const rawStages = buildRawStages(raw);
    if (rawStages.length < 2) continue;
    flows.push({
      queryIndex: flows.length + 1,
      stages: rawStages.map((st, idx) => ({ ...st, order: idx + 1 })),
    });
    if (flows.length >= 3) break;
  }
  return flows;
}

export function parseSqlExecutionStages(sql: string): ExecutionStage[] {
  const flows = parseSqlExecutionFlows(sql);
  return flows[0]?.stages || [];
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
  const flows = useMemo(() => parseSqlExecutionFlows(sql), [sql]);
  if (flows.length === 0) return null;

  return (
    <div className="border-t border-white/10 bg-[#080d1a]/80 px-4 py-3 space-y-2.5">
      <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-cyan-300">
        <GitBranch className="w-3 h-3" />
        <span>
          Query Execution Flow{flows.length > 1 ? ` (${flows.length} Queries)` : ''}
        </span>
      </div>
      <div className="space-y-2.5">
        {flows.map((flow) => (
          <div key={flow.queryIndex} className="space-y-1.5">
            {flows.length > 1 && (
              <div className="text-[10px] font-mono text-slate-400">
                Query {flow.queryIndex}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              {flow.stages.map((st, idx) => (
                <React.Fragment key={`${flow.queryIndex}-${st.order}`}>
                  <div className={`px-2.5 py-1.5 rounded-xl border text-[11px] ${st.colorClass}`}>
                    <div className="font-mono font-bold text-[10px] opacity-85">
                      {st.order}. {st.clause}
                    </div>
                    <div className="font-mono text-[11px] text-white/90 mt-0.5">{st.detail}</div>
                  </div>
                  {idx < flow.stages.length - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
