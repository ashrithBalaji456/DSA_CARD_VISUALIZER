import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const visDir = path.join(process.cwd(), 'public', 'visualizers');
const sharedPath = path.join(visDir, '_shared', 'dsa-ui-enhancements.js');

let totalChecks = 0;
let totalFails = 0;

function check(label, ok, detail = '') {
  totalChecks++;
  if (!ok) {
    totalFails++;
    console.error(`FAIL | ${label}${detail ? ' — ' + detail : ''}`);
  }
}

// =========================================================================
// 1. Shared UI Enhancement Script: Syntax + Validation Unit Tests
// =========================================================================
const sharedCode = fs.readFileSync(sharedPath, 'utf8');
check('shared script exists', fs.existsSync(sharedPath));
try {
  new vm.Script(sharedCode, { filename: 'dsa-ui-enhancements.js' });
  check('shared script syntax', true);
} catch (e) {
  check('shared script syntax', false, e.message);
}

// Build minimal mock DOM to test both validation helpers AND curved select widget!
function makeMockEl(tag = 'div') {
  const listeners = {};
  const attrs = {};
  const classes = new Set();
  const children = [];
  const el = {
    tagName: tag.toUpperCase(),
    nodeName: tag.toUpperCase(),
    className: '',
    id: '',
    textContent: '',
    title: '',
    style: {},
    dataset: {},
    tabIndex: 0,
    disabled: false,
    type: '',
    multiple: false,
    size: 0,
    parentNode: null,
    children,
    options: [],
    selectedIndex: 0,
    _val: '',
    get value() { return this._val; },
    set value(v) { this._val = String(v); },
    classList: {
      add: (...cs) => cs.forEach((c) => classes.add(c)),
      remove: (...cs) => cs.forEach((c) => classes.delete(c)),
      contains: (c) => classes.has(c),
      toggle: (c, force) => {
        const should = force === undefined ? !classes.has(c) : !!force;
        if (should) classes.add(c);
        else classes.delete(c);
      },
    },
    setAttribute: (k, v) => { attrs[k] = String(v); },
    getAttribute: (k) => attrs[k] ?? null,
    appendChild: (child) => {
      child.parentNode = el;
      children.push(child);
      if (el.tagName === 'SELECT' && child.tagName === 'OPTION') el.options.push(child);
      return child;
    },
    insertBefore: (newNode, refNode) => {
      newNode.parentNode = el;
      const idx = children.indexOf(refNode);
      if (idx >= 0) children.splice(idx, 0, newNode);
      else children.push(newNode);
      return newNode;
    },
    remove: () => {
      if (el.parentNode) {
        const i = el.parentNode.children.indexOf(el);
        if (i >= 0) el.parentNode.children.splice(i, 1);
      }
    },
    addEventListener: (ev, fn) => {
      (listeners[ev] ||= []).push(fn);
    },
    removeEventListener: (ev, fn) => {
      if (listeners[ev]) listeners[ev] = listeners[ev].filter((f) => f !== fn);
    },
    dispatchEvent: (e) => {
      (listeners[e.type] || []).forEach((fn) => fn(e));
    },
    click: () => {
      (listeners['click'] || []).forEach((fn) => fn({ stopPropagation() {}, preventDefault() {}, target: el }));
    },
    focus: () => {},
    scrollIntoView: () => {},
    contains: (other) => other === el || children.some((c) => c.contains && c.contains(other)),
    getBoundingClientRect: () => ({ top: 80, left: 40, right: 320, bottom: 114, width: 280, height: 34 }),
  };
  return el;
}

const head = makeMockEl('head');
const body = makeMockEl('body');
const select = makeMockEl('select');
select.id = 'presetSelect';
select.className = 'rounded-xl text-cyan-200';
['Preset 0: [2,7] -> [0,1]', 'Preset 1: [3,2,4] -> [1,2]', 'Preset 2: [3,3] -> [0,1]'].forEach((t, i) => {
  const opt = makeMockEl('option');
  opt.value = String(i);
  opt._val = String(i);
  opt.textContent = t;
  select.appendChild(opt);
});
select.selectedIndex = 0;
select._val = '0';
body.appendChild(select);

let lastAlert = '';
const mockWindow = {
  innerWidth: 1280,
  innerHeight: 800,
  addEventListener: () => {},
  removeEventListener: () => {},
  getComputedStyle: () => ({ maxWidth: 'none' }),
};
function HTMLSelectElement() {}
HTMLSelectElement.prototype = {
  get value() { return this._val; },
  set value(v) { this._val = String(v); },
};

const mockDocument = {
  readyState: 'complete',
  head,
  body,
  getElementById: (id) => (head.children.find((c) => c.id === id) || null),
  createElement: (tag) => makeMockEl(tag),
  createElementNS: (_ns, tag) => makeMockEl(tag),
  querySelectorAll: (sel) => (sel === 'select' ? [select] : []),
  addEventListener: () => {},
  removeEventListener: () => {},
};
class MockMutationObserver {
  observe() {}
  disconnect() {}
}
class MockEvent {
  constructor(type) { this.type = type; }
}

const sandbox = vm.createContext({
  window: mockWindow,
  document: mockDocument,
  MutationObserver: MockMutationObserver,
  Event: MockEvent,
  HTMLSelectElement,
  setTimeout: () => 1,
  clearTimeout: () => {},
});
vm.runInContext(sharedCode, sandbox);

// Capture error alerts through mock
const origShow = mockWindow.__dsaShowInputError;
mockWindow.__dsaShowInputError = (msg, el) => { lastAlert = msg; return origShow(msg, el); };

// Validation unit tests
const listCases = [
  ['2, 7, 11, 15', { minLen: 2 }, [2, 7, 11, 15], 'valid list'],
  ['-3, 4, 0, -90', { minLen: 2 }, [-3, 4, 0, -90], 'valid negatives'],
  ['1,abc,4', { minLen: 2 }, null, 'reject alphabetic token'],
  ['1,2a,4', { minLen: 2 }, null, 'reject mixed alphanumeric'],
  ['1,2.5,4', { minLen: 2 }, null, 'reject decimal'],
  ['1,2,', { minLen: 1 }, null, 'reject trailing comma'],
  [',1,2', { minLen: 1 }, null, 'reject leading comma'],
  ['1,,2', { minLen: 1 }, null, 'reject double comma'],
  ['', { minLen: 1 }, null, 'reject blank'],
  ['   ', { minLen: 1 }, null, 'reject whitespace'],
  ['', { allowEmpty: true }, [], 'allow empty when flagged'],
  ['5', { minLen: 2 }, null, 'reject below minLen'],
  ['1, -2, 3', { minVal: 0 }, null, 'reject below minVal'],
  ['1, 200', { maxVal: 150 }, null, 'reject above maxVal'],
  ['1 2 3', { allowWhitespaceSep: true }, [1, 2, 3], 'allow whitespace sep'],
  ['1 abc 3', { allowWhitespaceSep: true }, null, 'reject alpha with whitespace sep'],
  ['1,2,', { allowWhitespaceSep: true }, null, 'reject trailing comma with whitespace sep'],
  ['99999999999999999999', { minLen: 1 }, null, 'reject unsafe integer'],
];
for (const [raw, opts, expected, label] of listCases) {
  const actual = mockWindow.__dsaParseIntList(raw, opts);
  check(`__dsaParseIntList: ${label}`, JSON.stringify(actual) === JSON.stringify(expected), `got ${JSON.stringify(actual)}`);
}

const intCases = [
  ['9', {}, 9, 'valid positive'],
  ['-8', {}, -8, 'valid negative'],
  ['0', {}, 0, 'valid zero'],
  ['', {}, null, 'reject empty'],
  ['abc', {}, null, 'reject alpha'],
  ['3.5', {}, null, 'reject decimal'],
  ['0', { minVal: 1 }, null, 'reject below minVal'],
  ['200', { maxVal: 100 }, null, 'reject above maxVal'],
];
for (const [raw, opts, expected, label] of intCases) {
  const actual = mockWindow.__dsaParseInt(raw, opts);
  check(`__dsaParseInt: ${label}`, actual === expected, `got ${actual}`);
}

// Curved dropdown behavior tests
check('curved select wraps native select', select.dataset.dsaCurved === '1' && select.classList.contains('dsa-cselect-native'));
const wrap = body.children[0];
const trigger = wrap.children.find((c) => c.className === 'dsa-cselect-trigger');
check('curved select trigger created', !!trigger && trigger.getAttribute('aria-haspopup') === 'listbox');
check('curved select initial label synced', trigger.children[0].textContent === 'Preset 0: [2,7] -> [0,1]');

let changeFired = 0;
select.addEventListener('change', () => { changeFired++; });
trigger.click();
const menu = body.children.find((c) => c.className === 'dsa-cselect-menu');
check('curved select opens floating menu', !!menu && menu.children.length === 3);
menu.children[2].click();
check('curved select click updates value + label + fires change',
  select.value === '2' && trigger.children[0].textContent === 'Preset 2: [3,3] -> [0,1]' && changeFired === 1);
check('curved select closes menu after pick', !body.children.some((c) => c.className === 'dsa-cselect-menu'));

// =========================================================================
// 2. All 189 Visualizer HTML Files Audit
// =========================================================================
const htmlFiles = fs.readdirSync(visDir).filter((f) => f.endsWith('.html')).sort();
check('visualizer count >= 189', htmlFiles.length >= 189, `found ${htmlFiles.length}`);

let jsSyntaxFails = 0;
let latexFails = 0;
let nanFilterFails = 0;
let missingSharedFails = 0;
let structFails = 0;

for (const f of htmlFiles) {
  const html = fs.readFileSync(path.join(visDir, f), 'utf8');
  if (!html.includes('<script src="./_shared/dsa-ui-enhancements.js"></script>')) {
    missingSharedFails++;
    check(`shared script wired (non-defer): ${f}`, false);
  }
  if (!/<title>[^<]+<\/title>/i.test(html) || !/<body[\s>]/i.test(html) || !/<\/html>\s*$/i.test(html)) {
    structFails++;
    check(`HTML structure valid: ${f}`, false);
  }
  const lines = html.split(/\r?\n/);
  lines.forEach((l, i) => {
    if (/\$\\|\\mathcal|\\lfloor|\\rfloor|\\frac|\\leq|\\geq/.test(l)) {
      latexFails++;
      check(`no raw LaTeX: ${f}:${i + 1}`, false, l.trim().slice(0, 80));
    }
    if (/\.filter\([^)]*isNaN/.test(l)) {
      nanFilterFails++;
      check(`no silent isNaN filter: ${f}:${i + 1}`, false, l.trim().slice(0, 80));
    }
  });
  const openSelects = (html.match(/<select\b/gi) || []).length;
  const closeSelects = (html.match(/<\/select>/gi) || []).length;
  check(`balanced <select> tags: ${f}`, openSelects === closeSelects, `${openSelects} open vs ${closeSelects} close`);

  const scriptRe = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let m, sIdx = 0;
  while ((m = scriptRe.exec(html)) !== null) {
    sIdx++;
    if (!m[1].trim()) continue;
    try {
      new vm.Script(m[1], { filename: `${f}#script${sIdx}` });
    } catch (e) {
      jsSyntaxFails++;
      check(`JS syntax: ${f}#script${sIdx}`, false, e.message);
    }
  }
}
check(`all ${htmlFiles.length} visualizers JS syntax clean`, jsSyntaxFails === 0);
check(`all ${htmlFiles.length} visualizers raw-LaTeX clean`, latexFails === 0);
check(`all ${htmlFiles.length} visualizers silent-isNaN-filter clean`, nanFilterFails === 0);
check(`all ${htmlFiles.length} visualizers include shared UI script`, missingSharedFails === 0);
check(`all ${htmlFiles.length} visualizers structurally complete`, structFails === 0);

// Specific regression: max_sum_subarray_size_k_bruteforce_visualizer.html ReferenceError fixed
const maxSumBf = fs.readFileSync(path.join(visDir, 'max_sum_subarray_size_k_bruteforce_visualizer.html'), 'utf8');
check('max_sum_subarray_size_k_bruteforce defines parsedNums', /const parsedNums = window\.__dsaParseIntList/.test(maxSumBf));

// =========================================================================
// 3. Algorithm Preset Oracle Checks
// =========================================================================
// Two Sum
const ts1 = fs.readFileSync(path.join(visDir, 'two_sum_visualizer.html'), 'utf8');
const ts1Presets = vm.runInNewContext(ts1.match(/const presets = (\[[\s\S]*?\n    \]);/)[1]);
for (const p of ts1Presets) {
  const expected = JSON.parse(p.name.match(/->\s*(\[[^\]]*\])/)[1]);
  const map = new Map();
  let actual = [];
  for (let i = 0; i < p.nums.length; i++) {
    const c = p.target - p.nums[i];
    if (map.has(c)) { actual = [map.get(c), i]; break; }
    map.set(p.nums[i], i);
  }
  check(`Two Sum preset: ${p.name}`, JSON.stringify(actual) === JSON.stringify(expected), `expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}

// Two Sum II
const ts2 = fs.readFileSync(path.join(visDir, 'two_sum_ii_visualizer.html'), 'utf8');
const ts2Presets = vm.runInNewContext(ts2.match(/const PRESETS = (\[[\s\S]*?\n    \]);/)[1]);
const ts2Opts = [...ts2.matchAll(/<option value="(\d+)">([\s\S]*?)<\/option>/g)].map((m) => ({
  idx: Number(m[1]),
  text: m[2].replace(/&rarr;/g, '->').replace(/&amp;/g, '&').trim(),
}));
for (const opt of ts2Opts) {
  const p = ts2Presets[opt.idx];
  const expected = JSON.parse(opt.text.match(/->\s*(\[[^\]]*\])/)[1]);
  let l = 0, r = p.numbers.length - 1, actual = [];
  while (l < r) {
    const s = p.numbers[l] + p.numbers[r];
    if (s === p.target) { actual = [l + 1, r + 1]; break; }
    if (s < p.target) l++; else r--;
  }
  const sorted = p.numbers.every((v, i, a) => i === 0 || a[i - 1] <= v);
  const labelOk = opt.text.includes('[' + p.numbers.join(', ') + ']');
  check(`Two Sum II preset #${opt.idx + 1}`, sorted && labelOk && JSON.stringify(actual) === JSON.stringify(expected),
    `sorted=${sorted} labelOk=${labelOk} expected=${JSON.stringify(expected)} actual=${JSON.stringify(actual)}`);
}

// Distribute Candies & Unique Morse Code Words & Intersection II presence check
for (const reqVis of [
  'distribute_candies_hashset_visualizer.html',
  'distribute_candies_bruteforce_visualizer.html',
  'unique_morse_code_words_hashset_visualizer.html',
  'unique_morse_code_words_bruteforce_visualizer.html',
  'intersection_of_two_arrays_ii_smaller_hashmap_visualizer.html',
  'intersection_of_two_arrays_ii_hashmap_visualizer.html',
  'intersection_of_two_arrays_ii_sorted_two_pointers_visualizer.html',
  'intersection_of_two_arrays_ii_bruteforce_visualizer.html',
  'binary_search_iterative_visualizer.html',
  'first_n_fibonacci_tabulation_visualizer.html',
  'first_n_fibonacci_memoization_visualizer.html',
  'stream_first_non_repeating_queue_visualizer.html',
  'two_sum_pair_hashset_visualizer.html',
  'two_sum_pair_naive_visualizer.html',
  'two_sum_pair_two_pointers_visualizer.html',
  'two_sum_pair_binary_search_visualizer.html',
  'stream_first_non_repeating_firstpos_visualizer.html',
  'stream_first_non_repeating_naive_visualizer.html',
  'sentence_palindrome_two_pointers_visualizer.html',
  'sentence_palindrome_normalize_reverse_visualizer.html',
  'binary_rep_32bit_mod_div_visualizer.html',
  'binary_rep_32bit_bit_manipulation_visualizer.html',
  'base_conversion_horner_visualizer.html',
  'base_conversion_power_visualizer.html',
  'armstrong_number_string_visualizer.html',
  'armstrong_number_recursive_visualizer.html',
  'find_all_anagrams_algotrace_visualizer.html',
  'find_all_anagrams_sliding_window_visualizer.html',
  'find_all_anagrams_target_right_start_visualizer.html',
  'max_average_subarray_i_bruteforce_visualizer.html',
  'max_average_subarray_i_sliding_window_visualizer.html',
  'max_product_subarray_bruteforce_visualizer.html',
  'max_product_subarray_kadane_dp_visualizer.html',
  'max_vowels_substring_bruteforce_visualizer.html',
  'max_vowels_substring_sliding_window_visualizer.html',
  '3sum_bruteforce_visualizer.html',
  '3sum_two_pointers_visualizer.html',
  '4sum_bruteforce_visualizer.html',
  '4sum_two_pointers_visualizer.html',
]) {
  check(`recent visualizer exists: ${reqVis}`, fs.existsSync(path.join(visDir, reqVis)));
}

// New #18 4Sum (Brute Force & Sorting + Two Pointers) preset oracle checks
for (const visFile of [
  '4sum_bruteforce_visualizer.html',
  '4sum_two_pointers_visualizer.html',
]) {
  const html = fs.readFileSync(path.join(visDir, visFile), 'utf8');
  const m = html.match(/const PRESETS = (\[[\s\S]*?\n        \]);/);
  const presets = m ? vm.runInNewContext(m[1]) : [];
  check(`${visFile} has presets`, presets.length === 7, `count=${presets.length}`);
  const canon = (list) => list.map((q) => [...q].sort((a, b) => a - b).join(',')).sort();
  for (const p of presets) {
    const s = [...p.nums].sort((a, b) => a - b);
    const seen = new Set();
    const out = [];
    for (let i = 0; i < s.length - 3; i++) {
      for (let j = i + 1; j < s.length - 2; j++) {
        for (let k = j + 1; k < s.length - 1; k++) {
          for (let l = k + 1; l < s.length; l++) {
            if (s[i] + s[j] + s[k] + s[l] === p.target) {
              const key = `${s[i]},${s[j]},${s[k]},${s[l]}`;
              if (!seen.has(key)) { seen.add(key); out.push([s[i], s[j], s[k], s[l]]); }
            }
          }
        }
      }
    }
    const exp = JSON.parse(p.expected);
    check(`${visFile} preset #${p.id + 1}`, JSON.stringify(canon(out)) === JSON.stringify(canon(exp)),
      `expected=${p.expected} actual=${JSON.stringify(out)}`);
  }
}

// New #15 3Sum (Approach 1: Brute Force & Approach 2: Sorting + Two Pointers) preset oracle checks
for (const visFile of [
  '3sum_bruteforce_visualizer.html',
  '3sum_two_pointers_visualizer.html',
]) {
  const html = fs.readFileSync(path.join(visDir, visFile), 'utf8');
  const m = html.match(/const PRESETS = (\[[\s\S]*?\n        \]);/);
  const presets = m ? vm.runInNewContext(m[1]) : [];
  check(`${visFile} has presets`, presets.length === 7, `count=${presets.length}`);
  const canon = (list) => list.map((t) => [...t].sort((a, b) => a - b).join(',')).sort();
  for (const p of presets) {
    const s = [...p.nums].sort((a, b) => a - b);
    const seen = new Set();
    const out = [];
    for (let i = 0; i < s.length - 2; i++) {
      for (let j = i + 1; j < s.length - 1; j++) {
        for (let k = j + 1; k < s.length; k++) {
          if (s[i] + s[j] + s[k] === 0) {
            const key = `${s[i]},${s[j]},${s[k]}`;
            if (!seen.has(key)) { seen.add(key); out.push([s[i], s[j], s[k]]); }
          }
        }
      }
    }
    const exp = JSON.parse(p.expected);
    check(`${visFile} preset #${p.id + 1}`, JSON.stringify(canon(out)) === JSON.stringify(canon(exp)),
      `expected=${p.expected} actual=${JSON.stringify(out)}`);
  }
}

// New #1456 Maximum Number of Vowels in a Substring (Brute Force & Sliding Window) preset oracle checks
for (const visFile of [
  'max_vowels_substring_bruteforce_visualizer.html',
  'max_vowels_substring_sliding_window_visualizer.html',
]) {
  const html = fs.readFileSync(path.join(visDir, visFile), 'utf8');
  const m = html.match(/const PRESETS = (\[[\s\S]*?\n        \]);/);
  const presets = m ? vm.runInNewContext(m[1]) : [];
  check(`${visFile} has presets`, presets.length === 7, `count=${presets.length}`);
  for (const p of presets) {
    const isV = (c) => 'aeiou'.includes(c);
    let cnt = 0;
    for (let i = 0; i < p.k; i++) if (isV(p.s[i])) cnt++;
    let best = cnt;
    for (let i = p.k; i < p.s.length; i++) {
      if (isV(p.s[i])) cnt++;
      if (isV(p.s[i - p.k])) cnt--;
      if (cnt > best) best = cnt;
    }
    const actual = String(best);
    check(`${visFile} preset #${p.id + 1}`, actual === p.expected, `expected=${p.expected} actual=${actual}`);
  }
}

// New #152 Maximum Product Subarray (Brute Force & Modified Kadane's DP) preset oracle checks
for (const visFile of [
  'max_product_subarray_bruteforce_visualizer.html',
  'max_product_subarray_kadane_dp_visualizer.html',
]) {
  const html = fs.readFileSync(path.join(visDir, visFile), 'utf8');
  const m = html.match(/const PRESETS = (\[[\s\S]*?\n        \]);/);
  const presets = m ? vm.runInNewContext(m[1]) : [];
  check(`${visFile} has presets`, presets.length === 7, `count=${presets.length}`);
  for (const p of presets) {
    let best = p.nums[0];
    for (let i = 0; i < p.nums.length; i++) {
      let prod = 1;
      for (let j = i; j < p.nums.length; j++) {
        prod *= p.nums[j];
        if (Object.is(prod, -0)) prod = 0;
        if (prod > best) best = prod;
      }
    }
    const actual = String(best);
    check(`${visFile} preset #${p.id + 1}`, actual === p.expected, `expected=${p.expected} actual=${actual}`);
  }
}

// New #438 Find All Anagrams (AlgoTrace) audio + trace oracle checks
{
  const html = fs.readFileSync(path.join(visDir, 'find_all_anagrams_algotrace_visualizer.html'), 'utf8');
  check('438 AlgoTrace has Audio + Haptics', /playStepCue/.test(html) && /btnAudio/.test(html) && /btnHaptics/.test(html));
  const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  const traceFn = vm.runInNewContext(scripts[1] + '\ntraceJava;');
  for (const [s, p, exp] of [
    ['cbaebabacd', 'abc', [0, 6]],
    ['abab', 'ab', [0, 1, 2]],
    ['ab', 'abc', []],
    ['baaab', 'aab', [0, 2]],
  ]) {
    const res = traceFn(s, p).result;
    check(`438 AlgoTrace trace (${s}, ${p})`, JSON.stringify(res) === JSON.stringify(exp), `got=${JSON.stringify(res)} exp=${JSON.stringify(exp)}`);
  }
}

// New #438 Find All Anagrams (Liquid Glass) preset oracle checks
for (const visFile of [
  'find_all_anagrams_sliding_window_visualizer.html',
  'find_all_anagrams_target_right_start_visualizer.html',
]) {
  const html = fs.readFileSync(path.join(visDir, visFile), 'utf8');
  const m = html.match(/const PRESETS = (\[[\s\S]*?\n        \]);/);
  const presets = m ? vm.runInNewContext(m[1]) : [];
  check(`${visFile} has presets`, presets.length === 7, `count=${presets.length}`);
  for (const p of presets) {
    const res = [];
    if (p.p.length <= p.s.length) {
      const fq = Array(26).fill(0), wn = Array(26).fill(0);
      for (let i = 0; i < p.p.length; i++) { fq[p.p.charCodeAt(i) - 97]++; wn[p.s.charCodeAt(i) - 97]++; }
      if (fq.every((v, j) => v === wn[j])) res.push(0);
      for (let i = p.p.length; i < p.s.length; i++) {
        wn[p.s.charCodeAt(i - p.p.length) - 97]--;
        wn[p.s.charCodeAt(i) - 97]++;
        if (fq.every((v, j) => v === wn[j])) res.push(i - p.p.length + 1);
      }
    }
    const actual = `[${res.join(', ')}]`;
    check(`${visFile} preset #${p.id + 1}`, actual === p.expected, `expected=${p.expected} actual=${actual}`);
  }
}

// New #643 Maximum Average Subarray I (Brute Force & Sliding Window) preset oracle checks
for (const visFile of [
  'max_average_subarray_i_bruteforce_visualizer.html',
  'max_average_subarray_i_sliding_window_visualizer.html',
]) {
  const html = fs.readFileSync(path.join(visDir, visFile), 'utf8');
  const m = html.match(/const PRESETS = (\[[\s\S]*?\n        \]);/);
  const presets = m ? vm.runInNewContext(m[1]) : [];
  check(`${visFile} has presets`, presets.length === 7, `count=${presets.length}`);
  for (const p of presets) {
    let best = -Infinity;
    for (let i = 0; i <= p.nums.length - p.k; i++) {
      let sum = 0;
      for (let j = i; j < i + p.k; j++) sum += p.nums[j];
      best = Math.max(best, sum / p.k);
    }
    const actual = best.toFixed(5);
    check(`${visFile} preset #${p.id + 1}`, actual === p.expected, `expected=${p.expected} actual=${actual}`);
  }
}

// New Binary Representation (32-Bit) preset oracle checks
for (const visFile of [
  'binary_rep_32bit_mod_div_visualizer.html',
  'binary_rep_32bit_bit_manipulation_visualizer.html',
]) {
  const html = fs.readFileSync(path.join(visDir, visFile), 'utf8');
  const m = html.match(/const PRESETS = (\[[\s\S]*?\n        \]);/);
  const presets = m ? vm.runInNewContext(m[1]) : [];
  check(`${visFile} has presets`, presets.length === 7, `count=${presets.length}`);
  for (const p of presets) {
    const actual = (p.n >>> 0).toString(2).padStart(32, '0');
    check(`${visFile} preset #${p.id + 1}`, actual === p.expected,
      `n=${p.n} expected=${p.expected} actual=${actual}`);
  }
}

// New Base Conversion (Any Base to Decimal) preset oracle checks
for (const visFile of [
  'base_conversion_horner_visualizer.html',
  'base_conversion_power_visualizer.html',
]) {
  const html = fs.readFileSync(path.join(visDir, visFile), 'utf8');
  const m = html.match(/const PRESETS = (\[[\s\S]*?\n        \]);/);
  const presets = m ? vm.runInNewContext(m[1]) : [];
  check(`${visFile} has presets`, presets.length === 7, `count=${presets.length}`);
  for (const p of presets) {
    const digitsValid = [...p.s].every((ch) => {
      const v = ch >= '0' && ch <= '9' ? ch.charCodeAt(0) - 48 : ch.charCodeAt(0) - 55;
      return v >= 0 && v < p.b;
    });
    const actual = String(parseInt(p.s, p.b));
    check(`${visFile} preset #${p.id + 1}`, digitsValid && actual === p.expected,
      `b=${p.b} s="${p.s}" digitsValid=${digitsValid} expected=${p.expected} actual=${actual}`);
  }
}

// New Armstrong Numbers preset oracle checks
for (const visFile of [
  'armstrong_number_string_visualizer.html',
  'armstrong_number_recursive_visualizer.html',
]) {
  const html = fs.readFileSync(path.join(visDir, visFile), 'utf8');
  const m = html.match(/const PRESETS = (\[[\s\S]*?\n        \]);/);
  const presets = m ? vm.runInNewContext(m[1]) : [];
  check(`${visFile} has presets`, presets.length === 7, `count=${presets.length}`);
  for (const p of presets) {
    const ds = String(p.n).split('').map(Number);
    const sum = ds.reduce((acc, d) => acc + Math.pow(d, ds.length), 0);
    const actual = String(sum === p.n);
    check(`${visFile} preset #${p.id + 1}`, actual === p.expected,
      `n=${p.n} sum=${sum} expected=${p.expected} actual=${actual}`);
  }
}

// New Sentence Palindrome preset oracle checks
for (const visFile of [
  'sentence_palindrome_two_pointers_visualizer.html',
  'sentence_palindrome_normalize_reverse_visualizer.html',
]) {
  const html = fs.readFileSync(path.join(visDir, visFile), 'utf8');
  const m = html.match(/const PRESETS = (\[[\s\S]*?\n        \]);/);
  const presets = m ? vm.runInNewContext(m[1]) : [];
  check(`${visFile} has presets`, presets.length === 7, `count=${presets.length}`);
  for (const p of presets) {
    const norm = [...p.s].filter((ch) => /^[\p{L}\p{N}]$/u.test(ch)).join('').toLowerCase();
    const rev = [...norm].reverse().join('');
    const actual = String(norm === rev);
    const normOk = p.norm === undefined ? true : p.norm === norm;
    check(`${visFile} preset #${p.id + 1}`, actual === p.expected && normOk,
      `s=${JSON.stringify(p.s)} expected=${p.expected} actual=${actual} norm=${JSON.stringify(norm)}`);
  }
}

// New Two Sum (GFG Pair with given Sum) preset oracle checks
for (const visFile of [
  'two_sum_pair_hashset_visualizer.html',
  'two_sum_pair_naive_visualizer.html',
  'two_sum_pair_two_pointers_visualizer.html',
  'two_sum_pair_binary_search_visualizer.html',
]) {
  const html = fs.readFileSync(path.join(visDir, visFile), 'utf8');
  const m = html.match(/const PRESETS = (\[[\s\S]*?\n        \]);/);
  const presets = m ? vm.runInNewContext(m[1]) : [];
  check(`${visFile} has presets`, presets.length === 7, `count=${presets.length}`);
  for (const p of presets) {
    const seen = new Set();
    let found = false;
    for (const x of p.arr) {
      if (seen.has(p.target - x)) { found = true; break; }
      seen.add(x);
    }
    check(`${visFile} preset #${p.id + 1}`, String(found) === p.expected,
      `[${p.arr.join(', ')}] target=${p.target} expected=${p.expected} actual=${found}`);
  }
}

// New Stream First Non-Repeating preset oracle checks
for (const visFile of [
  'stream_first_non_repeating_firstpos_visualizer.html',
  'stream_first_non_repeating_naive_visualizer.html',
]) {
  const html = fs.readFileSync(path.join(visDir, visFile), 'utf8');
  const m = html.match(/const PRESETS = (\[[\s\S]*?\n        \]);/);
  const presets = m ? vm.runInNewContext(m[1]) : [];
  check(`${visFile} has presets`, presets.length === 7, `count=${presets.length}`);
  for (const p of presets) {
    const freq = new Array(26).fill(0), q = [];
    let out = '';
    for (const ch of p.s) {
      freq[ch.charCodeAt(0) - 97]++;
      q.push(ch);
      while (q.length && freq[q[0].charCodeAt(0) - 97] > 1) q.shift();
      out += q.length ? q[0] : '#';
    }
    check(`${visFile} preset #${p.id + 1}`, out === p.expected,
      `s="${p.s}" expected="${p.expected}" actual="${out}"`);
  }
}

// New #1423 Maximum Points You Can Obtain from Cards preset oracle checks
for (const visFile of [
  'max_points_cards_sliding_window_visualizer.html',
  'max_points_cards_bruteforce_visualizer.html',
]) {
  const html = fs.readFileSync(path.join(visDir, visFile), 'utf8');
  const m = html.match(/const PRESETS = (\[[\s\S]*?\n        \]);/);
  const presets = m ? vm.runInNewContext(m[1]) : [];
  check(`${visFile} has presets`, presets.length === 7, `count=${presets.length}`);
  check(`${visFile} loads shared UI enhancement script`, html.includes('<script src="./_shared/dsa-ui-enhancements.js"></script>'));
  for (const p of presets) {
    let best = 0;
    for (let l = 0; l <= p.k; l++) {
      let sum = 0;
      for (let i = 0; i < l; i++) sum += p.cards[i];
      for (let i = 0; i < p.k - l; i++) sum += p.cards[p.cards.length - 1 - i];
      if (sum > best) best = sum;
    }
    check(`${visFile} preset #${p.id + 1}`, String(best) === p.expected,
      `cards=[${p.cards.join(', ')}] k=${p.k} expected=${p.expected} actual=${best}`);
  }
}

// =========================================================================
// 4. All 111 Catalog Problems Integrity Check
// =========================================================================
const probsRaw = fs.readFileSync('src/data/problems.ts', 'utf8');
const arrText = probsRaw.slice(probsRaw.indexOf('export const PROBLEMS'), probsRaw.lastIndexOf(';'));
const ids = [...arrText.matchAll(/^\s{4}"id":\s*"([^"]+)"/gm)].map((m) => m[1]);
const nums = [...arrText.matchAll(/^\s{4}"number":\s*(\d+)/gm)].map((m) => Number(m[1]));
const visUrls = [...arrText.matchAll(/"visualizerUrl":\s*"([^"]+)"/g)].map((m) => m[1]);
const dupIds = ids.filter((x, i) => ids.indexOf(x) !== i);
const dupNums = nums.filter((x, i) => nums.indexOf(x) !== i);
const missingVis = [...new Set(visUrls)].filter((u) => !fs.existsSync(path.join('public', u.replace(/^\//, ''))));

check('problems.ts non-empty', ids.length >= 111, `count=${ids.length}`);
check('problems.ts unique IDs', dupIds.length === 0, JSON.stringify(dupIds));
check('problems.ts unique numbers', dupNums.length === 0, JSON.stringify(dupNums));
check('problems.ts all visualizerUrls exist', missingVis.length === 0, JSON.stringify(missingVis));

const compRaw = fs.readFileSync('src/data/companyProblems.ts', 'utf8');
const idSet = new Set(ids);
const linkedBlock = compRaw.match(/COMPANY_LINKED_PROBLEM_IDS[^=]*=\s*new Set\(\[([\s\S]*?)\]\)/);
if (linkedBlock) {
  const linkedIds = [...linkedBlock[1].matchAll(/'([^']+)'|"([^"]+)"/g)].map((m) => m[1] || m[2]);
  const brokenLinks = linkedIds.filter((id) => !idSet.has(id));
  check('companyProblems.ts linked IDs all valid', brokenLinks.length === 0, JSON.stringify(brokenLinks));
}

// Unified JSON catalog check
const unified = JSON.parse(fs.readFileSync('public/data/unified-coding-catalog.json', 'utf8'));
check('unified-coding-catalog.json valid', Array.isArray(unified) ? unified.length > 4000 : (unified.problems?.length || unified.items?.length || Object.keys(unified).length) > 0);

// Strict TypeScript DSAProblem schema check (prevents Vercel tsc -b failures)
const { PROBLEMS } = await import('../src/data/problems.ts');
const ALLOWED_PROBLEM_KEYS = new Set([
  'id','number','title','slug','difficulty','categories','description',
  'inputFormat','outputFormat','constraints','examples','approach','flowSteps',
  'timeComplexity','timeComplexityExplanation','spaceComplexity','spaceComplexityExplanation',
  'visualizerUrl','solutions','infosys','addedDate','keyObservations','importantPattern',
  'commonMistakes','optimalApproach','relatedProblems','leetcodeUrl'
]);
const ALLOWED_EXAMPLE_KEYS = new Set(['exampleNumber','input','output','explanation','type']);
const ALLOWED_FLOW_KEYS = new Set(['step','title','description','stateSnapshot','highlight']);
const ALLOWED_SOL_KEYS = new Set(['id','label','badge','approach','timeComplexity','spaceComplexity','visualizerUrl','flowSteps']);
const ALLOWED_DIFF = new Set(['Easy','Medium','Hard']);
let schemaFails = 0;
for (const p of PROBLEMS) {
  const tag = `#${p.number} ${p.id}`;
  const bad = (msg) => { schemaFails++; check(`schema ${tag}: ${msg}`, false); };
  for (const k of Object.keys(p)) if (!ALLOWED_PROBLEM_KEYS.has(k)) bad(`unknown key ${k}`);
  for (const req of ['id','number','title','slug','difficulty','categories','description','examples','timeComplexity','timeComplexityExplanation','spaceComplexity','spaceComplexityExplanation','leetcodeUrl']) {
    if (p[req] === undefined) bad(`missing required field ${req}`);
  }
  if (!ALLOWED_DIFF.has(p.difficulty)) bad(`invalid difficulty ${p.difficulty}`);
  if (typeof p.leetcodeUrl !== 'string') bad('leetcodeUrl must be string');
  for (const [i, ex] of (p.examples || []).entries()) {
    if (typeof ex !== 'object' || ex === null) { bad(`examples[${i}] not object`); continue; }
    for (const k of Object.keys(ex)) if (!ALLOWED_EXAMPLE_KEYS.has(k)) bad(`examples[${i}] unknown key ${k}`);
    if (typeof ex.exampleNumber !== 'number' || typeof ex.input !== 'string' || typeof ex.output !== 'string' || typeof ex.explanation !== 'string' || (ex.type !== 'official' && ex.type !== 'illustrative')) {
      bad(`examples[${i}] invalid ProblemExample shape`);
    }
  }
  const checkFlowArr = (arr, loc) => {
    for (const [i, fsItem] of arr.entries()) {
      if (typeof fsItem !== 'object' || fsItem === null) { bad(`${loc}[${i}] expected FlowStep object, got ${typeof fsItem}`); continue; }
      for (const k of Object.keys(fsItem)) if (!ALLOWED_FLOW_KEYS.has(k)) bad(`${loc}[${i}] unknown key ${k}`);
      if (typeof fsItem.step !== 'number' || typeof fsItem.title !== 'string' || typeof fsItem.description !== 'string') {
        bad(`${loc}[${i}] invalid FlowStep shape`);
      }
    }
  };
  if (p.flowSteps) checkFlowArr(p.flowSteps, 'flowSteps');
  if (p.solutions) {
    for (const [si, sol] of p.solutions.entries()) {
      for (const k of Object.keys(sol)) if (!ALLOWED_SOL_KEYS.has(k)) bad(`solutions[${si}] unknown key ${k}`);
      for (const req of ['id','label','approach','timeComplexity','spaceComplexity']) {
        if (typeof sol[req] !== 'string') bad(`solutions[${si}] missing/bad ${req}`);
      }
      if (sol.flowSteps) checkFlowArr(sol.flowSteps, `solutions[${si}].flowSteps`);
    }
  }
}
check(`all ${PROBLEMS.length} problems match DSAProblem TypeScript schema`, schemaFails === 0, `${schemaFails} issues`);

console.log(`\n========================================`);
console.log(`QA SUITE COMPLETE: ${totalChecks} checks run | ${totalChecks - totalFails} PASSED | ${totalFails} FAILED`);
console.log(`========================================`);
process.exit(totalFails > 0 ? 1 : 0);
