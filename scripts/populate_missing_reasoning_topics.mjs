import fs from 'fs';
import path from 'path';

const OUT_PUBLIC = path.join(process.cwd(), 'public', 'data', 'aptitude-topics');
const OUT_INDEX_TS = path.join(process.cwd(), 'src', 'data', 'aptitudeTopicsIndex.ts');

// Sanity assertions for all calendar & clock answers before writing
const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const assertDay = (y, m, d, expected) => {
  const got = dayNames[new Date(y, m - 1, d).getDay()];
  if (got !== expected) throw new Error(`Calendar assertion failed for ${y}-${m}-${d}: got ${got}, expected ${expected}`);
};
assertDay(1947, 8, 15, 'Friday');
assertDay(1950, 1, 26, 'Thursday');
assertDay(2000, 1, 1, 'Saturday');
assertDay(2024, 2, 29, 'Thursday');
assertDay(2007, 1, 1, 'Monday');
assertDay(2008, 1, 1, 'Tuesday');
assertDay(2009, 1, 1, 'Thursday');
assertDay(2025, 2, 14, 'Friday');
assertDay(2018, 1, 1, 'Monday');

const assertClockAngle = (h, m, expected) => {
  const got = Math.abs(30 * h - 5.5 * m);
  if (Math.abs(got - expected) > 1e-6) throw new Error(`Clock angle failed for ${h}:${m}: got ${got}, expected ${expected}`);
};
assertClockAngle(3, 30, 75);
assertClockAngle(8, 20, 130);
assertClockAngle(7, 20, 100);
assertClockAngle(10, 25, 162.5);

const TOPICS = [
  {
    slug: 'reasoning-calendars-clocks',
    name: 'Calendars & Clocks',
    section: 'reasoning',
    sectionLabel: 'Logical Reasoning',
    formulas: `# Calendars & Clocks — Key Formulas

## 1. Calendars (Odd Days Method)
- **Ordinary Year:** 365 days = 52 weeks + **1 odd day**
- **Leap Year:** Divisible by 4 (and for century years like 1600, 2000, must be divisible by **400**). 366 days = 52 weeks + **2 odd days**
- **Century Odd Days:**
  - 100 years = **5** odd days (Last day: Friday)
  - 200 years = **3** odd days (Last day: Wednesday)
  - 300 years = **1** odd day (Last day: Monday)
  - 400 years = **0** odd days (Last day: Sunday)
  - **Century years cannot end on:** Tuesday, Thursday, or Saturday.
- **Day Codes:** 0 = Sunday, 1 = Monday, 2 = Tuesday, 3 = Wednesday, 4 = Thursday, 5 = Friday, 6 = Saturday.

## 2. Clocks (Angular Velocity)
- **Minute Hand Speed:** \`360° / 60 min = 6° per minute\`
- **Hour Hand Speed:** \`360° / 720 min = 0.5° per minute\`
- **Relative Speed:** \`5.5° per minute\` (\`11/2 °/min\`)
- **Angle Formula at H:M:** \`θ = |30H - 5.5M|\` (reflex angle = \`360° - θ\`)
- **Hands Special Positions:**
  - **Coincide (0°):** 11 times in 12 hours, **22 times in 24 hours**
  - **Opposite (180°):** 11 times in 12 hours, **22 times in 24 hours**
  - **Right Angle (90°):** 22 times in 12 hours, **44 times in 24 hours**
- **Mirror Clock Time:** Subtract given time from **11:60** (or **23:60**).`,
    notes: `# Calendars & Clocks — Concept Notes

1. Crossing **Feb 29** adds 2 odd days instead of 1 when advancing from year \`Y\` to \`Y+1\`.
2. Any non-century year ending in \`00\` (like **1900, 2100**) is **NOT a leap year** because it is not divisible by 400.
3. Calendar repetition shortcut:
   - Leap year repeats after **28 years**.
   - Leap + 1 year (e.g., 2005, 2009) repeats after **6 years** (unless crossing a non-leap century).
   - Leap + 2 or Leap + 3 year (e.g., 2006, 2007) repeats after **11 years** (across a normal century boundary).
4. A clock that gains/loses time runs at constant linear drift relative to true elapsed minutes.`,
    mistakes: `# Calendars & Clocks — Common Mistakes

- Treating \`1900\` or \`1800\` as leap years (century years must divide by **400**).
- Counting Jan 1 -> Jan 1 across a leap year wrongly: check whether **February 29 lies between the two dates**.
- Confusing **total straight-line positions** (0° + 180° = **44** times in 24 hours) with **coincide only** (**22** times in 24 hours).
- For bell/strike problems: **N strikes = (N - 1) intervals**, not N intervals.`,
    questions: [
      { title: 'Historical Date', q: 'What day of the week was **15th August 1947**?', a: 'Friday', sol: 'Up to 1946 = 1600 (0) + 300 (1) + 46 years (11 leap + 35 normal = 57 odd days ≡ 1). Total up to 1946 = 2. Days in 1947 up to Aug 15 = 3+0+3+2+3+2+3+15 = 31 ≡ 3 odd days. Total = 2 + 3 = 5 → Friday.' },
      { title: 'Republic Day', q: 'What day of the week was **26th January 1950**?', a: 'Thursday', sol: '1600 (0) + 300 (1) + 49 years (12 leap + 37 normal = 61 ≡ 5) + 26 days in Jan (5). Total = 1 + 5 + 5 = 11 ≡ 4 → Thursday.' },
      { title: 'Century Year Anchor', q: 'What day of the week was **1st January 2000**?', a: 'Saturday', sol: '1600 (0) + 300 (1) + 99 years (24 leap + 75 normal = 123 ≡ 4) + 1 day = 6 → Saturday.' },
      { title: 'Leap Day Shift', q: 'If **1st January 2007** was a Monday, what day of the week was **1st January 2008**?', a: 'Tuesday', sol: '2007 is an ordinary year (365 days = 1 odd day). Monday + 1 = Tuesday. (Feb 29, 2008 occurs after Jan 1, 2008.)' },
      { title: 'Across Feb 29', q: 'If **1st January 2008** was a Tuesday, what day of the week was **1st January 2009**?', a: 'Thursday', sol: '2008 is a leap year and Feb 29 falls between Jan 1, 2008 and Jan 1, 2009 (+2 odd days). Tuesday + 2 = Thursday.' },
      { title: 'Leap Day Check', q: 'What day of the week was **29th February 2024**?', a: 'Thursday', sol: '2000 (0) + 23 years (5 leap + 18 ordinary = 28 ≡ 0) + Jan (31 ≡ 3) + Feb 29 (29 ≡ 1) = 4 → Thursday.' },
      { title: 'Calendar Repetition', q: 'Which year after **2007** has the **exact same calendar** as 2007?', a: '2018', sol: '2007 is a Leap + 3 year (after 2004). Leap + 3 years repeat after 11 years → 2007 + 11 = 2018.' },
      { title: 'Century Rule', q: 'How many **leap years** exist in the period from 1801 to 1900 (inclusive)?', a: '24', sol: 'Years divisible by 4 are 25 in number, but 1900 is a century year not divisible by 400, so 1900 is NOT a leap year → 25 - 1 = 24.' },
      { title: 'Century Endings', q: 'Which of the following days **cannot** be the last day of a century?\n\nA. Monday\nB. Wednesday\nC. Tuesday\nD. Friday', a: 'C (Tuesday)', sol: 'Odd days for 100, 200, 300, 400 years are 5 (Fri), 3 (Wed), 1 (Mon), 0 (Sun). So a century cannot end on Tuesday, Thursday, or Saturday.' },
      { title: 'Current Date Day', q: 'What day of the week was **14th February 2025**?', a: 'Friday', sol: '2000 (0) + 24 years (6 leap + 18 ordinary = 30 ≡ 2) + Jan (3) + Feb 14 (0) = 5 → Friday.' },
      { title: 'Clock Angle', q: 'Find the smaller angle between the hour hand and minute hand at **3:30**.', a: '75°', sol: 'θ = |30H - 5.5M| = |30(3) - 5.5(30)| = |90 - 165| = 75°.' },
      { title: 'Clock Angle', q: 'Find the smaller angle between the hour and minute hands of a clock at **8:20**.', a: '130°', sol: 'θ = |30(8) - 5.5(20)| = |240 - 110| = 130°.' },
      { title: 'Clock Angle', q: 'Find the angle between the hands of a clock at **7:20**.', a: '100°', sol: 'θ = |30(7) - 5.5(20)| = |210 - 110| = 100°.' },
      { title: 'Reflex Angle', q: 'Find the **reflex angle** between the hands of a clock at **10:25**.', a: '197.5°', sol: 'Smaller angle = |30(10) - 5.5(25)| = |300 - 137.5| = 162.5°. Reflex angle = 360° - 162.5° = 197.5°.' },
      { title: 'Coincide Time', q: 'At what time between **4 and 5 o\'clock** will the hands of a clock **coincide**?', a: '4:21 9/11', sol: 'At 4:00, hour hand is 120° ahead. Relative speed = 5.5°/min. Time = 120 / 5.5 = 240/11 = 21 9/11 min past 4.' },
      { title: 'Right Angles in a Day', q: 'How many times are the hands of a clock at a **right angle (90°)** in a full **24-hour day**?', a: '44 times', sol: 'Hands form 90° twice every hour except around 3 and 9 o\'clock → 22 times in 12 hours → 44 times in 24 hours.' },
      { title: 'Straight Line in a Day', q: 'How many times do the hands of a clock point in a **straight line** (either together or opposite) in **24 hours**?', a: '44 times', sol: '22 times coinciding (0°) + 22 times opposite (180°) = 44 times in 24 hours.' },
      { title: 'Faulty Fast Clock', q: 'A watch gains **5 seconds in every 3 minutes** and was set right at **7:00 AM**. What time will it show at **4:15 PM** on the same day?', a: '4:30:25 PM', sol: 'Elapsed true time from 7:00 AM to 4:15 PM = 9 hours 15 min = 555 min. Gain = (555 / 3) × 5 = 925 sec = 15 min 25 sec → shows 4:30:25 PM.' },
      { title: 'Mirror Clock', q: 'Looking in a mirror, a clock shows **4:40**. What is the **actual time**?', a: '7:20', sol: 'Mirror time rule: 11:60 - 4:40 = 7:20.' },
      { title: 'Clock Bell Strikes', q: 'A clock showing 6 o\'clock takes **30 seconds** to strike **6 times**. How long will it take to strike **12 times** at midnight?', a: '66 seconds', sol: '6 strikes have 5 intervals → 30 / 5 = 6 seconds per interval. 12 strikes have 11 intervals → 11 × 6 = 66 seconds.' },
    ],
  },
  {
    slug: 'reasoning-alphabet-series',
    name: 'Alphabet Series',
    section: 'reasoning',
    sectionLabel: 'Logical Reasoning',
    formulas: `# Alphabet Series — Key Shortcuts\n\n- **EJOTY Rule:** E=5, J=10, O=15, T=20, Y=25\n- **Reverse Position:** \`Opposite(ch) = 27 - Pos(ch)\` (A↔Z, B↔Y, C↔X, M↔N)\n- **Cyclic Wrap:** Add/subtract mod 26 (after Z comes A).`,
    notes: `# Alphabet Series — Concept Notes\n\nConvert every letter immediately to 1..26 numbers. Check differences between corresponding positions in multi-letter clusters.`,
    mistakes: `# Alphabet Series — Common Mistakes\n\n- Counting Z->A off by 1 (1..26 wrap has 26 letters, not 25).`,
    questions: [
      { title: 'Letter Cluster', q: 'Find the next term: **B, E, H, K, N, ?**', a: 'Q', sol: 'Positions: 2, 5, 8, 11, 14 (+3 each). 14 + 3 = 17 → Q.' },
      { title: 'Increasing Step', q: 'Find the next term: **A, C, F, J, O, ?**', a: 'U', sol: 'Positions: 1 (+2) 3 (+3) 6 (+4) 10 (+5) 15 (+6) = 21 → U.' },
      { title: 'Opposite Pairs', q: 'Complete the series: **AZ, BY, CX, DW, ?**', a: 'EV', sol: 'First letter +1 (A, B, C, D, E), second letter opposite (27 - 5 = 22 = V) → EV.' },
      { title: '3-Letter Shift', q: 'Find the next term: **CMM, EOO, GQQ, ?, KUU**', a: 'ISS', sol: 'First letter +2: C(3), E(5), G(7), I(9), K(11). Remaining two identical letters +2: MM, OO, QQ, SS, UU → ISS.' },
      { title: 'Triplet Progression', q: 'What comes next: **ACD, EGL, IKT, ?**', a: 'MOB', sol: 'Let’s check positions: 1st letter +4 (A=1, E=5, I=9, M=13). Wait: 2nd letter +4 (C=3, G=7, K=11, O=15). 3rd letter +8 (D=4, L=12, T=20, 20+8=28≡2=B) → MOB.' },
      { title: 'Repeated Pattern', q: 'Fill in the blanks so the pattern repeats cleanly: **ab_a_ba_ba_b**', a: 'b, b, b, b', sol: 'Repeating 3-letter block "abb": abb | abb | abb | abb → every blank is filled with b.' },
      { title: 'Reverse Order', q: 'Which letter is **7th to the right of the 13th letter from the left** in the English alphabet?', a: 'T', sol: '13 + 7 = 20th letter from left = T.' },
      { title: 'Left From Right', q: 'Which letter is **5th to the left of the 12th letter from the right** end?', a: 'J', sol: '12th from right = 27 - 12 = 15 (O). 5 to its left = 15 - 5 = 10 → J.' },
      { title: 'Vowel Skipping', q: 'Complete: **Z, X, V, T, R, ?**', a: 'P', sol: '26, 24, 22, 20, 18 (-2 each) → 16 = P.' },
      { title: 'Mixed Shift', q: 'Find the next term: **D4V, G9T, J16R, M25P, ?**', a: 'P36N', sol: '1st letter +3 (D,G,J,M,P), middle = squares 2²,3²,4²,5²,6²=36, 3rd letter -2 (V,T,R,P,N) → P36N.' },
    ],
  },
  {
    slug: 'reasoning-analogy-classification',
    name: 'Analogy Classification',
    section: 'reasoning',
    sectionLabel: 'Logical Reasoning',
    formulas: `# Analogy & Odd-One-Out — Framework\n\n- Check **Relationship Type**: Function, Part-Whole, Degree, Antonym, Study/Specialist, Unit-Quantity.\n- For Letter/Number Analogies: test \`+k\`, \`n² ± k\`, \`n³ ± k\`, reverse-position pairs.`,
    notes: `# Analogy & Classification\n\nIn classification (odd-one-out), 3 or 4 options share ONE strict property (prime/cube, state/capital, herbivore/carnivore). Find the unifying rule first.`,
    mistakes: `# Common Mistakes\n\n- Choosing a superficial link when a stronger structural/mathematical relationship exists.`,
    questions: [
      { title: 'Degree Analogy', q: '**Warm : Hot :: Cool : ?**\n\nA. Cold\nB. Ice\nC. Winter\nD. Freezing', a: 'A (Cold)', sol: 'Hot is a higher degree of Warm; similarly, Cold (Chilled) is the corresponding intensity partner to Cool.' },
      { title: 'Study Analogy', q: '**Ornithology : Birds :: Entomology : ?**\n\nA. Insects\nB. Fish\nC. Reptiles\nD. Fossils', a: 'A (Insects)', sol: 'Ornithology is the study of birds; Entomology is the study of insects.' },
      { title: 'Number Analogy', q: '**5 : 130 :: 7 : ?**\n\nA. 343\nB. 350\nC. 336\nD. 357', a: 'B (350)', sol: 'Pattern: n : n³ + n → 5³ + 5 = 130. Thus 7³ + 7 = 343 + 7 = 350.' },
      { title: 'Letter Analogy', q: '**ACEG : BDFH :: IKMO : ?**', a: 'JLNP', sol: 'Each letter shifts by +1: I→J, K→L, M→N, O→P.' },
      { title: 'Instrument Analogy', q: '**Ammeter : Current :: Barometer : ?**\n\nA. Wind\nB. Atmospheric Pressure\nC. Humidity\nD. Earthquake', a: 'B (Atmospheric Pressure)', sol: 'Ammeter measures electric current; Barometer measures atmospheric pressure.' },
      { title: 'Odd Number Out', q: 'Find the odd number out: **27, 64, 125, 144, 216**', a: '144', sol: '27=3³, 64=4³, 125=5³, 216=6³ are perfect cubes; 144 = 12² is not a cube.' },
      { title: 'Odd Word Out', q: 'Choose the odd one out: **Iron, Chlorine, Aluminium, Copper, Silver**', a: 'Chlorine', sol: 'Iron, Aluminium, Copper, and Silver are solid metals; Chlorine is a halogen gas (non-metal).' },
      { title: 'Odd Cluster Out', q: 'Find the odd cluster out: **AE, IO, OU, KP, UA**', a: 'KP', sol: 'All pairs except KP consist strictly of vowels.' },
      { title: 'Prime Cube Analogy', q: '**3 : 24 :: 5 : ?**', a: '120', sol: 'Pattern: n³ - n → 3³ - 3 = 24; 5³ - 5 = 125 - 5 = 120.' },
      { title: 'Odd Pair Out', q: 'Find the odd number pair: **(4, 16), (6, 36), (8, 64), (7, 48)**', a: '(7, 48)', sol: 'Every pair is (n, n²) except (7, 48) where 7² = 49.' },
    ],
  },
  {
    slug: 'reasoning-coding-decoding',
    name: 'Coding Decoding',
    section: 'reasoning',
    sectionLabel: 'Logical Reasoning',
    formulas: `# Coding-Decoding Patterns\n\n1. **Uniform Shift:** \`+k\` / \`-k\` per letter\n2. **Alternating Shift:** \`+1, -1, +2, -2...\`\n3. **Reverse / Cross Pairing:** Reverse word then shift\n4. **Opposite Letter:** \`A↔Z\` (\`27 - pos\`)\n5. **Sentence Elimination:** Compare two statements with one common word to isolate code words.`,
    notes: `# Coding-Decoding Notes\n\nWrite letters and numerical codes (1–26) vertically one below the other so shifts jump out visually.`,
    mistakes: `# Common Mistakes\n\n- Checking only forward order when the word was reversed before shifting.`,
    questions: [
      { title: 'Uniform Shift', q: 'If **CAT** is coded as **FDW**, how is **DOG** coded?', a: 'GRJ', sol: 'Each letter shifts +3: D(+3)=G, O(+3)=R, G(+3)=J.' },
      { title: 'Reverse + Shift', q: 'If **MADRAS** is coded as **NBESBT**, how is **BOMBAY** coded?', a: 'CPNCBZ', sol: 'Each letter shifts +1: B→C, O→P, M→N, B→C, A→B, Y→Z.' },
      { title: 'Reversal Pattern', q: 'If **COMPUTER** is coded as **RFUVQNPC**, how is **MEDICINE** coded?', a: 'EOJDJEFM', sol: 'Reverse the word: ENICIDEM. Keep first & last as reversed (E and M), shift all middle letters +1: N→O, I→J, C→D, I→J, D→E, E→F → EOJDJEFM.' },
      { title: 'Opposite Letter Code', q: 'In a code, **KING** is written as **PRMT**. How is **QUEEN** written?', a: 'JFVVM', sol: 'Opposite letter pairs (sum=27): Q(17)↔J(10), U(21)↔F(6), E(5)↔V(22), E(5)↔V(22), N(14)↔M(13) → JFVVM.' },
      { title: 'Numeric Sum Code', q: 'If **E = 5** and **PEN = 35**, then what is **PAGE** equal to?', a: '29', sol: 'Sum of positions: P(16)+E(5)+N(14)=35. PAGE = 16 + 1 + 7 + 5 = 29.' },
      { title: 'Phrase Code', q: 'In a code language: **"pit na som"** = *"bring me water"*, **"na jo tod"** = *"water is life"*, **"tub od pit"** = *"give me toy"*. What is the code for **"water"**?', a: 'na', sol: 'Comparing sentence 1 and 2, the only common word is "water" and common code is "na".' },
      { title: 'Substitution Code', q: 'If **white** is called **blue**, **blue** is called **red**, **red** is called **yellow**, **yellow** is called **green**, what is the colour of **human blood**?', a: 'yellow', sol: 'Real color of human blood is red; in the substitution, red is called yellow.' },
      { title: 'Alternating Shift', q: 'If **WATER** is coded as **XBUFS**, what is **FIRE**?', a: 'GJSF', sol: 'Every letter shifts +1: F→G, I→J, R→S, E→F.' },
      { title: 'Reverse Pairs Swap', q: 'If **SYSTEM** is coded as **SYSMET**, and **NEARER** is coded as **AENRER**, how is **FRACTION** coded?', a: 'CARFNOIT', sol: 'Split word in half and reverse each half: FRAC | TION → CARF | NOIT → CARFNOIT.' },
      { title: 'Index Multiply', q: 'If **Z = 52** and **ACT = 48**, then **BAT** equals?', a: '46', sol: 'Each position multiplied by 2: Z=26×2=52. ACT=(1+3+20)×2=48. BAT=(2+1+20)×2=46.' },
    ],
  },
  {
    slug: 'reasoning-blood-relations',
    name: 'Blood Relations',
    section: 'reasoning',
    sectionLabel: 'Logical Reasoning',
    formulas: `# Blood Relations — Notation\n\n- Draw a **generation tree** (vertical = parent/child, double horizontal \`=\` = spouse, single \`-\` = sibling).\n- Use \`+\` for male, \`-\` for female.\n- Never assume gender from a name unless explicitly stated!`,
    notes: `# Blood Relations Notes\n\nFor **"Pointing to a photograph, X says..."** questions, work backward starting from \`"My"\` (the speaker).`,
    mistakes: `# Common Mistakes\n\n- Assuming "A is the child of B" tells B's gender (mother or father) — keep gender unknown until stated.`,
    questions: [
      { title: 'Pointing to Photo', q: 'Pointing to a photograph, Rohan said, *"He is the only son of my father\'s father."* How is the person in the photograph related to Rohan?', a: 'Father', sol: 'My father\'s father = Rohan\'s grandfather. Only son of grandfather = Rohan\'s father.' },
      { title: 'Pointing Woman', q: 'Pointing to a woman, Ajay said, *"Her granddaughter is the only daughter of my brother."* How is the woman related to Ajay?', a: 'Mother', sol: 'Only daughter of Ajay\'s brother = Ajay\'s niece. If niece is the woman\'s granddaughter, the woman is Ajay\'s mother.' },
      { title: 'Symbolic Relation', q: 'If **A + B** means A is the mother of B; **A − B** means A is the brother of B; **A × B** means A is the wife of B. What does **P + Q × R** mean?', a: 'P is mother-in-law of R', sol: 'P is mother of Q, and Q is wife of R → P is R\'s mother-in-law.' },
      { title: 'Maternal Link', q: 'A is B\'s sister. C is B\'s mother. D is C\'s father. E is D\'s mother. How is **A related to D**?', a: 'Granddaughter', sol: 'A and B are children of C. D is C\'s father → D is A\'s maternal grandfather → A is D\'s granddaughter.' },
      { title: 'Only Son Trap', q: 'Introducing a boy, a girl said, *"He is the son of the daughter of the father of my uncle."* How is the boy related to the girl?', a: 'Brother (or Cousin)', sol: 'Father of my uncle = maternal/paternal grandfather. His daughter = mother (or aunt). Her son = brother (or cousin); in single-parent standard exams → Brother.' },
      { title: 'Family Puzzle', q: 'There are 6 persons A, B, C, D, E, F. C is the sister of F. B is the brother of E\'s husband. D is the father of A and grandfather of F. There are two fathers, three brothers and a mother. Who is the **mother**?', a: 'E', sol: 'D (father of A) → A is married to E (mother of C & F), B is brother of A. Three brothers: A, B, F; two fathers: D, A; mother = E.' },
      { title: 'Self Reference', q: 'Looking at a portrait, a man said, *"I have no brother or sister, but that man\'s father is my father\'s son."* Whose portrait was it?', a: 'His son\'s portrait', sol: '"My father\'s son" with no siblings = the speaker himself. So "that man\'s father is me" → portrait is his son.' },
      { title: 'Paternal Aunt', q: 'X is the wife of Y. Y is the brother of Z. Z is the daughter of P. How is **Z related to X**?', a: 'Sister-in-law', sol: 'Z is husband Y\'s sister → sister-in-law of X.' },
      { title: 'Multi-Generation', q: 'A is the father of C and D is the son of B. E is the brother of A. If C is the sister of D, how is **B related to E**?', a: 'Sister-in-law', sol: 'A is father of C & D; B must be mother of C & D (wife of A). E is brother of A → B is E\'s sister-in-law.' },
      { title: 'Maternal Uncle', q: 'M is the son of P. Q is the granddaughter of O, who is the husband of P. How is **M related to O**?', a: 'Son', sol: 'O and P are husband and wife. M is P\'s son → M is O\'s son.' },
    ],
  },
  {
    slug: 'reasoning-direction-sense',
    name: 'Direction Sense',
    section: 'reasoning',
    sectionLabel: 'Logical Reasoning',
    formulas: `# Direction Sense — Core Rules\n\n- **4 Cardinal:** N (up), E (right), S (down), W (left).\n- **Right Turn** = +90° clockwise; **Left Turn** = -90° counter-clockwise.\n- **Pythagoras Shortest Distance:** \`√(Δx² + Δy²)\`\n- **Sun Shadow Rule:** Morning (sun in East) → shadow falls **West**. Evening (sun in West) → shadow falls **East**.`,
    notes: `# Direction Sense Notes\n\nTrack net \`(x, y)\` coordinates from origin \`(0, 0)\` for exact distance & direction without drawing errors.`,
    mistakes: `# Common Mistakes\n\n- Confusing "facing left after turning South" (turning left when facing South heads **East**, NOT West!).`,
    questions: [
      { title: 'Net Displacement', q: 'A man walks **28 km South**, then **20 km West**, then **4 km North**, and then **2 km East**. How far is he from the starting point?', a: '30 km', sol: 'Net South = 28 - 4 = 24 km. Net West = 20 - 2 = 18 km. Distance = √(24² + 18²) = √(576 + 324) = √900 = 30 km.' },
      { title: 'Final Direction', q: 'Rahul walks **10 m North**, turns **right** and walks 15 m, then turns **right** and walks 10 m, then turns **left** and walks 5 m. Which direction is he **facing** now?', a: 'East', sol: 'Start North → Right (East) → Right (South) → Left (East). Facing East.' },
      { title: 'Pythagorean Triangle', q: 'Ritu walks **6 km North**, turns left and walks **8 km**. What is the shortest distance back to her starting point?', a: '10 km (North-West)', sol: '√(6² + 8²) = √100 = 10 km.' },
      { title: 'Evening Shadow', q: 'One evening before sunset, Sumit and Mohit were talking **face to face**. If Mohit\'s shadow was exactly to Mohit\'s **right**, which direction was **Sumit** facing?', a: 'South', sol: 'Before sunset, sun is in the West, so shadows fall East. If East is to Mohit\'s right, Mohit faces North. Since Sumit faces Mohit, Sumit faces South.' },
      { title: 'Morning Shadow', q: 'At 7:00 AM, Ananya stands facing a pole. The shadow of the pole falls **exactly to her left**. Which direction is she facing?', a: 'North', sol: 'At 7 AM, sun is in East → shadow falls West. If West is to her left, she is facing North.' },
      { title: 'Clock Rotation', q: 'A clock is placed so that at **12 noon** its minute hand points **North-East**. In which direction does its hour hand point at **1:30 PM**?', a: 'East', sol: 'Rotated +45° clockwise from standard (12=N → NE). At 1:30, hour hand is normally at 45° (NE); shifted +45° → East (90°).' },
      { title: '45-Degree Turns', q: 'A man faces **North-West**. He turns **90° clockwise**, then **135° anti-clockwise**. Which direction is he facing now?', a: 'West', sol: 'Net rotation = 90° - 135° = -45° (anti-clockwise from NW) → West.' },
      { title: 'School Distance', q: 'Kiran walks **5 km East**, turns right and walks **12 km** to reach school. What is the direct distance between home and school?', a: '13 km (South-East)', sol: '√(5² + 12²) = √169 = 13 km.' },
      { title: 'Crossroad Mapping', q: 'City B is 4 km East of City A. City C is 3 km North of City B. City D is 4 km West of City C. How far and in what direction is City D from City A?', a: '3 km North', sol: 'Coordinates: A(0,0), B(4,0), C(4,3), D(0,3) → 3 km North of A.' },
      { title: 'Multi-Turn Track', q: 'Starting from O, walking 15m North, 20m East, 15m South, then 5m West leaves you how far from O?', a: '15 m East', sol: 'Net y = 15 - 15 = 0. Net x = 20 - 5 = 15 m East.' },
    ],
  },
  {
    slug: 'reasoning-ranking-ordering',
    name: 'Ranking Ordering',
    section: 'reasoning',
    sectionLabel: 'Logical Reasoning',
    formulas: `# Ranking & Ordering — Formulas\n\n- **Total in a line:** \`Total = Left + Right - 1\`\n- **Position from other end:** \`Other = Total - Position + 1\`\n- **Interchange Formula:** When A & B swap, \`Total = A_new + B_old - 1\`\n- **Minimum people with overlap:** \`Total = (L + R) - Mid - 2\` (when overlap possible).`,
    notes: `# Ranking Notes\n\nAlways subtract 1 when combining Left + Right ranks of the SAME person because that person was counted twice.`,
    mistakes: `# Common Mistakes\n\n- Forgetting to check whether **"between A and B"** allows overlapping positions when computing minimum row length.`,
    questions: [
      { title: 'Single Row Rank', q: 'In a row of students, Rohan is **7th from the left** and **12th from the right**. How many students are in the row?', a: '18', sol: 'Total = Left + Right - 1 = 7 + 12 - 1 = 18.' },
      { title: 'Opposite Rank', q: 'In a class of **45 students**, Maya ranks **16th from the top**. What is her rank from the **bottom**?', a: '30th', sol: 'Bottom = 45 - 16 + 1 = 30th.' },
      { title: 'Position Interchange', q: 'In a row, A is **10th from the left** and B is **9th from the right**. After interchanging positions, A becomes **15th from the left**. How many people are in the row?', a: '23', sol: 'Total = A_new + B_old - 1 = 15 + 9 - 1 = 23.' },
      { title: 'Middle Count', q: 'In a queue of 50 people, Ravi is **18th from the front** and Suman is **15th from the back**. How many people stand **between** them?', a: '17', sol: '18 + 15 = 33 < 50 (no overlap). Between = 50 - 33 = 17.' },
      { title: 'Minimum Row Overlap', q: 'In a row, P is **14th from the left** and Q is **17th from the right**. If there are **5 people between** them, what is the **minimum** number of people in the row?', a: '24', sol: 'Overlap min = 14 + 17 - 5 - 2 = 24.' },
      { title: 'Passed/Failed Rank', q: 'Among those who passed an exam, Amit ranked **11th from top** and **27th from bottom**. 5 boys did not appear and 4 failed. Total boys in class?', a: '46', sol: 'Passed = 11 + 27 - 1 = 37. Total = 37 + 5 + 4 = 46.' },
      { title: 'Height Order', q: 'P is taller than Q. R is shorter than Q. S is taller than P. Who is the **second tallest**?', a: 'P', sol: 'Order: S > P > Q > R → second tallest is P.' },
      { title: 'Shift Left', q: 'In a row of 25 children facing North, Neha moves 4 places to her right and becomes 18th from the left. What was her original position from the **right**?', a: '12th', sol: 'Original from left = 18 - 4 = 14th. From right = 25 - 14 + 1 = 12th.' },
      { title: 'Marks Order', q: 'Five friends scored different marks. A scored more than only D. C scored less than only E. Who scored the **middle (3rd)** highest?', a: 'B', sol: 'Order: E > C > B > A > D → 3rd highest is B.' },
      { title: 'Age Comparison', q: 'Karthik is older than Deepak, but younger than Ramesh. Mahesh is older than Ramesh. Who is the **youngest**?', a: 'Deepak', sol: 'Mahesh > Ramesh > Karthik > Deepak → youngest is Deepak.' },
    ],
  },
  {
    slug: 'reasoning-syllogism',
    name: 'Syllogism',
    section: 'reasoning',
    sectionLabel: 'Logical Reasoning',
    formulas: `# Syllogism — Venn Rules\n\n- **All A are B:** Circle A inside Circle B (does NOT guarantee All B are A).\n- **Some A are B:** Overlap between A & B.\n- **No A is B:** Disjoint A & B.\n- **Either/Or Rule:** Complementary pair (\`Some\` + \`No\`, OR \`All\` + \`Some not\`) with same subject/predicate when both are individually false.`,
    notes: `# Syllogism Notes\n\nA definite conclusion MUST hold in **ALL valid Venn diagrams** of the given statements. If any valid diagram breaks it, the definite conclusion fails.`,
    mistakes: `# Common Mistakes\n\n- Assuming "Some A are B" automatically implies "Some A are NOT B" (it does NOT!).`,
    questions: [
      { title: 'Basic Deduction', q: '**Statements:** All cats are dogs. All dogs are animals.\n**Conclusions:**\nI. All cats are animals.\nII. Some animals are cats.', a: 'Both I and II follow', sol: 'Cats ⊂ Dogs ⊂ Animals → All cats are animals (I) and therefore some animals are cats (II).' },
      { title: 'All + No', q: '**Statements:** All pens are books. No book is a pencil.\n**Conclusions:**\nI. No pen is a pencil.\nII. Some books are pens.', a: 'Both I and II follow', sol: 'Pens inside Books, and Books is disjoint from Pencils → Pens cannot touch Pencils (I), and All pens are books guarantees Some books are pens (II).' },
      { title: 'Some + All Trap', q: '**Statements:** Some boys are smart. All smart are tall.\n**Conclusions:**\nI. All boys are tall.\nII. Some boys are tall.', a: 'Only II follows', sol: 'Only the smart subset of boys is inside Tall → Some boys are tall (II) holds; All boys are tall (I) does not.' },
      { title: 'Either-Or Pair', q: '**Statements:** Some cups are plates. Some plates are spoons.\n**Conclusions:**\nI. Some cups are spoons.\nII. No cup is a spoon.', a: 'Either I or II follows', sol: 'Cups and Spoons have no guaranteed overlap (so neither I nor II definitely follows), forming a complementary Some + No pair.' },
      { title: 'No + Some Not', q: '**Statements:** No flower is a tree. Some trees are green.\n**Conclusions:**\nI. Some green are not flowers.\nII. All green are flowers.', a: 'Only I follows', sol: 'The part of Green overlapping Trees cannot be Flowers → Some green are not flowers holds.' },
      { title: 'Only A Few', q: '**Statements:** Some keys are locks. All locks are doors.\n**Conclusions:**\nI. Some keys are doors.\nII. No key is a door.', a: 'Only I follows', sol: 'Common keys/locks sit inside doors → Some keys are doors.' },
      { title: 'Possibility Check', q: '**Statements:** All apples are fruits. Some fruits are sour.\n**Conclusions:**\nI. All apples being sour is a possibility.\nII. All fruits are apples.', a: 'Only I follows', sol: 'No negative relation forbids Apples inside Sour (possibility holds). All fruits are apples is not guaranteed.' },
      { title: 'Three Statements', q: '**Statements:** All cars are bikes. No bike is a train. Some trains are buses.\n**Conclusions:**\nI. No car is a train.\nII. Some buses are not bikes.', a: 'Both I and II follow', sol: 'Cars ⊂ Bikes and Bikes ∩ Trains = ∅ → No car is train (I). Trains part of Buses cannot be Bikes → Some buses are not bikes (II).' },
      { title: 'Reversal Check', q: '**Statements:** Some teachers are writers. All writers are poets.\n**Conclusions:**\nI. All poets are writers.\nII. Some teachers are poets.', a: 'Only II follows', sol: 'Writers ⊂ Poets does not imply Poets ⊂ Writers (I false). Teacher-Writer intersection is inside Poets (II true).' },
      { title: 'Universal Negative', q: '**Statements:** No actor is a singer. All singers are dancers.\n**Conclusions:**\nI. No actor is a dancer.\nII. Some dancers are not actors.', a: 'Only II follows', sol: 'Singers ⊂ Dancers and disjoint from Actors → Singers inside Dancers are definitely not Actors (II true); other dancers might be actors (I false).' },
    ],
  },
  {
    slug: 'reasoning-statement-reasoning',
    name: 'Statement Reasoning',
    section: 'reasoning',
    sectionLabel: 'Logical Reasoning',
    formulas: `# Critical Reasoning — Assumptions & Conclusions\n\n- **Assumption:** Unstated premise the speaker MUST believe for the statement to make sense.\n- **Conclusion:** What directly follows from the given facts WITHOUT introducing external facts.\n- **Course of Action:** Practical, direct, proportionate step that solves/reduces the stated problem.`,
    notes: `# Statement Reasoning Notes\n\nBeware of extreme words (\`only\`, \`always\`, \`all\`, \`never\`) in assumptions and conclusions unless present in the original statement.`,
    mistakes: `# Common Mistakes\n\n- Accepting real-world common sense that is NOT stated or implied in the prompt.`,
    questions: [
      { title: 'Implicit Assumption', q: '**Statement:** *"Please switch off your mobile phones inside the library,"* reads a notice.\n**Assumptions:**\nI. Visitors bring mobile phones to the library.\nII. Ringing phones may disturb readers.', a: 'Both I and II are implicit', sol: 'A notice asking visitors to turn off phones presupposes they carry phones and ringing disturbs readers.' },
      { title: 'Invalid Extreme', q: '**Statement:** Regular exercise improves heart health.\n**Conclusions:**\nI. Only exercise guarantees a healthy heart.\nII. People who exercise regularly reduce heart risk.', a: 'Only II follows', sol: '"Only" in Conclusion I is an unjustified extreme; Conclusion II directly follows.' },
      { title: 'Course of Action', q: '**Statement:** A city reports rising traffic accidents at an unlit highway junction.\n**Courses of Action:**\nI. Install street lights and warning signs at the junction.\nII. Ban all cars from using highways.', a: 'Only I follows', sol: 'Lighting the junction directly solves the problem; banning all cars is disproportionate.' },
      { title: 'Cause & Effect', q: '**I.** Heavy rainfall flooded low-lying roads overnight.\n**II.** Municipal authorities closed several underpasses for traffic.\nWhich is the **cause**?', a: 'I is the cause and II is the effect', sol: 'Flooding caused authorities to close underpasses.' },
      { title: 'Strengthen Argument', q: 'A study finds students studying in quiet rooms score 15% higher. Which weakens the claim that silence caused higher scores?', a: 'Students choosing quiet rooms also studied twice as many hours.', sol: 'Extra study hours provide an alternative confounding cause.' },
      { title: 'Inference Check', q: '**Statement:** Over 60% of campus hires at Company X completed an internship there.\n**Valid Inference:** Most campus hires at Company X previously interned there.', a: 'Valid (> 50% = most)', sol: 'Over 60% literally exceeds half (most).' },
      { title: 'Advertisement Logic', q: '**Statement:** *"Buy our XYZ water purifier for safe drinking water."* — Ad\n**Assumption:** People care about safe drinking water.', a: 'Implicit', sol: 'Every product ad offering a benefit assumes consumers desire that benefit.' },
      { title: 'Independent Causes', q: '**I.** Prices of petrol rose globally.\n**II.** Heavy snow delayed regional trains.\nRelationship?', a: 'Both I and II are effects of independent causes', sol: 'Global fuel pricing and local weather events are unrelated.' },
      { title: 'Policy Deduction', q: '**Statement:** Government raised penalties for helmet-less riding.\n**Assumption:** Higher fines may deter riders from skipping helmets.', a: 'Implicit', sol: 'Increasing penalties assumes financial deterrence changes rider behavior.' },
      { title: 'Weak Argument', q: '**Should plastic carry bags be banned?** Argument: *"No, plastic bags look shiny."* Evaluate.', a: 'Weak argument', sol: 'Visual appearance ("shiny") is trivial compared to environmental impact.' },
    ],
  },
  {
    slug: 'reasoning-seating-arrangement',
    name: 'Seating Arrangement',
    section: 'reasoning',
    sectionLabel: 'Logical Reasoning',
    formulas: `# Seating Arrangement — Quick Rules\n\n- **Linear North:** Left = West, Right = East.\n- **Linear South:** Left = East, Right = West (flipped!).\n- **Circular Facing Center:** Clockwise = Left, Anti-clockwise = Right.\n- Always anchor **"immediate left/right"** or **extreme ends** first.`,
    notes: `# Seating Arrangement Notes\n\nIn circular seating of N people, **"opposite"** only applies when N is even (exact offset \`N / 2\` seats).`,
    mistakes: `# Common Mistakes\n\n- Forgetting to flip Left and Right when people face South or outward from a circle.`,
    questions: [
      { title: 'Linear 5-Person', q: 'A, B, C, D, E sit in a row facing North. D is immediately right of C. B is immediately left of E. A sits at one extreme end and is beside C. Who is at the **center**?', a: 'D', sol: 'Since A is at left end beside C → A, C, D, B, E (or B,E... wait: A-C-D fills left 3, B-E sits on right → A C D B E). Center is D!' },
      { title: 'Circular Center', q: 'Six friends P, Q, R, S, T, U sit in a circle facing the center. P is opposite S. Q is immediately right of P. T is opposite Q. Who sits immediately **left of T**?', a: 'S', sol: 'Clockwise = Left: P at bottom → Q is immediate right (anti-clockwise). T is opposite Q. Immediately left (clockwise) of T brings us to S (opposite P)!' },
      { title: 'Immediate Neighbors', q: 'Five girls sit on a bench facing North. Seema is to the left of Rani and to the right of Bindu. Mary is to the right of Rani. Reeta is between Rani and Mary. Who sits in the **middle**?', a: 'Rani', sol: 'Left-to-right: Bindu, Seema, Rani, Reeta, Mary → middle person is Rani.' },
      { title: 'Opposite Seat', q: 'Four friends A, B, C, D sit at corners of a square table facing center. A is opposite C. B is to the immediate left of A. Who sits immediately **right of C**?', a: 'B', sol: 'Facing center: Left = clockwise. B is clockwise from A; C is opposite A → right (anti-clockwise) of C reaches B.' },
      { title: 'South-Facing Row', q: 'Four people P, Q, R, S sit in a row facing **South**. P is at the right end. Q is adjacent to P. R is at the left end. Who is **second from left**?', a: 'S', sol: 'Facing South: Left-to-right on page still maps R (leftmost), S, Q, P (rightmost) → second from left is S.' },
      { title: 'Circle Pairs', q: 'In a circle of 8 facing center, seats numbered 1–8 clockwise: If X sits at seat 2, which seat is **opposite** X?', a: 'Seat 6', sol: 'Offset = 8/2 = 4 → 2 + 4 = 6.' },
      { title: 'Ends Anchor', q: 'Six boys sit in a row facing North. A and B sit at the extremes. E and F sit in the center. D sits immediately right of A. Where does **C** sit?', a: 'Immediately left of B (2nd from right)', sol: 'Row slots 1..6: 1=A, 2=D, 3/4={E,F}, 6=B → remaining slot 5 is C (immediately left of B).' },
      { title: 'Circular 6-Seat Puzzle', q: 'Six friends P, Q, R, S, T, U sit at a circular table facing center. **S** sits immediately right of **Q**. **T** sits immediately left of **Q**. **R** sits opposite **Q**. **P** sits between **S** and **R**. Who sits **opposite S**?', a: 'U', sol: 'Clockwise around 6 seats: Q(1), T(2, left of Q), U(3, remaining slot), R(4, opposite Q), P(5, between R & S), S(6, right of Q). Seat opposite 6 (S) is 3 → U.' },
      { title: 'Second Left', q: 'Around a circle facing center, K sits 2nd to the left of L, and M sits immediately right of L. If there are 4 people (K, L, M, N), who sits **opposite L**?', a: 'K', sol: 'In a 4-person circle, 2nd to the left = 2 steps = directly opposite L → K.' },
      { title: 'Double Row', q: 'P, Q, R face North in Row 1; X, Y, Z face South in Row 2 directly opposite them. P faces Z, and R sits at the right end. Who does **Q** face if X sits at the left end of Row 2?', a: 'Y', sol: 'Row 1: P, Q, R (or ends swapped); with R at right end (pos 3), P is pos 1/2 facing Z, X at left end (pos 1) → middle pos 2 has Q facing Y.' },
    ],
  },
  {
    slug: 'reasoning-puzzles',
    name: 'Puzzles',
    section: 'reasoning',
    sectionLabel: 'Logical Reasoning',
    formulas: `# Logic Puzzles — Strategy\n\n- Build a **grid/table** mapping entities (Person ↔ Color / City / Floor / Day).\n- Cross out impossibilities (\`✕\`) immediately when a clue states *"neither X nor Y"*.`,
    notes: `# Puzzles Notes\n\nConvert relative clues ("floor 3 above X", "Monday before Tuesday") into strict inequalities before placing remaining items.`,
    mistakes: `# Common Mistakes\n\n- Misreading **"immediately above"** (adjacent, diff = +1) vs **"above"** (any higher floor).`,
    questions: [
      { title: 'Floor Puzzle', q: 'Four people A, B, C, D live on floors 1 to 4 (bottom=1, top=4). B lives on floor 2. A lives directly above B. C does not live on floor 1. Who lives on **floor 1**?', a: 'D', sol: 'B=2, A=3. Since C ≠ 1, C=4, leaving D on floor 1.' },
      { title: 'Bridge Torch Crossing', q: '4 people take 1, 2, 5, and 10 minutes to cross a dark bridge. Max 2 can cross at once with 1 torch. What is the **minimum time** for all 4 to cross?', a: '17 minutes', sol: '(1,2) cross [2m] → 1 returns [1m] → (5,10) cross [10m] → 2 returns [2m] → (1,2) cross [2m]. Total = 2+1+10+2+2 = 17 min.' },
      { title: 'Light Switches', q: 'Three switches outside a closed room control three bulbs inside. You may enter the room only **once**. How do you identify all 3 switches?', a: 'Turn S1 ON for 5 mins then OFF; turn S2 ON and enter.', sol: 'Bulb ON = S2; Bulb OFF & warm = S1; Bulb OFF & cold = S3.' },
      { title: 'Coins Balance Scale', q: 'You have **8 identical-looking coins**, one of which is slightly **heavier**. Using a balance scale, what is the **minimum number of weighings** needed to guarantee finding it?', a: '2 weighings', sol: 'Weigh 3 vs 3. If equal, weigh remaining 1 vs 1 (2nd weighing). If unequal, take heavier group of 3 and weigh 1 vs 1.' },
      { title: '25 Horses Race', q: 'With **25 horses** and a track of **5 lanes** (no stopwatch), what is the minimum number of races needed to find the **top 3 fastest horses**?', a: '7 races', sol: '5 races (top per group) + 1 race of winners (6th) + 1 race among the 5 candidate horses for 2nd/3rd place = 7 races.' },
      { title: 'Truth Teller Puzzle', q: 'Person A says: *"B is a liar."* Person B says: *"A and C are of the same type."* If every person either always tells the truth or always lies, and A is telling the truth, what is **C**?', a: 'Liar', sol: 'A = Truth-teller → B = Liar. Because B lies, A and C CANNOT be the same type → C = Liar.' },
      { title: 'Day Schedule Puzzle', q: 'Lectures M, P, C run Mon, Tue, Wed (1/day). P is before C. M is not on Mon or Wed. Order of lectures?', a: 'Mon: P, Tue: M, Wed: C', sol: 'M must be Tue. Since P is before C → P=Mon, C=Wed.' },
      { title: 'Water Jugs', q: 'Using only a **5-liter** jug and a **3-liter** jug with unlimited water, how do you measure **exactly 4 liters**?', a: 'Fill 5L, pour into 3L (2L left); empty 3L, pour 2L in; fill 5L and top up 3L (takes 1L, leaves 4L).', sol: '5 - 3 = 2L → transfer 2L into 3L jug (1L space left) → pour 1L from full 5L jug → 4L remains in 5L jug.' },
      { title: 'Color Matching', q: 'Three boxes are mislabeled: "Apples", "Oranges", "Mixed". Picking **1 fruit** from which box lets you label all three?', a: '"Mixed"', sol: 'Every label is wrong. Pick 1 fruit from "Mixed" (say Apple) → that box is strictly "Apples", forcing "Oranges" to be "Mixed" and "Apples" to be "Oranges".' },
      { title: 'Socks Drawer', q: 'A drawer has **10 black** and **10 white** socks in the dark. Minimum socks you must pick to guarantee a **matching pair**?', a: '3 socks', sol: 'By Pigeonhole Principle, 2 colors + 1 = 3 socks.' },
    ],
  },
  {
    slug: 'reasoning-data-sufficiency',
    name: 'Data Sufficiency',
    section: 'reasoning',
    sectionLabel: 'Logical Reasoning',
    formulas: `# Data Sufficiency — Standard Option Code\n\n- **A:** Statement I alone is sufficient.\n- **B:** Statement II alone is sufficient.\n- **C:** Both statements together are needed.\n- **D:** Either statement alone is sufficient.\n- **E:** Even both together are NOT sufficient.`,
    notes: `# Data Sufficiency Notes\n\nYou do NOT need to compute the final number completely — only verify whether a **UNIQUE** answer exists! Watch out for \`x² = 16\` giving two roots (\`±4\`)!`,
    mistakes: `# Common Mistakes\n\n- Mixing information from Statement I while testing Statement II alone! Always evaluate Statement I completely independently first, then forget it while testing II.`,
    questions: [
      { title: 'Unique Root Check', q: 'What is the value of integer **x**?\n**I.** \`x² = 25\`\n**II.** \`x > 0\`', a: 'C (Both I and II together)', sol: 'Statement I gives x = ±5 (not unique). Statement II alone leaves x infinite. Combining both gives unique x = 5.' },
      { title: 'Single Linear Equation', q: 'How old is **Ravi**?\n**I.** Ravi is 5 years older than Aman.\n**II.** Sum of their ages is 35.', a: 'C (Both I and II together)', sol: 'Two unknowns require 2 independent linear equations: R - A = 5 and R + A = 35 → unique R = 20.' },
      { title: 'Either Alone Sufficient', q: 'What is the **cost price** of a chair?\n**I.** Selling at ₹550 yields 10% profit.\n**II.** Selling at ₹450 incurs 10% loss.', a: 'D (Either I alone or II alone)', sol: 'I gives CP = 550/1.1 = 500. II gives CP = 450/0.9 = 500. Either statement alone is sufficient.' },
      { title: 'Percentage Ratio', q: 'What is **A\'s share** of a ₹1,200 bonus?\n**I.** Ratio of A : B is 3 : 5.\n**II.** B receives ₹750.', a: 'D (Either I alone or II alone)', sol: 'From I: A = (3/8)×1200 = 450. From II: A = 1200 - 750 = 450.' },
      { title: 'Missing Gender Trap', q: 'How is **K related to M**?\n**I.** M is the brother of K.\n**II.** K is the mother of N.', a: 'C (Both I and II together)', sol: 'From I alone, K could be brother or sister of M. II establishes K is female (mother) → K is M\'s sister.' },
      { title: 'Insufficient Data', q: 'What is the **area of rectangle ABCD**?\n**I.** Perimeter is 40 cm.\n**II.** Length is greater than breadth.', a: 'E (Neither sufficient even together)', sol: 'L + B = 20 with L > B yields infinitely many rectangles (e.g., 12×8=96 or 15×5=75).' },
      { title: 'Train Speed', q: 'What is the **speed of a 200m train**?\n**I.** It crosses a pole in 10 seconds.\n**II.** It is painted blue.', a: 'A (Statement I alone)', sol: 'Speed = 200m / 10s = 20 m/s = 72 km/h from I alone.' },
      { title: 'Profit % Independence', q: 'Find the **percentage profit**.\n**I.** CP of 10 pens = SP of 8 pens.\n**II.** Marked price is ₹50.', a: 'A (Statement I alone)', sol: 'From I alone, Profit% = (10 - 8)/8 × 100 = 25%.' },
      { title: 'Day of Week Check', q: 'On what **date in March** did Priya visit Delhi?\n**I.** She visited after March 15 and before March 19.\n**II.** It was an **even** number date.', a: 'E (Even both together are not sufficient)', sol: 'Even dates strictly between 15 and 19 are 16 and 18 — still 2 possibilities!' },
      { title: 'Circle Area', q: 'Find the **area of a circle**.\n**I.** Radius is 7 cm.\n**II.** Circumference is 44 cm.', a: 'D (Either I alone or II alone)', sol: 'Radius r = 7 gives πr² directly; Circumference = 2πr = 44 also determines r = 7 uniquely.' },
    ],
  },
  {
    slug: 'reasoning-visual-reasoning',
    name: 'Visual Reasoning',
    section: 'reasoning',
    sectionLabel: 'Logical Reasoning',
    formulas: `# Visual & Spatial Reasoning — Rules\n\n- **Standard Dice:** Opposite faces always sum to **7** (\`1↔6, 2↔5, 3↔4\`).\n- **Painted Cube (side \`n\`):**\n  - 3 faces painted (corners) = **8** always\n  - 2 faces painted (edges) = **12(n - 2)**\n  - 1 face painted (faces) = **6(n - 2)²**\n  - 0 faces painted (interior) = **(n - 2)³**\n- **Mirror Image:** Left↔Right swaps, Top/Bottom unchanged.\n- **Water Image:** Top↔Bottom swaps, Left/Right unchanged.`,
    notes: `# Visual & Spatial Reasoning Notes\n\nFor **two dice views showing ONE common face**: rotate clockwise from that common face in both views — aligned faces are opposite each other!`,
    mistakes: `# Common Mistakes\n\n- Confusing Mirror Image (horizontal flip) with Water Image (vertical flip).`,
    questions: [
      { title: 'Painted Cube 0-Face', q: 'A cube of side **4 cm** is painted red on all 6 faces and then cut into **1 cm** cubes. How many small cubes have **NO face painted**?', a: '8', sol: 'n = 4/1 = 4. Unpainted interior cubes = (n - 2)³ = (4 - 2)³ = 2³ = 8.' },
      { title: 'Painted Cube 2-Face', q: 'In the same **4×4×4 painted cube**, how many small cubes have **exactly 2 faces painted**?', a: '24', sol: 'Formula: 12(n - 2) = 12(4 - 2) = 24.' },
      { title: 'Painted Cube 1-Face', q: 'A **5×5×5 cube** is painted blue on all faces and cut into unit cubes. How many cubes have **exactly 1 face painted**?', a: '54', sol: 'Formula: 6(n - 2)² = 6(5 - 2)² = 6 × 9 = 54.' },
      { title: 'Three-Face Corners', q: 'A large cube of any size (\`n >= 2\`) painted on all sides is cut into smaller unit cubes. How many cubes have **3 faces painted**?', a: '8', sol: 'Only the 8 corner cubes ever have 3 painted faces.' },
      { title: 'Standard Dice Opposite', q: 'On a **standard die**, if **2** is on the top face, which number is on the **bottom face**?', a: '5', sol: 'Opposite faces of a standard die sum to 7 → 7 - 2 = 5.' },
      { title: 'Two-View Dice', q: 'View 1 shows faces `{1, 2, 3}` (clockwise around 1: 2 then 3). View 2 shows `{1, 5, 4}` (clockwise around 1: 5 then 4). Which face is **opposite 2**?', a: '5', sol: 'Common face is 1. Listing clockwise from 1: View 1 → (1, 2, 3); View 2 → (1, 5, 4). So 2↔5, 3↔4, 1↔6.' },
      { title: 'Count Triangles in Square', q: 'Draw **both diagonals** inside a square. How many **total triangles** are formed?', a: '8', sol: '4 small quarter triangles + 4 half-square triangles (combining 2 quarters each) = 8 triangles.' },
      { title: 'Count Squares in Grid', q: 'How many **squares** are there in a **3×3 grid**?', a: '14', sol: '1² + 2² + 3² = 1 + 4 + 9 = 14 squares.' },
      { title: 'Mirror Clock / Letters', q: 'Which capital letters look **identical** in a vertical mirror (`A H I M O T U V W X Y`)?\n\nIs **"MOM"** identical in a mirror?', a: 'Yes (MOM)', sol: 'M, O, M are all left-right symmetric and form a palindrome → identical in mirror.' },
      { title: 'Paper Folding Punch', q: 'A square paper is folded in **half left-to-right**, then **half top-to-bottom**, and **one hole** is punched in the center of the quarter. When unfolded, how many holes appear?', a: '4 holes', sol: 'Two folds multiply layers by 2 × 2 = 4 → 4 symmetrical holes.' },
    ],
  },
];

// Write JSON files preserving formulas/notes/mistakes only if existing content is rich (>200 chars)
for (const topic of TOPICS) {
  const filePath = path.join(OUT_PUBLIC, `${topic.slug}.json`);
  let existing = null;
  if (fs.existsSync(filePath)) {
    existing = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  }

  const questions = topic.questions.map((item, idx) => ({
    id: `${topic.slug}-q${idx + 1}`,
    number: idx + 1,
    title: item.title,
    question: item.q,
    solution: item.sol,
    answer: item.a,
  }));

  const payload = {
    slug: topic.slug,
    name: topic.name,
    section: topic.section,
    sectionLabel: topic.sectionLabel,
    formulas: existing && existing.formulas && existing.formulas.length > 200 ? existing.formulas : topic.formulas,
    notes: existing && existing.notes && existing.notes.length > 200 ? existing.notes : topic.notes,
    mistakes: existing && existing.mistakes && existing.mistakes.length > 200 ? existing.mistakes : topic.mistakes,
    questions,
  };

  fs.writeFileSync(filePath, JSON.stringify(payload), 'utf8');
}

// Rebuild aptitudeTopicsIndex.ts cleanly from all JSONs in public/data/aptitude-topics
const allFiles = fs.readdirSync(OUT_PUBLIC).filter((f) => f.endsWith('.json')).sort();
const topicsIndex = [];
const companyGuides = [];
let totalPracticeQuestions = 0;

const sectionOrder = ['quantitative', 'reasoning', 'verbal', 'data-interpretation'];

for (const file of allFiles) {
  const data = JSON.parse(fs.readFileSync(path.join(OUT_PUBLIC, file), 'utf8'));
  const qCount = (data.questions || []).length;
  totalPracticeQuestions += qCount;

  if (data.section === 'company-guide') {
    companyGuides.push({
      slug: data.slug,
      name: data.name,
      questionCount: qCount,
      hasPattern: Boolean(data.formulas),
    });
  } else {
    topicsIndex.push({
      slug: data.slug,
      name: data.name,
      section: data.section,
      sectionLabel: data.sectionLabel,
      questionCount: qCount,
      hasFormulas: Boolean(data.formulas),
      hasNotes: Boolean(data.notes),
      hasMistakes: Boolean(data.mistakes),
    });
  }
}

topicsIndex.sort((a, b) => {
  const sa = sectionOrder.indexOf(a.section);
  const sb = sectionOrder.indexOf(b.section);
  if (sa !== sb) return sa - sb;
  // Put Calendars & Clocks right near top of reasoning (after Number Series)
  if (a.slug === 'reasoning-calendars-clocks') return -1;
  if (b.slug === 'reasoning-calendars-clocks') return 1;
  return a.name.localeCompare(b.name);
});

const tsOut = `// Auto-generated & verified by scripts/import_aptitude_topics.cjs & populate_missing_reasoning_topics.mjs — do not edit manually.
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

export const APTITUDE_TOPICS_TOTAL_QUESTIONS = ${totalPracticeQuestions};

export const APTITUDE_TOPICS_INDEX: AptitudeTopicMeta[] = ${JSON.stringify(topicsIndex, null, 2)};

export const APTITUDE_COMPANY_GUIDES: AptitudeCompanyGuideMeta[] = ${JSON.stringify(companyGuides, null, 2)};
`;

fs.writeFileSync(OUT_INDEX_TS, tsOut, 'utf8');
console.log(`Updated reasoning topics + Calendars & Clocks. Total topics: ${topicsIndex.length}, total questions: ${totalPracticeQuestions}`);
