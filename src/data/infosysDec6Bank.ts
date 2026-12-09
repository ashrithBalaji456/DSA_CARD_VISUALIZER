export interface InfosysDec6Example {
  label: string;
  input: string;
  output: string;
  explanation: string;
}

export interface InfosysDec6Question {
  id: string;
  number: number;
  slug: string;
  title: string;
  examDate: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  technique: string;
  topics: string[];
  timeComplexity: string;
  spaceComplexity: string;
  methodSignature: string;
  visualizerUrl: string;
  visualizerLabel: string;
  statement: string[];
  constraints: string[];
  examples: InfosysDec6Example[];
  keyIdea: string[];
  walkthrough: {
    title: string;
    steps: string[];
  };
  correctnessProof: string;
  javaCode: string;
}

export const INFOSYS_DEC6_QUESTIONS: InfosysDec6Question[] = [
  {
    id: 'infosys-dec6-spacing-street-lamps',
    number: 1,
    slug: 'spacing-the-street-lamps',
    title: 'Spacing the Street Lamps',
    examDate: '6th December Infosys Exam',
    difficulty: 'Medium',
    technique: 'Sorting + Coordinate Shift + Median',
    topics: ['Arrays', 'Sorting', 'Greedy', 'Math'],
    timeComplexity: 'O(N log N)',
    spaceComplexity: 'O(N)',
    methodSignature: 'public int minLampMoves(int[] positions, int G)',
    visualizerUrl: '/visualizers/spacing_street_lamps_3d_visualizer.html',
    visualizerLabel: 'Launch 3D Street Visualizer',
    statement: [
      'There are N lamps on a straight road, and lamp i stands at positions[i]. They must be moved so that their final places are x, x + G, x + 2G, ..., x + (N - 1)G for some integer x of your choice (x may be negative).',
      'Moving a lamp by one unit costs 1. Lamps may pass each other, and any lamp may take any of the final places. Return the minimum total cost.',
    ],
    constraints: [
      '1 <= N <= 10^4 (N = positions.length)',
      '0 <= positions[i] <= 10^4',
      '1 <= G <= 10',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'positions = [0, 5], G = 3',
        output: '2',
        explanation: 'Move to [1, 4] or [2, 5]: total movement cost is 2.',
      },
      {
        label: 'Example 2',
        input: 'positions = [1, 2, 3], G = 2',
        output: '2',
        explanation: 'Move to [0, 2, 4]: cost |1-0| + |2-2| + |3-4| = 1 + 0 + 1 = 2.',
      },
      {
        label: 'Example 3',
        input: 'positions = [4, 16, 10], G = 6',
        output: '0',
        explanation: 'Sorted positions [4, 10, 16] are already spaced by G = 6.',
      },
    ],
    keyIdea: [
      'No Crossing Optimal Order: Sort positions[] ascending. Two lamps never need to cross paths to reach x, x + G, ..., x + (N - 1)G, so sorted lamp i always maps to x + i*G.',
      'Coordinate Shift: Define a[i] = positions[i] - i * G. Minimizing sum(|positions[i] - (x + i*G)|) becomes minimizing sum(|a[i] - x|).',
      'L1 Median Theorem: The sum of absolute deviations sum(|a[i] - x|) is minimized when x = median(a) = a[n / 2] after sorting a[].',
    ],
    walkthrough: {
      title: 'Walkthrough (Example 2: positions = [1, 2, 3], G = 2)',
      steps: [
        '1. Sort positions -> [1, 2, 3].',
        '2. Transform a[i] = positions[i] - i * 2 -> [1 - 0, 2 - 2, 3 - 4] = [1, 0, -1].',
        '3. Sort a -> [-1, 0, 1] -> median x = a[1] = 0 (target slots: [0, 2, 4]).',
        '4. Total cost = |-1 - 0| + |0 - 0| + |1 - 0| = 1 + 0 + 1 = 2.',
      ],
    },
    correctnessProof:
      'If p1 <= p2 and t1 <= t2, then |p1 - t1| + |p2 - t2| <= |p1 - t2| + |p2 - t1|. Thus pairing the i-th smallest lamp with x + i*G is always optimal. Moving x right by 1 changes sum(|a[i] - x|) by (# <= x) - (# > x), which crosses 0 at the median a[n / 2].',
    javaCode: `import java.util.*;

class Solution {
    public int minLampMoves(int[] positions, int G) {
        int n = positions.length;
        Arrays.sort(positions);

        // Transform positions[i] to a[i] = positions[i] - i * G
        // Minimizing sum(|positions[i] - (x + i * G)|) is equivalent to
        // minimizing sum(|a[i] - x|), which is achieved when x is the median of a.
        int[] a = new int[n];
        for (int i = 0; i < n; i++) {
            a[i] = positions[i] - i * G;
        }

        Arrays.sort(a);
        int median = a[n / 2];

        long totalCost = 0;
        for (int val : a) {
            totalCost += Math.abs(val - median);
        }

        return (int) totalCost;
    }
}`,
  },
  {
    id: 'infosys-dec6-painting-street-blocks',
    number: 2,
    slug: 'painting-the-street-in-blocks',
    title: 'Painting the Street in Blocks',
    examDate: '6th December Infosys Exam',
    difficulty: 'Medium',
    technique: 'Greedy Constructive',
    topics: ['Greedy', 'Math'],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1) aux / O(N) output',
    methodSignature: 'public List<Integer> paintStreet(int N, int K, int R)',
    visualizerUrl: '/visualizers/painting_street_blocks_3d_visualizer.html',
    visualizerLabel: 'Launch 3D Houses Visualizer',
    statement: [
      'A street has N houses in a row and you have K colours, numbered 1 to K. A block is a longest stretch of neighbouring houses painted with the same colour.',
      'Paint every house so that: (1) the street has exactly R blocks, and (2) every block has at least 2 houses. Return the colour of each house from left to right. If several colourings work, return the lexicographically smallest one. If no colouring works, return [-1].',
    ],
    constraints: ['1 <= N <= 10^4', '1 <= K <= 10^5', '1 <= R <= 10^4'],
    examples: [
      {
        label: 'Example 1',
        input: 'N = 5, K = 2, R = 2',
        output: '[1, 1, 1, 2, 2]',
        explanation: 'Putting the extra house in Block 1 makes [1, 1, 1, 2, 2] < [1, 1, 2, 2, 2].',
      },
      {
        label: 'Example 2',
        input: 'N = 6, K = 3, R = 3',
        output: '[1, 1, 2, 2, 1, 1]',
        explanation: 'Color 1 is reused on Block 3 after Color 2 on Block 2 for lexicographical minimum.',
      },
      {
        label: 'Example 3',
        input: 'N = 5, K = 4, R = 3',
        output: '[-1]',
        explanation: '3 blocks of size >= 2 require at least 6 houses, but N = 5 < 6.',
      },
    ],
    keyIdea: [
      'Feasibility Check: Every block needs >= 2 houses so N >= 2 * R. If R > 1, adjacent blocks must use different colors so K >= 2 (and K >= 1 always).',
      'Maximize Leading 1s: Reserve the minimum 2 houses for each of the remaining R - 1 blocks, giving Block 1 length firstBlock = N - 2 * (R - 1), all painted with color 1.',
      'Alternate Blocks of 2: Fill the remaining R - 1 blocks with pairs alternating between color 2 and color 1 (never needing color >= 3).',
    ],
    walkthrough: {
      title: 'Walkthrough (Example 2: N = 6, K = 3, R = 3)',
      steps: [
        '1. Feasibility: 6 >= 2*3 and K=3 >= 2 -> feasible.',
        '2. firstBlock = 6 - 2 * (3 - 1) = 2 -> Block 1: [1, 1].',
        '3. Block 2 (i=1, color=2): append 2, 2 -> [1, 1, 2, 2], flip color -> 1.',
        '4. Block 3 (i=2, color=1): append 1, 1 -> [1, 1, 2, 2, 1, 1].',
      ],
    },
    correctnessProof:
      'Any valid colouring has R blocks of size >= 2, so Block 1 has size at most N - 2(R - 1). To minimize the sequence lexicographically, the first non-1 color must appear as late as possible and remaining blocks should alternate minimally between 2 and 1 with size 2.',
    javaCode: `import java.util.*;

class Solution {
    public List<Integer> paintStreet(int N, int K, int R) {

        List<Integer> arr = new ArrayList<>();

        // Check feasibility
        if (N < 2L * R || K < 1 || (R > 1 && K < 2)) {
            arr.add(-1);
            return arr;
        }

        // First block gets maximum possible houses
        int firstBlock = N - 2 * (R - 1);

        // Paint first block with colour 1
        for (int i = 0; i < firstBlock; i++) {
            arr.add(1);
        }

        // Remaining blocks have exactly 2 houses each
        int color = 2;

        for (int i = 1; i < R; i++) {

            arr.add(color);
            arr.add(color);

            // Alternate colours
            color = (color == 1) ? 2 : 1;
        }

        return arr;
    }
}`,
  },
  {
    id: 'infosys-dec6-paying-least-change',
    number: 3,
    slug: 'paying-with-the-least-change',
    title: 'Paying with the Least Change',
    examDate: '6th December Infosys Exam',
    difficulty: 'Medium',
    technique: 'Modulo-5 Bucket Counting + Greedy',
    topics: ['Arrays', 'Greedy', 'Math'],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)',
    methodSignature: 'public int minimumChange(int[] prices, int C)',
    visualizerUrl: '/visualizers/paying_least_change_3d_visualizer.html',
    visualizerLabel: 'Launch 3D Market Visualizer',
    statement: [
      'A market has N stalls and you must buy one item at every stall, in any order you like. The item at stall i costs prices[i] rupees.',
      'You carry an unlimited number of Rs. 5 notes and C coins of Rs. 1. At a stall you pay with any notes and coins you have. If you pay more than the price, the shopkeeper returns the difference in Rs. 1 coins, and you can use those coins at later stalls. Return the smallest total number of coins you receive as change from all the stalls.',
    ],
    constraints: [
      '1 <= N <= 20000 (N = prices.length)',
      '1 <= prices[i] <= 10^4',
      '0 <= C <= 10^5',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'prices = [9, 21, 6, 11, 16], C = 4',
        output: '1',
        explanation: 'Overpay Rs. 9 with two Rs. 5 notes -> receive 1 coin -> C=4+1=5 coins cover the remaining four 1-rupee remainders.',
      },
      {
        label: 'Example 2',
        input: 'prices = [12, 7, 20], C = 0',
        output: '3',
        explanation: 'Pay Rs. 15 for 12 -> receive 3 coins -> spend 2 coins on 7 (Rs. 5 + 2) and pay 20 with notes.',
      },
      {
        label: 'Example 3',
        input: 'prices = [10, 15], C = 0',
        output: '0',
        explanation: 'Both prices are multiples of 5 and can be paid with exact Rs. 5 notes.',
      },
    ],
    keyIdea: [
      'Baseline Exact Coins Needed: For each price with remainder r = price % 5 (r in 1..4), paying exactly needs r coins. Total baseline coins needed is totalRemainder = sum(r). If totalRemainder <= C, answer is 0.',
      'Effect of Overpaying One Stall by Rs. 5: Instead of spending r coins, you spend an extra Rs. 5 note and receive (5 - r) change coins—a net +5 improvement in coin balance.',
      'Greedy Bucket Order (r = 4 down to 1): You need neededOverpays = ceil((totalRemainder - C) / 5) overpaid stalls. Picking largest remainder r first minimizes change (5 - r) per stall.',
    ],
    walkthrough: {
      title: 'Walkthrough (Example 1: [9, 21, 6, 11, 16], C = 4)',
      steps: [
        '1. Remainders mod 5: 9->4, 21->1, 6->1, 11->1, 16->1.',
        '2. count = [0, 4, 0, 0, 1], totalRemainder = 8 > C (4).',
        '3. neededOverpays = (8 - 4 + 4) / 5 = 1 overpaid stall.',
        '4. Check r = 4 first: take = min(1, 1) = 1 -> totalChange = 1 * (5 - 4) = 1.',
      ],
    },
    correctnessProof:
      'Visiting all overpaid stalls first gathers all change coins before paying exact-remainder stalls. If m stalls are overpaid, coin conservation requires C + sum(5 - r_j) >= sum(r_k), which simplifies identically to 5*m >= totalRemainder - C. Since each overpaid stall adds +5 equally while costing (5 - r) change, picking the neededOverpays stalls with maximum r strictly minimizes change.',
    javaCode: `import java.util.*;

class Solution {
    public int minimumChange(int[] prices, int C) {
        int[] count = new int[5];
        int totalRemainder = 0;

        for (int price : prices) {
            int r = price % 5;
            if (r > 0) {
                count[r]++;
                totalRemainder += r;
            }
        }

        if (totalRemainder <= C) {
            return 0;
        }

        // Each stall where we overpay with a Rs. 5 note instead of paying r coins
        // reduces our coin deficit by 5 at a cost of (5 - r) change received.
        int neededOverpays = (totalRemainder - C + 4) / 5;
        int totalChange = 0;

        // Greedily overpay at stalls with the largest remainders first (r = 4 down to 1)
        for (int r = 4; r >= 1 && neededOverpays > 0; r--) {
            int take = Math.min(neededOverpays, count[r]);
            totalChange += take * (5 - r);
            neededOverpays -= take;
        }

        return totalChange;
    }
}`,
  },
  {
    id: 'infosys-dec6-arranging-choir',
    number: 4,
    slug: 'arranging-the-choir',
    title: 'Arranging the Choir',
    examDate: '6th December Infosys Exam',
    difficulty: 'Medium',
    technique: 'Sorting + Greedy',
    topics: ['Arrays', 'Sorting', 'Greedy'],
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(1) aux + sort stack',
    methodSignature: 'public int maxChoirRows(int[] heights, int w, int g)',
    visualizerUrl: '/visualizers/arranging_choir_3d_visualizer.html',
    visualizerLabel: 'Launch 3D Choir Visualizer',
    statement: [
      'A choir director has N students, where student i has height heights[i]. The students stand in rows of exactly w students each.',
      'Every student in a row must be at least g taller than the tallest student of the row before it. Each student can be used at most once, and students may be left out. Return the maximum number of full rows the director can form.',
    ],
    constraints: [
      '1 <= N <= 20000 (N = heights.length)',
      '1 <= heights[i] <= 10^9',
      '1 <= w <= N',
      '0 <= g <= 10^9',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'heights = [1, 2, 5, 6, 9, 10], w = 2, g = 3',
        output: '3',
        explanation: 'Form 3 rows: [1, 2], [5, 6], [9, 10]. Gaps are 5-2=3 >= 3 and 9-6=3 >= 3.',
      },
      {
        label: 'Example 2',
        input: 'heights = [1, 2, 5, 6, 9, 10], w = 2, g = 5',
        output: '2',
        explanation: 'Row 1 = [1, 2] (max 2), next row needs >= 7, skipping 5 and 6 to take [9, 10].',
      },
      {
        label: 'Example 3',
        input: 'heights = [4, 4, 4, 4, 4, 4], w = 3, g = 1',
        output: '1',
        explanation: 'Row 1 = [4, 4, 4] leaves no student with height >= 5.',
      },
    ],
    keyIdea: [
      'Sort heights Ascending: Once sorted, if the leftmost student heights[i] >= lastMax + g, then all w students heights[i .. i + w - 1] satisfy the height threshold automatically.',
      'Minimize lastMax Greedily: Always taking the w shortest eligible students yields the smallest possible row max heights[i + w - 1], maximizing future rows.',
      'Overflow Guard: Use 64-bit long for lastMax because heights[i] <= 10^9 and g <= 10^9.',
    ],
    walkthrough: {
      title: 'Walkthrough (Example 2: [1, 2, 5, 6, 9, 10], w = 2, g = 5)',
      steps: [
        '1. i = 0 (count = 0): seat Row 1 = [1, 2] -> lastMax = 2, count = 1, i -> 2.',
        '2. i = 2 (h = 5): 5 < 2 + 5 (7) -> skip student (i -> 3).',
        '3. i = 3 (h = 6): 6 < 7 -> skip student (i -> 4).',
        '4. i = 4 (h = 9): 9 >= 7 -> seat Row 2 = [9, 10] -> lastMax = 10, count = 2, i -> 6 (done).',
      ],
    },
    correctnessProof:
      'By a greedy-choice exchange argument, replacing Row 1 in any valid K-row arrangement with the w shortest students overall can only lower Row 1’s maximum height, preserving validity of Row 2 and freeing taller students for subsequent rows. Inductively repeating on students >= lastMax + g finds the maximum number of rows.',
    javaCode: `import java.util.*;

class Solution {
    public int maxChoirRows(int[] heights, int w, int g) {
        Arrays.sort(heights);
        int count = 0;
        int n = heights.length;
        int i = 0;
        long lastMax = 0;

        while (i + w <= n) {
            if (count > 0 && heights[i] < lastMax + g) {
                i++;
            } else {
                lastMax = heights[i + w - 1];
                count++;
                i += w;
            }
        }

        return count;
    }
}`,
  },
  {
    id: 'infosys-dec6-two-photos-frame',
    number: 5,
    slug: 'two-photos-in-one-frame',
    title: 'Two Photos in One Frame',
    examDate: '6th December Infosys Exam',
    difficulty: 'Medium',
    technique: 'Sorting + Prefix Max + Binary Search',
    topics: ['Arrays', 'Sorting', 'Binary Search'],
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    methodSignature: 'public int maxTotalScore(int[] score, int[] width, int L)',
    visualizerUrl: '/visualizers/two_photos_one_frame_visualizer.html',
    visualizerLabel: 'Launch Photo Gallery Visualizer',
    statement: [
      'You have N photographs of the same height. Photograph i has a score score[i] and a width width[i]. A frame can hold photographs side by side with a total width of at most L.',
      'Choose exactly two different photographs that fit in the frame together. Return the largest total score of the two. If no two photographs fit, return -1.',
    ],
    constraints: [
      '2 <= N <= 20000 (N = score.length = width.length)',
      '1 <= score[i], width[i] <= 10^6',
      '1 <= L <= 2 * 10^6',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'score = [7, 10, 4, 6], width = [5, 6, 3, 4], L = 9',
        output: '14',
        explanation: 'Pick widths 6 + 3 = 9 <= 9 with scores 10 + 4 = 14.',
      },
      {
        label: 'Example 2',
        input: 'score = [7, 10, 4, 6], width = [5, 6, 3, 4], L = 6',
        output: '-1',
        explanation: 'Even the two narrowest photos require width 3 + 4 = 7 > 6.',
      },
      {
        label: 'Example 3',
        input: 'score = [8, 8, 1], width = [2, 2, 2], L = 4',
        output: '16',
        explanation: 'Two photos with score 8 fit together with width 2 + 2 = 4 <= 4.',
      },
    ],
    keyIdea: [
      'Sort Photos by Width Ascending: Pair each (width[i], score[i]) and sort by width. For fixed right photo i, every valid partner in [0 .. i - 1] with width <= L - width[i] sits in a contiguous prefix [0 .. bestIdx].',
      'Binary Search bestIdx in [0 .. i - 1]: Find the rightmost index whose width <= rem = L - photos[i][0] in O(log n).',
      'Why prefMax[bestIdx]: The widest fitting photo may not have the highest score; precomputing prefix maxima of scores lets us read the best partner score in O(1).',
    ],
    walkthrough: {
      title: 'Walkthrough (Example 1: score=[7,10,4,6], width=[5,6,3,4], L=9)',
      steps: [
        '1. Sort by width: (w=3,s=4), (w=4,s=6), (w=5,s=7), (w=6,s=10).',
        '2. Build prefMax[]: [4, 6, 7, 10].',
        '3. i = 1 (w=4, s=6): rem = 5 -> bestIdx = 0 -> 6 + prefMax[0](4) = 10.',
        '4. i = 2 (w=5, s=7): rem = 4 -> bestIdx = 1 -> 7 + prefMax[1](6) = 13.',
        '5. i = 3 (w=6, s=10): rem = 3 -> bestIdx = 0 -> 10 + prefMax[0](4) = 14.',
      ],
    },
    correctnessProof:
      'Every unordered pair {p, q} of distinct photos in sorted order has a unique larger index i = max(p, q) in [1..n-1] and smaller index p in [0..i-1]. Because widths are sorted ascending, width[p] + width[i] <= L holds iff p <= bestIdx, and prefMax[bestIdx] returns max score[p] across all valid partners p < i.',
    javaCode: `import java.util.*;

class Solution {
    public int maxTotalScore(int[] score, int[] width, int L) {
        int n = score.length;
        int[][] photos = new int[n][2];
        for (int i = 0; i < n; i++) {
            photos[i][0] = width[i];
            photos[i][1] = score[i];
        }

        // Sort photos by width ascending
        Arrays.sort(photos, (a, b) -> Integer.compare(a[0], b[0]));

        // Prefix maximum of scores up to index i
        int[] prefMax = new int[n];
        prefMax[0] = photos[0][1];
        for (int i = 1; i < n; i++) {
            prefMax[i] = Math.max(prefMax[i - 1], photos[i][1]);
        }

        int ans = -1;
        for (int i = 1; i < n; i++) {
            int rem = L - photos[i][0];
            // Binary search in [0, i - 1] for the rightmost photo with width <= rem
            int low = 0, high = i - 1, bestIdx = -1;
            while (low <= high) {
                int mid = low + (high - low) / 2;
                if (photos[mid][0] <= rem) {
                    bestIdx = mid;
                    low = mid + 1;
                } else {
                    high = mid - 1;
                }
            }

            if (bestIdx != -1) {
                ans = Math.max(ans, photos[i][1] + prefMax[bestIdx]);
            }
        }

        return ans;
    }
}`,
  },
];
