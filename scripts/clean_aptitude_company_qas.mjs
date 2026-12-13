import fs from 'fs';
import path from 'path';

const DRY_RUN = process.argv.includes('--dry-run');
const DIR = path.join(process.cwd(), 'public', 'data', 'aptitude');
const INDEX_PATH = path.join(process.cwd(), 'src', 'data', 'aptitudeIndex.ts');

const EXCLUDED_COMPANIES = new Set([
  'amcat',
  'ca-technologies',
  'capgemini',
  'cognizant',
  'delphi',
  'devsquare',
  'elitmus',
  'hec',
  'ibm',
  'infosys',
  'lg',
  'microsoft',
  'mphasis',
  'sopra-steria',
]);

// Known corrupted / shifted / missing-context item numbers (pre-cleanup numbering snapshot)
// Instead of fragile numbers, match exact unique substrings per company where automated heuristics alone can't prove math mismatch.
const BLOCKED_SUBSTRINGS_BY_COMPANY = {
  placement: [
    'then distance traveled by train is?',
    'if the same number is divided by 17',
    'what will be the probability of a/b to be an integer',
    'increases by 20% what will be the',
    'a boy wants to make cuboids of dimension 5m, 6m and 7m',
    'a walks 20m towards north-east. b walk towards east 8m',
    'sum of all four digit numbers that can be formed using the digits 1, 2, 5, 8',
    'find the number of cats and the beans.',
    'average of 7 numbers is 50',
    'average becomes 44.5. fin the original number',
    'what is the difference between 2 numbers?',
    '16 men can complete a work in 24 days while 48 children',
    'solar powered car is being test driven',
    'travels by bus for 20 hours and they by train for 5 hours',
    'a starts 3min after b for a place 4.5 km distant',
    '5 seconds. find how much time will it take to cross a 140m',
    'man can row a distance of 5 km in 60 min with the help of the tide',
    'if a and b are 2 numbers and are selected randomly from the values 1, 2, 3, 4, 5',
    'sum of two consecutive even numbers, whose squares give the difference 84',
    'mixture of petrol and kerosene, petrol is only 99 liters',
    'proportion of milk and water in 3 samples is 2:1',
    'increase these seats by 40%, 50% and 75%',
    'each helper can make either 2 large cakes or 35 small cakes',
    'after a get-together every person present shakes the hand',
    'there is an amount of rs.5 in a bag which has only 25 paise',
    'is the perimeter of triangle abc greater than 20?',
    'rabbit is tied to one end of an equilateral triangle',
    'raghav travels at a speed of 15kmph',
    'clock (conventional clock with numbers 1 to 12',
    'download question papers from',
    'write programs for string reversal',
    'for each pass,get small value',
    'correct argument for the function call fflush',
    'the linked list of vertices, as it is now sorted',
    'last in, rst out',
    'last recent out',
    'longest forward distance',
    'fewest con',
    'smallest slack',
    'least recently used',
    'goalkicker.com',
    'cracking the coding interview',
    'c-programming by k v s n',
    'c++ allows',
    'c++ natively',
    'mutual exclusion: only one',
    'hold and wait:',
    'no preemption:',
  ],
  agreeya: [
    'q is as much younger than r as he is older than t',
    'share their profits at the end of one year',
    'archana was born on may 8, 1992',
    'symbols #, $, @, * and',
    'he didnít do anything',
    'two armed policemen were',
    'there was cookies.',
  ],
  cocubes: [
    'walking with a speed of 5kmph reaches his target 5min late',
    'to select a group of words',
  ],
  deloitte: [
    'h g f e d c b a g f e d c b a',
    'all rivers are walls',
    'some drums are posters',
    'b3j : ?',
    'in the above',
  ],
  hexaware: [
    '2 persons can finish a job in 8 days',
    'what is the distance separated after 2 and half hrs',
    'increased by of the original length',
    '3 red and 4 blue balls are in a basket',
  ],
  ittiam: [
    'if 4 of a no + 2/3 of another no',
    'isha beats nisha by 28 meters or 9 seconds',
    'two riders isha and nisha cover a certain distance',
  ],
  mindtree: [
    'by selling an umbrella for rs. 30',
  ],
  philips: [
    'right circular cylinder and a cone are there',
    '15 people--each has to pay rs.20',
    'what is the value of m given that',
    'if he sells 40 mangoes',
    'basic stuff you require to begin creating test cases',
    '220 volt 15 w a.c. lamp',
    'difference between load ,strss',
    'cyclomatic complexity',
  ],
  'sopra-steria': [
    'between anne and jacks cottage',
    'shadow fell on his right',
    'all shells are pearls',
    'the house occupied by tom is next to an end cottage',
    'all books are having pages',
    'boy walks from c, meets d followed by b',
    'recast the present educational system',
    'cutting down of forests is a threat',
    'tom stays besides peter',
    'in which direction is mahatmaji s statue facing',
    'total number of pages in this book',
    'modern a. ity',
    'given set : (39, 28, 19)',
    'minimum distance (in metre approximately) between c and e',
    'class a has a higher enrollment than class',
    'refuse fresh loans to major defaulters',
  ],
  tcs: [
    'given that 1<a<b<c',
    'a is 20 percent more efficient than',
    'syntax is correct for command -line arguments',
    'argv[--argc]',
    'pointer go backstage in java',
    'passing command line argument the main function',
    'if malloc() fails to allocate',
    'print all the unique elements in the array',
    'check whether number is palindrome or not',
    'rotate the matri',
    'sort the given values using quick sort',
    'int const * p=5',
    'float me = 1.1; double you = 1.1',
    'm=i++&&j++&&k++||l++',
    'struct xx { int x=3',
    'scanf(',
    'a[2][2][2]',
    'a[1]]=',
    'char i=0; for(;i>=0;i++)',
    'int swap(int *a,int *b)',
  ],
  'tech-mahindra': [
    'car travels a certain distance taking 7 hrs in forward journey',
  ],
  vmware: [
    'word and number arrangement machine',
    '12l : 24x :: 5e',
    'in 100 m race, a covers the distance in 36 seconds',
    'gardener wants to plant trees in his garden in rows',
    '5/8 * 2(2/5',
    'machine p can print one lakh books',
  ],
};

function fixEncodingAndBoilerplate(raw) {
  if (!raw) return '';
  let s = raw
    .replace(/\u200b/g, '')
    .replace(/â€‹/g, '')
    .replace(/â€™|â€˜|didnít/g, (m) => (m === 'didnít' ? "didn't" : "'"))
    .replace(/ë|í/g, (m) => (m === 'ë' ? "'" : "'"))
    .replace(/â€œ|â€\u009d|â€/g, '"')
    .replace(/â€“/g, '–')
    .replace(/â€”/g, '—')
    .replace(/Ã—|Ã--/g, '×')
    .replace(/Â½/g, '½')
    .replace(/Ã·/g, '÷')
    .replace(/Â°/g, '°')
    .replace(/■|\x7f/g, ' ');

  s = s
    .replace(/Latest\s+[A-Za-z0-9\s\-&]+?(?:Solutions\s+)?Placement\s+Test\s+(?:Question\s+)?Paper\b/gi, '')
    .replace(/Wipro\s+Elite\s+NLTH\s+Samp[^\n]*/gi, '')
    .replace(/Free\s+Placement\s+Preparation[^\n]*/gi, '')
    .replace(/Visit\s+PrepInsta\.com[^\n*]*/gi, '')
    .replace(/Questions?\s+and\s+Answers?\s+with\s+Explanation\b/gi, '')
    .replace(/BUY\s+ENGLISH\s+PAPER\s+HERE[^\n]*/gi, '')
    .replace(/(?:CTS|Infosys)\s+100\s+by\s+CN\s+Pragadeeswara\s+Prabhu(?:\s+Page\s+\d+)?/gi, '')
    .replace(/\b(?:I\s+n\s+f\s+o\s+s\s+y\s+s|W\s+i\s+p\s+r\s+o|C\s+T\s+S|T\s+C\s+S)\b/g, '')
    .replace(/\bVMware\s+Previous\s+Placement\s+Paper\b/gi, '')
    .replace(/\bIttiam\s+Placement\s+Paper\s+Questions\b/gi, '')
    .replace(/\bVERBAL\s+ABILITY\s*$/gi, '')
    .replace(/https?:\/\/(?:www\.)?(?:freshersnow|myplacementprep|t\.me|QuestionPaper\.in)\S*/gi, '')
    .replace(/(?:www\.)?(?:MyPlacementPrep\.com|freshersnow\.com)\S*/gi, '')
    .replace(/\/\/www\.freshersnow\.com\S*/gi, '')
    .replace(/\b(?:Extracted\s+)?[Ff]rom\s+source\b\.?/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return s;
}

const STOP_WORDS = new Set([
  'that', 'this', 'with', 'from', 'have', 'will', 'been', 'they', 'what', 'which',
  'where', 'when', 'then', 'than', 'explanation', 'solution', 'answer', 'total',
  'number', 'numbers', 'given', 'find', 'here', 'into', 'each', 'there', 'their', 'about',
  'would', 'could', 'should', 'question', 'option', 'options', 'hence', 'therefore',
  'respectively', 'between', 'among', 'equal', 'following', 'correct', 'true', 'false',
  'above', 'below', 'both', 'only', 'same', 'such', 'other', 'some', 'more', 'most',
  'very', 'much', 'many', 'also', 'after', 'before', 'first', 'second', 'third',
  'value', 'values', 'assume', 'assumed', 'required', 'ratio', 'speed', 'time',
  'distance', 'work', 'percent', 'percentage', 'years', 'year', 'price', 'cost',
  'profit', 'loss', 'rate', 'amount', 'average', 'sum', 'difference', 'product',
  'area', 'length', 'side', 'statements', 'statement', 'conclusion', 'conclusions',
]);

function extractOptionsMap(qText) {
  const opts = new Map();
  const re = /(?:^|\n|\s)\(?([a-eA-E])[.)]\s+([^\n]+)/g;
  let m;
  while ((m = re.exec(qText)) !== null) {
    const letter = m[1].toLowerCase();
    const val = m[2].split(/\s+\(?[a-eA-E][.)]\s+/)[0].trim();
    if (val) opts.set(letter, val.toLowerCase());
  }
  return opts;
}

function measureCheckableAlignment(q, a, optsMap) {
  const hasExp = /\b(?:Explanation|Solution)\s*:/i.test(a) || a.length > 26;
  const leadingVal = a
    .split(/\n|Explanation:|Solution:/i)[0]
    .replace(/^(?:Option\s+)?[a-eA-E][.):\s]+/i, '')
    .replace(/^[a-eA-E]\s+/, '')
    .trim()
    .toLowerCase();
  const isBareLetter = /^(?:Option\s+)?[a-eA-E]\.?$/i.test(a.split(/\n|Explanation:|Solution:/i)[0].trim());

  // 1. Check MCQ option text match if Q has options and A gives an explicit non-letter value
  let mcqCheckable = false;
  let mcqMatched = false;
  if (optsMap.size >= 2 && !isBareLetter && leadingVal.length >= 2 && leadingVal.length <= 50) {
    const optVals = [...optsMap.values()];
    const normLead = leadingVal.replace(/[^a-z0-9]/g, '');
    if (normLead.length >= 2 && !/^0+$/.test(normLead)) {
      mcqCheckable = true;
      mcqMatched = optVals.some((ov) => {
        const normOv = ov.replace(/[^a-z0-9]/g, '');
        return ov === leadingVal || normOv === normLead || (normLead.length >= 3 && (ov.includes(leadingVal) || normOv.includes(normLead)));
      });
    }
  }

  // 2. Check content-word / multi-digit-number overlap for multi-word answers / explanations
  let expCheckable = false;
  let expOverlapCount = 0;
  if (hasExp && !/^option\s+[a-e]\b/i.test(a.trim())) {
    const qWords = (q.toLowerCase().match(/[a-z]{4,}/g) || []);
    const qStems = new Set(qWords.map((w) => w.slice(0, 5)));
    const qFull = new Set(qWords);
    const qNums = new Set((q.match(/\b\d+(?:\.\d+)?\b/g) || []).filter((n) => Number(n) >= 10));

    const aWords = [...new Set(
      (a.toLowerCase().match(/[a-z]{4,}/g) || []).filter((w) => !STOP_WORDS.has(w))
    )];
    const aNums = [...new Set((a.match(/\b\d+(?:\.\d+)?\b/g) || []).filter((n) => Number(n) >= 10))];

    const wHit = aWords.filter((w) => qFull.has(w) || qStems.has(w.slice(0, 5))).length;
    const nHit = aNums.filter((n) => qNums.has(n)).length;
    expOverlapCount = wHit + nHit;
    if (aWords.length >= 2) {
      expCheckable = true;
    }
  }

  return { mcqCheckable, mcqMatched, expCheckable, expOverlapCount };
}

function validateStructure(item, slug) {
  let q = fixEncodingAndBoilerplate(item.question || '');
  let a = fixEncodingAndBoilerplate(item.answer || '');

  // Clean specific leaked suffixes & formatting artifacts inside questions
  q = q.replace(/(\([a-eA-E]\)|(?:^|\n)[a-eA-E][.)]\s+[^\n]+?)\s*(?::\s*(?:[a-eA-E]\b|[a-zA-Z]\s*=\s*\S+|\d+(?:\.\d+)?)|\s+\d*\s*\([A-E]\))\s*$/m, '$1').trim();
  q = q.replace(/\s*:\s*\([A-Ea-e]\)\s*$/, '').trim();
  q = q.replace(/\s+Option\s*\n+/g, '\n').trim();
  if (slug === 'bpcl') {
    q = q.replace(/\nD\.\s*556\s+kms\s*$/i, '').trim();
  }
  if (slug === 'ittiam') {
    q = q.replace(/\s+abcde7\s*\*\s*5\s*7abcde.*$/i, '').trim();
    q = q.replace(/\s*=\s*1\/3\s*$/, '').trim();
    q = q.replace(/\s+10\s+number\s+is\s+6210001000\s*$/i, '').replace(/\ba\.10\s+b\.55\s+c\.9\s*\n\s*d\.\s*None of these/i, 'a. 10\nb. 55\nc. 9\nd. None of these').trim();
    q = q.replace(/\s+6\s+km\s*$/i, '').trim();
  }
  if (slug === 'mindtree') {
    q = q.replace(/\s*:\s*100\/9\s*%[\s\S]*$/i, '').replace(/\s*:\s*3600\s+C and E never together[\s\S]*$/i, '').trim();
  }
  if (slug === 'trilogy-innovation') {
    q = q.replace(/\s*:\s*200\s*miles?\s*$/i, '').trim();
  }
  if (slug === 'cocubes') {
    q = q.replace(/5100\s*cm2/gi, '5100 m²');
  }
  if (slug === 'philips') {
    q = q.replace(/\s*\(1000\)\/\(1000-p\*p\)\.?\s*$/i, '').trim();
  }
  if (slug === 'deloitte') {
    q = q
      .replace(/A\.ESMO\s+B\.EOMS\s+C\.EMOS\s+D\.MSEO\s*\n/i, '')
      .replace(/A\.\s*Nickel\s*\n\s*B\.\s*Platinum\s*\n\s*C\.\s*Tungsten\s*$/i, 'A. Nickel\nB. Platinum\nC. Tungsten\nD. Diamond');
  }
  if (slug === 'sopra-steria') {
    q = q.replace(/\bD\.\s*([a-z][^\n]+)\s*\n\s*A\.\s*([^\n]+)\n\s*B\.\s*([^\n]+)\n\s*C\.\s*([^\n]+)/i, 'A. $2\nB. $3\nC. $4\nD. $1');
  }

  q = q.replace(/^\.\s+(?=[A-Z])/, '').trim();
  a = a.replace(/\n*Explanation:\s*$/i, '').trim();

  if (!q || !a) return { ok: false, reason: 'empty' };
  if (/^Solution:?\s*$/i.test(a) || /^[\W_]+$/.test(a)) return { ok: false, reason: 'empty_solution' };
  const blockedSubs = BLOCKED_SUBSTRINGS_BY_COMPANY[slug] || [];
  const qLower = q.toLowerCase();
  if (blockedSubs.some((sub) => qLower.includes(sub))) {
    return { ok: false, reason: 'curated_blocklist' };
  }
  if (slug === 'placement' && (!/^Solution\b/i.test(a) || item.number >= 340)) {
    return { ok: false, reason: 'placement_non_solution_or_trailing_dump' };
  }
  if (q.length < 700 && /\b(?:according to(?:\s+the)?\s+author|the author\b|in the passage|from the passage|third paragraph|the passage\s+(?:says|states|suggests|implies))\b/i.test(q)) {
    return { ok: false, reason: 'missing_passage' };
  }
  if (/\bDirections\s*\(\s*Q/i.test(q + ' ' + a)) return { ok: false, reason: 'directions_bleed' };
  if (/={4,}|http:\/\/|https?:\/\//i.test(q + ' ' + a)) return { ok: false, reason: 'pdf_artifact' };
  if (q.length < 30 || q.length > 1600) return { ok: false, reason: 'length' };
  if (/[Å¶ÆŒÇ]|âˆ'|Ãƒ/.test(q + ' ' + a)) return { ok: false, reason: 'garbled_encoding' };
  if (/^Do you have any active backlog\b/i.test(q)) return { ok: false, reason: 'hr_form_noise' };

  if (
    /^program to\b|^(?:write a|print\s+\d|can namespaces|explain why|what are the features|fibonacci series example|predict the output of following|all the very best for your interview)/i.test(q) ||
    /\b(?:example\s+program\s+in\s+c|programs?\)\s*\d+$|\d+\s+output\s*:|programming questions to be prepared)/i.test(q)
  ) {
    return { ok: false, reason: 'program_or_assignment' };
  }
  if (/^[a-z]{1,3}\s+[a-z]/.test(a) && !/^(?:a|an|if|in|on|at|or|no|to|of|by|is|as|it|up|we|he|so)\s+/i.test(a) && !/^[a-e][.)]\s+/i.test(a)) {
    return { ok: false, reason: 'broken_answer_start' };
  }
  if (/(?:\bwer\s*[–:\-]|\bops\s*:|\b(?:verify from options|image taken|fresherworld|iascgl|without warranty|buy english paper|long discussion|4\s+questions)\b|\bquestions?\s*\n)/i.test(q + ' ' + a)) {
    return { ok: false, reason: 'pdf_artifact' };
  }
  if (/^\s*(?:Remainder\s+\d|Next number to|Formula\s*:|Shortcut\s*:|Trick\s*:|Note\s*:|Every group should|Consider the given statements)\b/i.test(q)) {
    return { ok: false, reason: 'note_or_fragment' };
  }
  if (/\b(?:as shown|following figure|given figure|in the figure|above figure|below diagram|in the diagram|diagram below|given graph|graph above|see figure|figure below|chart below)\b/i.test(q)) {
    return { ok: false, reason: 'missing_diagram' };
  }
  if (/^\d+(?:[.,]\d+)?\s*&/.test(q) || /^[\d.,\s&]+Then\b/i.test(q) || /^\d+\s+OUTPUT\b/i.test(q)) {
    return { ok: false, reason: 'clipped_start' };
  }
  if (/^[a-z]/.test(q) && !/^(?:main\b|int\b|char\b|float\b|double\b|void\b|struct\b|#include|#define|a\s+|an\s+|the\s+|if\s+|in\s+|for\s+|while\s+|find\s+|what\s+|which\s+|how\s+|when\s+|where\s+)/i.test(q)) {
    return { ok: false, reason: 'lowercase_clip' };
  }
  if (/^to\s+[a-z]+\s+the\b/i.test(q)) return { ok: false, reason: 'lowercase_clip' };
  if (/^[?.!,:;)\]]/.test(a)) return { ok: false, reason: 'broken_answer_start' };
  if (/\s+\d+\)\s*\.\s*[A-Z]/.test(q)) return { ok: false, reason: 'merged_questions_in_q' };

  if (q.length < 75 && /\b(?:he|she|his|her|they|them|their|above|earned after)\b/i.test(q) && !/\b(?:a man|a woman|a boy|a girl|a person|ram|shyam|ravi|raju|john|arun|rohit|ajay|vijay|sona|tina)\b/i.test(q)) {
    return { ok: false, reason: 'orphan_subquestion' };
  }
  if (!q.includes('?') && /\s=\s/.test(q) && !/\b(find|what|which|calculate|determine|solve|evaluate|output|print|predict|how|if|main|printf|int)\b/i.test(q)) {
    return { ok: false, reason: 'formula_as_q' };
  }
  if (/[,:\-]$/.test(q) || /\n\(?[a-eA-E][.)]\s*$/i.test(q)) return { ok: false, reason: 'truncated_end' };
  if (/[?.!)]\s+\d{1,4}$/.test(q) || /\b[cC]\+\+\s+\d{1,4}$/.test(q)) return { ok: false, reason: 'trailing_page_num' };
  if (/\s\b(?:the|of|in|at|on|with|and|or|to|for|is|was|are|were|from|by|an|whose|which|that)\s*$/i.test(q)) return { ok: false, reason: 'dangling_word' };
  if (/\s\d{2,4}$/.test(q) && !q.includes('?') && !/\b[a-dA-D][.)]\s+/.test(q) && !/\b(?:output|print|value|series)\b/i.test(q)) {
    return { ok: false, reason: 'trailing_page_num' };
  }

  if (/\b[B-D]\.\s+[^\n]+\s+[C-E]\.\s+[^\n]+:\s*/i.test(a)) return { ok: false, reason: 'leaked_options_in_answer' };
  if (/\bQuestion\s*:|\b\d+\.\s+(?:Advanced|Find|If|In|What|Which|A\s)\b/i.test(a) || /^\d+\.\s+[A-Z]/.test(a)) {
    return { ok: false, reason: 'merged_next_question' };
  }

  const optsMap = extractOptionsMap(q);
  if (/\bI\.\s+.+\bII\.\s+/s.test(q) && optsMap.size < 2 && !/^Solution:/i.test(a)) {
    return { ok: false, reason: 'ds_missing_options' };
  }
  if (/^[A-E]\.?$/i.test(a) && optsMap.size < 2) return { ok: false, reason: 'letter_without_options' };
  if (/^\([A-E]\)$/i.test(a) && optsMap.size < 2) return { ok: false, reason: 'letter_without_options' };
  if (/^[A-E]\s+Explanation:/i.test(a) && optsMap.size < 2 && !/\([A-E]\)/.test(q)) {
    return { ok: false, reason: 'letter_without_options' };
  }
  if (/^TRUE$|^FALSE$/i.test(a) && !/\b(?:true|false)\b/i.test(q) && optsMap.size === 0) {
    return { ok: false, reason: 'true_false_mismatch' };
  }

  return { ok: true, q, a, optsMap };
}

const existingIndexSrc = fs.readFileSync(INDEX_PATH, 'utf8');
const nameMap = new Map();
for (const m of existingIndexSrc.matchAll(/"slug":\s*"([^"]+)",\s*"name":\s*"([^"]+)"/g)) {
  nameMap.set(m[1], m[2]);
}

const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.json')).sort();
const reasons = {};
let totalBefore = 0;
let totalAfter = 0;
const nextIndex = [];

for (const file of files) {
  const slug = file.replace(/\.json$/, '');
  const fullPath = path.join(DIR, file);
  const rawList = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  totalBefore += rawList.length;

  if (EXCLUDED_COMPANIES.has(slug)) {
    reasons.excluded_corrupt_company = (reasons.excluded_corrupt_company || 0) + rawList.length;
    if (!DRY_RUN) {
      fs.writeFileSync(fullPath, JSON.stringify([], null, 2), 'utf8');
    }
    continue;
  }

  // Pass 1: measure alignment health per (company, section)
  const sectionHealth = { placement: { checkable: 0, matched: 0 }, technical: { checkable: 0, matched: 0 } };
  const staged = rawList.map((item) => {
    const sec = item.section === 'technical' ? 'technical' : 'placement';
    const st = validateStructure(item, slug);
    if (!st.ok) return { item, sec, st, align: null };
    const align = measureCheckableAlignment(st.q, st.a, st.optsMap);
    if (align.mcqCheckable || align.expCheckable) {
      sectionHealth[sec].checkable++;
      const passed = (!align.mcqCheckable || align.mcqMatched) && (!align.expCheckable || align.expOverlapCount >= 1);
      if (passed) sectionHealth[sec].matched++;
    }
    return { item, sec, st, align };
  });

  const isSectionShifted = {
    placement: sectionHealth.placement.checkable >= 5 && (sectionHealth.placement.matched / sectionHealth.placement.checkable) < 0.45,
    technical: sectionHealth.technical.checkable >= 5 && (sectionHealth.technical.matched / sectionHealth.technical.checkable) < 0.45,
  };

  // Pass 2: filter strictly
  const seenNorm = new Set();
  const cleaned = [];
  let placementCount = 0;
  let technicalCount = 0;

  for (const { sec, st, align } of staged) {
    if (!st.ok) {
      reasons[st.reason] = (reasons[st.reason] || 0) + 1;
      continue;
    }
    if (align.mcqCheckable && !align.mcqMatched) {
      reasons.mcq_option_mismatch = (reasons.mcq_option_mismatch || 0) + 1;
      continue;
    }
    if (align.expCheckable && align.expOverlapCount === 0) {
      reasons.semantic_mismatch = (reasons.semantic_mismatch || 0) + 1;
      continue;
    }
    if (isSectionShifted[sec]) {
      // Only keep items in shifted PDFs that independently self-verify
      const selfVerified = (align.mcqCheckable && align.mcqMatched) || (align.expCheckable && align.expOverlapCount >= 2);
      if (!selfVerified) {
        reasons.unverified_in_shifted_pdf = (reasons.unverified_in_shifted_pdf || 0) + 1;
        continue;
      }
    }

    const norm = st.q.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (seenNorm.has(norm)) {
      reasons.duplicate = (reasons.duplicate || 0) + 1;
      continue;
    }
    seenNorm.add(norm);

    if (sec === 'technical') technicalCount++;
    else placementCount++;

    const seqNum = sec === 'technical' ? technicalCount : placementCount;
    cleaned.push({
      id: `${slug}-${sec}-${seqNum}`,
      number: cleaned.length + 1,
      section: sec,
      question: st.q,
      answer: st.a,
    });
  }

  totalAfter += cleaned.length;
  if (!DRY_RUN) {
    fs.writeFileSync(fullPath, JSON.stringify(cleaned, null, 2), 'utf8');
  }
  if (cleaned.length > 0) {
    nextIndex.push({
      slug,
      name: nameMap.get(slug) || slug.toUpperCase(),
      placementCount,
      technicalCount,
      totalCount: cleaned.length,
    });
  }
}

nextIndex.sort((a, b) => b.totalCount - a.totalCount || a.name.localeCompare(b.name));

if (!DRY_RUN) {
  const tsOut = `// Auto-generated & verified by scripts/clean_aptitude_company_qas.mjs — do not edit manually.
export type AptitudeSection = 'placement' | 'technical';

export interface AptitudeQuestion {
  id: string;
  number: number;
  section: AptitudeSection;
  question: string;
  answer: string;
}

export interface AptitudeCompanyMeta {
  slug: string;
  name: string;
  placementCount: number;
  technicalCount: number;
  totalCount: number;
}

export const APTITUDE_TOTAL_QUESTIONS = ${totalAfter};

export const APTITUDE_COMPANY_INDEX: AptitudeCompanyMeta[] = ${JSON.stringify(nextIndex, null, 2)};
`;
  fs.writeFileSync(INDEX_PATH, tsOut, 'utf8');
}

console.log({ DRY_RUN, totalBefore, totalAfter, removed: totalBefore - totalAfter, companiesActive: nextIndex.length, reasons });
console.log('Top companies:', nextIndex.slice(0, 12).map(c => `${c.slug}:${c.totalCount}`).join(', '));
