import type { AptitudeQuestion } from '../data/aptitudeIndex';

export const APTITUDE_COMPANY_TOPICS = [
  'All Topics',
  'Calendars & Clocks',
  'Number System & HCF/LCM',
  'Percentages',
  'Profit, Loss & Discount',
  'Simple & Compound Interest',
  'Ratio & Proportion',
  'Averages',
  'Ages',
  'Mixtures & Alligation',
  'Time & Work',
  'Pipes & Cisterns',
  'Time, Speed & Distance',
  'Boats & Streams',
  'Permutation & Combination',
  'Probability',
  'Geometry, Mensuration & Algebra',
  'Number Series & Progressions',
  'Blood Relations & Direction Sense',
  'Coding-Decoding, Syllogism & Puzzles',
  'Verbal Ability & Grammar',
  'Technical (CS & Coding)',
  'General Aptitude',
] as const;

export type AptitudeCompanyTopicFilter = (typeof APTITUDE_COMPANY_TOPICS)[number];

/**
 * Classifies a company Q&A into a granular aptitude topic using deterministic keyword matching.
 */
export function classifyCompanyQuestionTopic(
  q: AptitudeQuestion
): Exclude<AptitudeCompanyTopicFilter, 'All Topics'> {
  if (q.section === 'technical') {
    return 'Technical (CS & Coding)';
  }

  const text = `${q.question} ${q.answer}`.toLowerCase();

  if (
    /\b(?:printf|scanf|int\s+main|#include|pointer|malloc|array|compiler|sql|dbms|tcp|udp|osi|http|multiplexer|flip[- ]?flop|stack|queue|binary\s+equivalent|recursion|linked\s+list)\b/.test(
      text
    )
  ) {
    return 'Technical (CS & Coding)';
  }
  if (
    /\b(?:according\s+to\s+(?:the\s+)?author|the\s+author\b|in\s+the\s+passage|from\s+the\s+passage|third\s+paragraph|synonym|antonym|grammar|spotting|error\s+spotting|passive|active|direct\s+speech|indirect\s+speech|vocabulary|idiom|preposition|tense|correct\s+spelling|proper\s+sequence|weakens|strengthens|inferred|argument)\b/.test(
      text
    )
  ) {
    return 'Verbal Ability & Grammar';
  }
  if (
    /\b(?:boat|boats|upstream|downstream|still\s+water|rower|steamer)\b/.test(text)
  ) {
    return 'Boats & Streams';
  }
  if (
    /\b(?:pipe|pipes|cistern|cisterns|tank|emptied|fill\s+a\s+tank|filling\s+tap|outlet\s+pipe)\b/.test(
      text
    )
  ) {
    return 'Pipes & Cisterns';
  }
  if (
    /\b(?:speed|train|trains|kmph|km\/hr|m\/s|distance|car|race|metres?\s+ahead|relative\s+speed|average\s+speed|platform)\b/.test(
      text
    )
  ) {
    return 'Time, Speed & Distance';
  }
  if (
    /\b(?:work\s+alone|complete\s+(?:a|the)\s+work|men\s+can\s+do|wages|days\s+together|finish\s+(?:a|the)\s+work|piece\s+of\s+work)\b/.test(
      text
    )
  ) {
    return 'Time & Work';
  }
  if (/\b(?:probability|dice|die|coin|coins|cards|pack\s+of\s+52|drawn\s+at\s+random)\b/.test(text)) {
    return 'Probability';
  }
  if (
    /\b(?:permutation|combination|arrange|arrangements|ways\s+can|committee|select\s+\d|digit\s+number|handshakes|letters\s+of\s+the\s+word)\b/.test(
      text
    )
  ) {
    return 'Permutation & Combination';
  }
  if (
    /\b(?:simple\s+interest|compound\s+interest|compounded|per\s+annum|principal|s\.i\.|c\.i\.)\b/.test(
      text
    )
  ) {
    return 'Simple & Compound Interest';
  }
  if (
    /\b(?:profit|loss|cost\s+price|selling\s+price|marked\s+price|discount|gain\s+percent|c\.p\.|s\.p\.)\b/.test(
      text
    )
  ) {
    return 'Profit, Loss & Discount';
  }
  if (/\b(?:percent|percentage|%)\b/.test(text)) {
    return 'Percentages';
  }
  if (/\b(?:mixture|alligation|milk\s+and\s+water|concentration|alloy|dilute|litre|liters)\b/.test(text)) {
    return 'Mixtures & Alligation';
  }
  if (
    /\b(?:age|ages|years\s+ago|present\s+age|grandfather|father|mother|elder|younger)\b/.test(
      text
    )
  ) {
    return 'Ages';
  }
  if (/\b(?:average|mean|arithmetic\s+mean)\b/.test(text)) {
    return 'Averages';
  }
  if (/\b(?:ratio|proportion|antecedent|consequent|direct\s+variation)\b/.test(text)) {
    return 'Ratio & Proportion';
  }
  if (
    /\b(?:hcf|lcm|gcd|remainder|divisible|unit\s+digit|factorial|prime|trailing\s+zero|natural\s+number|consecutive\s+number)\b/.test(
      text
    )
  ) {
    return 'Number System & HCF/LCM';
  }
  if (
    /\b(?:blood\s+relation|brother|sister|uncle|aunt|nephew|niece|cousin|maternal|paternal|pointing\s+to|which\s+direction|direction\s+(?:is|was)|north|south|east|west|shadow|facing|turns?\s+left|turns?\s+right)\b/.test(
      text
    )
  ) {
    return 'Blood Relations & Direction Sense';
  }
  if (
    /\b(?:calendar|day\s+of\s+(?:the\s+)?week|odd\s+days?|leap\s+year|century\s+(?:year|years|ends?|starts?|cannot|had)|clock|minute\s+hand|hour\s+hand|hands\s+of\s+a\s+clock|coincide|strike\s+\d+\s+times)\b/.test(
      text
    )
  ) {
    return 'Calendars & Clocks';
  }
  if (
    /\b(?:missing\s+number|series|next\s+number|arithmetic\s+progression|geometric\s+progression|nth\s+term|common\s+difference)\b/.test(
      text
    )
  ) {
    return 'Number Series & Progressions';
  }
  if (
    /\b(?:odd\s+one\s+out|sitting|circular\s+table|facing\s+center|rank\s+from|syllogism|coding|decoding|coded\s+as|puzzle|statements:|conclusions:)\b/.test(
      text
    )
  ) {
    return 'Coding-Decoding, Syllogism & Puzzles';
  }
  if (
    /\b(?:synonym|antonym|grammar|sentence|spotting|error|passive|active|speech|blank|passage|paragraph|vocabulary|idiom|preposition|tense|noun|verb|adjective|adverb|weakens|strengthens|inferred|argument)\b/.test(
      text
    )
  ) {
    return 'Verbal Ability & Grammar';
  }
  if (
    /\b(?:area|perimeter|volume|cylinder|cone|sphere|cube|cuboid|trapezium|rectangle|square|triangle|circle|radius|diameter|polygon|equation|roots|quadratic|logarithm)\b/.test(
      text
    )
  ) {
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
