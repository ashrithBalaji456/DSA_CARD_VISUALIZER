import type { AptitudeQuestion } from '../data/aptitudeIndex';

export const APTITUDE_COMPANY_TOPICS = [
  'All Topics',
  'Number System & HCF/LCM',
  'Percentages, Profit & Loss',
  'Ratio, Averages & Ages',
  'Time, Speed & Distance',
  'Time, Work & Pipes',
  'Probability & P&C',
  'Logical Reasoning & Series',
  'Verbal Ability & Grammar',
  'Geometry, Mensuration & Algebra',
  'Technical (CS & Coding)',
  'General Aptitude',
] as const;

export type AptitudeCompanyTopicFilter = (typeof APTITUDE_COMPANY_TOPICS)[number];

/**
 * Classifies a company Q&A into an aptitude topic using deterministic keyword matching.
 */
export function classifyCompanyQuestionTopic(q: AptitudeQuestion): Exclude<AptitudeCompanyTopicFilter, 'All Topics'> {
  if (q.section === 'technical') {
    return 'Technical (CS & Coding)';
  }

  const text = `${q.question} ${q.answer}`.toLowerCase();

  if (/\b(?:printf|scanf|int\s+main|#include|pointer|malloc|array|compiler|sql|dbms|tcp|udp|osi|http|multiplexer|flip[- ]?flop|stack|queue|binary\s+equivalent|recursion|linked\s+list)\b/.test(text)) {
    return 'Technical (CS & Coding)';
  }
  if (/\b(?:probability|dice|coin|coins|cards|permutation|combination|arrange|arrangements|ways\s+can|committee|select\s+\d|digit\s+number)\b/.test(text)) {
    return 'Probability & P&C';
  }
  if (/\b(?:speed|train|trains|kmph|km\/hr|m\/s|boat|stream|upstream|downstream|distance|car|race|metres?\s+ahead|relative\s+speed|average\s+speed)\b/.test(text)) {
    return 'Time, Speed & Distance';
  }
  if (/\b(?:pipe|pipes|cistern|tank|fill|empty|tap|work\s+alone|complete\s+(?:a|the)\s+work|men\s+can\s+do|wages|days\s+together|finish\s+(?:a|the)\s+work)\b/.test(text)) {
    return 'Time, Work & Pipes';
  }
  if (/\b(?:profit|loss|cost\s+price|selling\s+price|marked\s+price|discount|simple\s+interest|compound\s+interest|c\.i\.|s\.i\.|principal|annum|percent|%)\b/.test(text)) {
    return 'Percentages, Profit & Loss';
  }
  if (/\b(?:ratio|proportion|average|mean|age|ages|years\s+ago|present\s+age|grandfather|son|father|daughter|mixture|alligation|litre|milk|water)\b/.test(text)) {
    return 'Ratio, Averages & Ages';
  }
  if (/\b(?:hcf|lcm|gcd|remainder|divisible|unit\s+digit|factorial|prime|trailing\s+zero|natural\s+number|consecutive\s+number|digit)\b/.test(text)) {
    return 'Number System & HCF/LCM';
  }
  if (/\b(?:missing\s+number|series|next\s+number|odd\s+one\s+out|blood\s+relation|brother|sister|uncle|aunt|direction|north|south|east|west|sitting|circular\s+table|syllogism|coding|decoding|clock|angle|calendar|day\s+of\s+(?:the\s+)?week)\b/.test(text)) {
    return 'Logical Reasoning & Series';
  }
  if (/\b(?:synonym|antonym|grammar|sentence|spotting|error|passive|active|speech|blank|passage|paragraph|vocabulary|idiom|preposition|tense|noun|verb|adjective|adverb|weakens|strengthens|inferred|argument)\b/.test(text)) {
    return 'Verbal Ability & Grammar';
  }
  if (/\b(?:area|perimeter|volume|cylinder|cone|sphere|cube|cuboid|trapezium|rectangle|square|triangle|circle|radius|diameter|polygon|equation|roots|quadratic|logarithm)\b/.test(text)) {
    return 'Geometry, Mensuration & Algebra';
  }
  return 'General Aptitude';
}

function createRng(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fisherYates<T>(arr: T[], rand: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Shuffles questions grouped by topic (shuffling both topic blocks and questions inside each topic).
 * When filtering to a single topic, this shuffles all questions in that topic directly.
 */
export function shuffleByTopic<T>(
  items: T[],
  getTopic: (item: T) => string,
  seed: number
): T[] {
  if (items.length <= 1) return items;
  const rand = createRng(seed);
  const buckets = new Map<string, T[]>();
  for (const item of items) {
    const topic = getTopic(item) || 'General';
    const list = buckets.get(topic);
    if (list) list.push(item);
    else buckets.set(topic, [item]);
  }
  const shuffledTopicKeys = fisherYates([...buckets.keys()], rand);
  const out: T[] = [];
  for (const k of shuffledTopicKeys) {
    const shuffledBucket = fisherYates(buckets.get(k) || [], rand);
    out.push(...shuffledBucket);
  }
  return out;
}
