import type { DSAProblem } from '../types/problem';

export const PROBLEMS: DSAProblem[] = [
  {
    "id": "two-sum",
    "number": 1,
    "title": "Two Sum",
    "slug": "two-sum",
    "difficulty": "Easy",
    "categories": [
      "Arrays",
      "Hashing"
    ],
    "description": "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.",
    "inputFormat": "nums = [int], target = int",
    "outputFormat": "[index1, index2]",
    "constraints": [
      "2 <= nums.length <= 10^4",
      "-10^9 <= nums[i] <= 10^9",
      "-10^9 <= target <= 10^9",
      "Only one valid answer exists."
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [2, 7, 11, 15], target = 9",
        "output": "[0, 1]",
        "explanation": "Because nums[0] + nums[1] == 9, we return [0, 1].",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [3, 2, 4], target = 6",
        "output": "[1, 2]",
        "explanation": "Because nums[1] + nums[2] == 6, we return [1, 2].",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "nums = [3, 3], target = 6",
        "output": "[0, 1]",
        "explanation": "Both elements at index 0 and 1 sum to 6. We return [0, 1].",
        "type": "official"
      }
    ],
    "approach": "Single-pass Hash Map: Store numbers with their indices. For each x, compute complement = target - x. If complement is in map, return [map[complement], i].",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Map",
        "description": "Create an empty hash table seen = {}.",
        "stateSnapshot": "seen = {}, target = 9",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Lookup Complement",
        "description": "At index i, complement = target - nums[i]. Check if in seen.",
        "stateSnapshot": "seen.has(complement)?",
        "highlight": "Check"
      },
      {
        "step": 3,
        "title": "Return Pair",
        "description": "Return indices once match is found in O(1) lookup time.",
        "stateSnapshot": "return [seen[complement], i]",
        "highlight": "Result"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single pass through array of length n with O(1) hash map lookups.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Stores at most n elements in the hash map.",
    "visualizerUrl": "/visualizers/two_sum_visualizer.html",
    "solutions": [
      {
        "id": "one-pass-hashmap-indices",
        "label": "One-Pass HashMap (Return Indices)",
        "badge": "Optimal · LeetCode 1",
        "approach": "Single-pass Hash Map: Store each value with its index. For each x = nums[i], compute complement = target - x. If complement is already in the map, return [map.get(complement), i]; otherwise put (x, i).",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/two_sum_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Initialize HashMap",
            "description": "Create an empty HashMap<Integer, Integer> seen = new HashMap<>().",
            "stateSnapshot": "seen = {}, target = 9",
            "highlight": "Init"
          },
          {
            "step": 2,
            "title": "Lookup Complement",
            "description": "At index i, compute complement = target - nums[i] and check seen.containsKey(complement).",
            "stateSnapshot": "seen.containsKey(complement)?",
            "highlight": "Check"
          },
          {
            "step": 3,
            "title": "Return Pair Indices",
            "description": "Return [seen.get(complement), i] on hit, else insert seen.put(nums[i], i).",
            "stateSnapshot": "return [seen.get(complement), i]",
            "highlight": "Result"
          }
        ]
      },
      {
        "id": "hashset-boolean",
        "label": "HashSet Complement Lookup (Boolean Pair Check)",
        "badge": "Expected · GFG O(n)",
        "approach": "GFG Pair with given Sum (boolean): Maintain a HashSet<Integer> seen. For each num in arr, compute complement = target - num; check seen.contains(complement) BEFORE calling seen.add(num) to prevent self-pairing.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/two_sum_pair_hashset_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Initialize HashSet",
            "description": "Create an empty HashSet<Integer> seen = new HashSet<>().",
            "stateSnapshot": "seen = {}",
            "highlight": "Init"
          },
          {
            "step": 2,
            "title": "Check Before Add",
            "description": "For each num in arr, compute complement = target - num and test seen.contains(complement) before adding num.",
            "stateSnapshot": "if (seen.contains(target - num)) return true;",
            "highlight": "Check"
          },
          {
            "step": 3,
            "title": "Insert or Finish",
            "description": "Call seen.add(num) on miss; return false after scanning the entire array with no hit.",
            "stateSnapshot": "seen.add(num)",
            "highlight": "Insert"
          }
        ]
      },
      {
        "id": "sorting-two-pointers",
        "label": "Sorting & Two-Pointer (Boolean Pair Check)",
        "badge": "Better · O(n log n), O(1)",
        "approach": "Sort arr in ascending order, then place left = 0 and right = n - 1. While left < right, compare sum = arr[left] + arr[right] to target: return true on match, increment left if sum < target, decrement right if sum > target.",
        "timeComplexity": "O(n log n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/two_sum_pair_two_pointers_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Sort Array",
            "description": "Sort arr in ascending order so pointer movement is monotonic.",
            "stateSnapshot": "Arrays.sort(arr)",
            "highlight": "Sort"
          },
          {
            "step": 2,
            "title": "Converge Pointers",
            "description": "Initialize left = 0 and right = n - 1; loop strictly while left < right to avoid self-pairing.",
            "stateSnapshot": "sum = arr[left] + arr[right]",
            "highlight": "Check"
          },
          {
            "step": 3,
            "title": "Shrink Window or Return",
            "description": "Return true if sum == target, else left++ when sum < target or right-- when sum > target.",
            "stateSnapshot": "return true / false",
            "highlight": "Result"
          }
        ]
      },
      {
        "id": "sorting-binary-search",
        "label": "Sorting & Binary Search (Boolean Pair Check)",
        "badge": "Better · O(n log n), O(1)",
        "approach": "Sort arr ascending. For each index i from 0 to n - 1, binary-search the suffix [i + 1 .. n - 1] for complement = target - arr[i]. Restricting left = i + 1 strictly prevents pairing arr[i] with itself.",
        "timeComplexity": "O(n log n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/two_sum_pair_binary_search_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Sort Array",
            "description": "Sort arr ascending so binary search applies on the suffix.",
            "stateSnapshot": "Arrays.sort(arr)",
            "highlight": "Sort"
          },
          {
            "step": 2,
            "title": "Search Suffix [i+1..n-1]",
            "description": "For each i, set complement = target - arr[i] and binary-search indices [i + 1, n - 1].",
            "stateSnapshot": "mid = left + (right - left) / 2",
            "highlight": "Search"
          },
          {
            "step": 3,
            "title": "Return Boolean Result",
            "description": "Return true on arr[mid] == complement; return false if no index i finds a match.",
            "stateSnapshot": "return true / false",
            "highlight": "Result"
          }
        ]
      },
      {
        "id": "naive-nested-loops",
        "label": "Naive All Possible Pairs (Nested Loops)",
        "badge": "Brute Force · O(n²), O(1)",
        "approach": "Test every distinct pair (i, j) with 0 <= i < j < n using two nested loops. Return true as soon as arr[i] + arr[j] == target, otherwise return false after exhausting all n(n - 1)/2 pairs.",
        "timeComplexity": "O(n^2)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/two_sum_pair_naive_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Outer Loop (i)",
            "description": "Pick the first element arr[i] for i = 0 .. n - 1.",
            "stateSnapshot": "i = 0 .. n - 1",
            "highlight": "Loop"
          },
          {
            "step": 2,
            "title": "Inner Loop (j = i + 1)",
            "description": "Start j at i + 1 so each distinct pair is tested once and self-pairing is impossible.",
            "stateSnapshot": "arr[i] + arr[j] == target?",
            "highlight": "Check"
          },
          {
            "step": 3,
            "title": "Return Match or False",
            "description": "Return true on first matching pair, or false after all pairs fail.",
            "stateSnapshot": "return true / false",
            "highlight": "Result"
          }
        ]
      }
    ],
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Look backward using a hash table in O(1) instead of nested loops in O(n^2)."
    ],
    "importantPattern": "Hash Map Complement Lookup (Lookback pattern)",
    "commonMistakes": [
      "Reusing the same element index twice."
    ],
    "optimalApproach": "Single-Pass Hash Map",
    "relatedProblems": [
      {
        "number": 217,
        "title": "Contains Duplicate",
        "difficulty": "Easy"
      },
      {
        "number": 49,
        "title": "Group Anagrams",
        "difficulty": "Medium"
      },
      {
        "number": 128,
        "title": "Longest Consecutive Sequence",
        "difficulty": "Medium"
      },
      {
        "number": 167,
        "title": "Two Sum II - Input Array Is Sorted",
        "difficulty": "Medium"
      },
      {
        "number": 18,
        "title": "4Sum",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/two-sum/"
  },
  {
    "id": "valid-anagram",
    "number": 242,
    "title": "Valid Anagram",
    "slug": "valid-anagram",
    "difficulty": "Easy",
    "categories": [
      "Strings",
      "Hashing"
    ],
    "description": "Given two strings s and t, return true if t is an anagram of s, and false otherwise.\n\nAn Anagram is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.",
    "inputFormat": "s = string, t = string",
    "outputFormat": "boolean (true | false)",
    "constraints": [
      "1 <= s.length, t.length <= 5 * 10^4",
      "s and t consist of lowercase English letters."
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "s = \"anagram\", t = \"nagaram\"",
        "output": "true",
        "explanation": "Both strings have identical character frequencies.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "s = \"rat\", t = \"car\"",
        "output": "false",
        "explanation": "\"rat\" contains 't', but \"car\" does not.",
        "type": "official"
      }
    ],
    "approach": "Fixed size array of length 26 to count frequency in s and decrement for t. Check if all counts are 0.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Length Guard",
        "description": "If s.length !== t.length, return false immediately.",
        "stateSnapshot": "s.length === t.length",
        "highlight": "Guard"
      },
      {
        "step": 2,
        "title": "Count Frequencies",
        "description": "Increment for chars in s, decrement for chars in t.",
        "stateSnapshot": "count[s[i] - 97]++, count[t[i] - 97]--",
        "highlight": "Count"
      },
      {
        "step": 3,
        "title": "Verify Zero Parity",
        "description": "If all 26 entries are 0, return true.",
        "stateSnapshot": "every(c => c === 0) -> true",
        "highlight": "Verify"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single pass over strings of length n.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Fixed-size array of 26 integers.",
    "visualizerUrl": "/visualizers/valid_anagram_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Two strings are anagrams if and only if their character counts are identical."
    ],
    "importantPattern": "Character Frequency Counting",
    "commonMistakes": [
      "Sorting both strings (O(n log n)) instead of O(n) array counting."
    ],
    "optimalApproach": "26-Element Frequency Vector",
    "solutions": [
      {
        "id": "utf16-frequency",
        "label": "UTF-16 Frequency Array",
        "badge": "Infosys DSE · O(n)",
        "approach": "Single-pass +1 / -1 cancellation using a fixed int[65536] UTF-16 frequency array supporting all characters, digits, and case.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/valid_anagram_frequency_visualizer.html"
      },
      {
        "id": "sorting-equals",
        "label": "char[] Sorting + Arrays.equals",
        "badge": "Canonical Sort · O(n log n)",
        "approach": "Converts s1 and s2 to char[] arrays, sorts both with Arrays.sort(), and compares with Arrays.equals(a, b).",
        "timeComplexity": "O(n log n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/valid_anagram_sorting_visualizer.html"
      },
      {
        "id": "lowercase-26-array",
        "label": "26-Letter Frequency Vector",
        "badge": "LeetCode 242 · O(n)",
        "approach": "Fixed-size int[26] array for lowercase English letters ('a'-'z') incrementing for s and decrementing for t.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/valid_anagram_visualizer.html"
      }
    ],
    "infosys": {
      "roles": [
        "DSE"
      ],
      "frequency": "Very High",
      "frequencyCount": 15,
      "years": [
        2021,
        2024,
        2025,
        2026
      ],
      "dayPlan": 3,
      "sourceCount": 12
    },
    "relatedProblems": [
      {
        "number": 49,
        "title": "Group Anagrams",
        "difficulty": "Medium"
      },
      {
        "number": 1941,
        "title": "Check if All Characters Have Equal Number of Occurrences",
        "difficulty": "Easy"
      },
      {
        "number": 125,
        "title": "Valid Palindrome",
        "difficulty": "Easy"
      },
      {
        "number": 567,
        "title": "Permutation in String",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/valid-anagram/"
  },
  {
    "id": "contains-duplicate",
    "number": 217,
    "title": "Contains Duplicate",
    "slug": "contains-duplicate",
    "difficulty": "Easy",
    "categories": [
      "Arrays",
      "Hashing"
    ],
    "description": "Given an integer array nums, return true if any value appears at least twice in the array, and return false if every element is distinct.",
    "inputFormat": "nums = [int]",
    "outputFormat": "boolean (true | false)",
    "constraints": [
      "1 <= nums.length <= 10^5",
      "-10^9 <= nums[i] <= 10^9"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [1, 2, 3, 1]",
        "output": "true",
        "explanation": "1 appears twice.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [1, 2, 3, 4]",
        "output": "false",
        "explanation": "All elements distinct.",
        "type": "official"
      }
    ],
    "approach": "Single-pass HashSet: Check if current number exists in set. If yes, return true early. Else add to set.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Set",
        "description": "Create an empty set seen = new Set().",
        "stateSnapshot": "seen = Set()",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Check & Insert",
        "description": "If seen.has(x) return true; else seen.add(x).",
        "stateSnapshot": "seen.has(x)?",
        "highlight": "Check"
      },
      {
        "step": 3,
        "title": "Conclusion",
        "description": "If loop ends without duplicates, return false.",
        "stateSnapshot": "return false",
        "highlight": "Result"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Traverses nums once with O(1) set operations.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Set stores up to n elements.",
    "visualizerUrl": "/visualizers/contains_duplicate_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Early termination upon first duplicate avoids full traversal on average."
    ],
    "importantPattern": "Set-based Duplicate Detection",
    "commonMistakes": [
      "Nested loops leading to O(n^2) TLE."
    ],
    "optimalApproach": "Hash Set with Early Exit",
    "relatedProblems": [
      {
        "number": 1,
        "title": "Two Sum",
        "difficulty": "Easy"
      },
      {
        "number": 2351,
        "title": "First Letter to Appear Twice (First Repeated Element)",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/contains-duplicate/"
  },
  {
    "id": "valid-sudoku",
    "number": 36,
    "title": "Valid Sudoku",
    "slug": "valid-sudoku",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Hashing"
    ],
    "description": "Determine if a 9 x 9 Sudoku board is valid. Only the filled cells need to be validated according to standard Sudoku rules: each row, column, and 3x3 sub-box must contain digits 1-9 without repetition.",
    "inputFormat": "board = character[9][9]",
    "outputFormat": "boolean (true | false)",
    "constraints": [
      "board.length == 9",
      "board[i].length == 9",
      "board[i][j] is digit 1-9 or '.'"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "board = [[\"5\",\"3\",\".\",\".\",\"7\",\".\",\".\",\".\",\".\"],...]",
        "output": "true",
        "explanation": "Valid configuration.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "board = [[\"8\",\"3\",\".\",\".\",\"7\",\".\",\".\",\".\",\".\"],...]",
        "output": "false",
        "explanation": "Duplicate 8 in 3x3 box.",
        "type": "official"
      }
    ],
    "approach": "Track seen numbers using 9 sets for rows, 9 sets for columns, and 9 sets for 3x3 sub-boxes using boxIndex = Math.floor(r/3)*3 + Math.floor(c/3).",
    "flowSteps": [
      {
        "step": 1,
        "title": "Init Sets",
        "description": "Initialize 9 row sets, 9 col sets, and 9 box sets.",
        "stateSnapshot": "rows[9], cols[9], boxes[9]",
        "highlight": "Setup"
      },
      {
        "step": 2,
        "title": "Scan Cells",
        "description": "For each non-empty cell (r, c), verify uniqueness.",
        "stateSnapshot": "boxIdx = (r/3)*3 + (c/3)",
        "highlight": "Validate"
      },
      {
        "step": 3,
        "title": "Return Result",
        "description": "Return true if no collisions found.",
        "stateSnapshot": "return true",
        "highlight": "Success"
      }
    ],
    "timeComplexity": "O(1)",
    "timeComplexityExplanation": "Grid is always fixed at 9x9 = 81 cells.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Fixed memory for 81 entries.",
    "visualizerUrl": "/visualizers/valid_sudoku_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Box index formula Math.floor(r/3)*3 + Math.floor(c/3) maps (r, c) to box 0..8."
    ],
    "importantPattern": "2D Box Hashing",
    "commonMistakes": [
      "Checking empty dot '.' cells."
    ],
    "optimalApproach": "Row, Column, and Sub-box Hash Sets",
    "relatedProblems": [
      {
        "number": 49,
        "title": "Group Anagrams",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/valid-sudoku/"
  },
  {
    "id": "product-of-array-except-self",
    "number": 238,
    "title": "Product of Array Except Self",
    "slug": "product-of-array-except-self",
    "difficulty": "Medium",
    "categories": [
      "Arrays"
    ],
    "description": "Given an integer array nums, return an array answer such that answer[i] is equal to the product of all the elements of nums except nums[i]. Must run in O(n) without division.",
    "inputFormat": "nums = [int]",
    "outputFormat": "[int]",
    "constraints": [
      "2 <= nums.length <= 10^5",
      "-30 <= nums[i] <= 30"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [1, 2, 3, 4]",
        "output": "[24, 12, 8, 6]",
        "explanation": "Multiplication excluding self.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [-1, 1, 0, -3, 3]",
        "output": "[0, 0, 9, 0, 0]",
        "explanation": "Handles zeros properly.",
        "type": "official"
      }
    ],
    "approach": "Two-pass algorithm: Fill answer with prefix products left to right. Then sweep right to left maintaining postfix product and multiply answer[i] *= postfix.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Prefix Pass",
        "description": "answer[i] = answer[i-1] * nums[i-1].",
        "stateSnapshot": "answer = [1, 1, 2, 6]",
        "highlight": "Prefix"
      },
      {
        "step": 2,
        "title": "Postfix Pass",
        "description": "answer[i] *= postfix; postfix *= nums[i].",
        "stateSnapshot": "postfix = 24, answer = [24, 12, 8, 6]",
        "highlight": "Postfix"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Two sequential passes over array of length n.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Output array does not count as extra space.",
    "visualizerUrl": "/visualizers/product_of_array_except_self_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Product except self is prefixProduct * postfixProduct."
    ],
    "importantPattern": "Prefix & Postfix Accumulator Sweep",
    "commonMistakes": [
      "Using division operator which is forbidden."
    ],
    "optimalApproach": "Two-Pass Prefix and Suffix In-Place",
    "relatedProblems": [
      {
        "number": 1480,
        "title": "Running Sum of 1d Array (Prefix Sum)",
        "difficulty": "Easy"
      },
      {
        "number": 724,
        "title": "Find Pivot Index (Balanced Split Array)",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/product-of-array-except-self/"
  },
  {
    "id": "top-k-frequent-elements",
    "number": 347,
    "title": "Top K Frequent Elements",
    "slug": "top-k-frequent-elements",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Hashing",
      "Heaps / Priority Queues"
    ],
    "description": "Given an integer array nums and an integer k, return the k most frequent elements in any order. Runtime must be better than O(n log n).",
    "inputFormat": "nums = [int], k = int",
    "outputFormat": "[int]",
    "constraints": [
      "1 <= nums.length <= 10^5",
      "k is within unique elements count"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [1, 1, 1, 2, 2, 3], k = 2",
        "output": "[1, 2]",
        "explanation": "1 and 2 are top 2 frequent.",
        "type": "official"
      }
    ],
    "approach": "Bucket Sort: Count frequencies using a map. Create buckets array where index represents frequency count. Sweep buckets backward to collect top k.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Count Frequencies",
        "description": "Map numbers to occurrence counts.",
        "stateSnapshot": "countMap = {1:3, 2:2, 3:1}",
        "highlight": "Count"
      },
      {
        "step": 2,
        "title": "Bucket Array",
        "description": "Put numbers into buckets[frequency].",
        "stateSnapshot": "buckets[3] = [1], buckets[2] = [2]",
        "highlight": "Bucket"
      },
      {
        "step": 3,
        "title": "Collect Top K",
        "description": "Iterate from bucket n down to 1.",
        "stateSnapshot": "result = [1, 2]",
        "highlight": "Collect"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Bucket sort achieves linear O(n) without sorting.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Buckets and hash map store up to n elements.",
    "visualizerUrl": "/visualizers/top_k_frequent_elements_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Max frequency is bounded by n, enabling bucket indexing."
    ],
    "importantPattern": "Bucket Sort by Frequency",
    "commonMistakes": [
      "Sorting entire map in O(n log n)."
    ],
    "optimalApproach": "Bucket Sort (Inverse Frequency Indexing)",
    "relatedProblems": [
      {
        "number": 973,
        "title": "K Closest Points to Origin",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/top-k-frequent-elements/"
  },
  {
    "id": "majority-element",
    "number": 169,
    "title": "Majority Element",
    "slug": "majority-element",
    "difficulty": "Easy",
    "categories": [
      "Arrays",
      "Math"
    ],
    "description": "Given an array nums of size n, return the majority element that appears more than ⌊n / 2⌋ times.",
    "inputFormat": "nums = [int]",
    "outputFormat": "int",
    "constraints": [
      "1 <= n <= 5 * 10^4",
      "Majority element always exists."
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [3, 2, 3]",
        "output": "3",
        "explanation": "3 appears 2 times (> 3/2).",
        "type": "official"
      }
    ],
    "approach": "Boyer-Moore Voting Algorithm: Candidate and count counter. Count increments when matching, decrements on mismatch.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Nominate Candidate",
        "description": "If count === 0, candidate = nums[i].",
        "stateSnapshot": "candidate = 3, count = 1",
        "highlight": "Nominate"
      },
      {
        "step": 2,
        "title": "Vote Balancing",
        "description": "num === candidate ? count++ : count--.",
        "stateSnapshot": "count balance",
        "highlight": "Vote"
      },
      {
        "step": 3,
        "title": "Return Winner",
        "description": "Candidate surviving is majority.",
        "stateSnapshot": "return candidate",
        "highlight": "Winner"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single linear pass.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Only candidate and count variables.",
    "visualizerUrl": "/visualizers/majority_element_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Majority element withstands cancellation from all other elements."
    ],
    "importantPattern": "Boyer-Moore Majority Vote",
    "commonMistakes": [
      "Using extra hash map when O(1) space is required."
    ],
    "optimalApproach": "Boyer-Moore Voting Algorithm",
    "relatedProblems": [
      {
        "number": 229,
        "title": "Majority Element II",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/majority-element/"
  },
  {
    "id": "majority-element-ii",
    "number": 229,
    "title": "Majority Element II",
    "slug": "majority-element-ii",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Hashing"
    ],
    "description": "Given an integer array of size n, find all elements that appear more than ⌊ n/3 ⌋ times in linear time and O(1) space.",
    "inputFormat": "nums = [int]",
    "outputFormat": "[int]",
    "constraints": [
      "1 <= nums.length <= 5 * 10^4"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [3, 2, 3]",
        "output": "[3]",
        "explanation": "3 appears 2 times (> 1).",
        "type": "official"
      }
    ],
    "approach": "Extended Boyer-Moore: At most 2 candidates can appear > n/3 times. Use dual candidates in pass 1, verify exact counts in pass 2.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Dual Candidates",
        "description": "Track cand1, cand2 with count1, count2.",
        "stateSnapshot": "cand1 = null, cand2 = null",
        "highlight": "Dual"
      },
      {
        "step": 2,
        "title": "Verification Pass",
        "description": "Count actual occurrences across array.",
        "stateSnapshot": "count occurrences",
        "highlight": "Verify"
      },
      {
        "step": 3,
        "title": "Filter Winners",
        "description": "Keep candidates with count > n/3.",
        "stateSnapshot": "return winners",
        "highlight": "Result"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Two passes of length n.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Fixed dual candidate pointers.",
    "visualizerUrl": "/visualizers/majority_element_ii_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "At most k-1 elements can exceed n/k frequency."
    ],
    "importantPattern": "Extended Boyer-Moore Dual Candidate",
    "commonMistakes": [
      "Skipping the second verification pass."
    ],
    "optimalApproach": "Extended Boyer-Moore (2 Candidates, 2 Passes)",
    "relatedProblems": [
      {
        "number": 169,
        "title": "Majority Element",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/majority-element-ii/"
  },
  {
    "id": "longest-consecutive-sequence",
    "number": 128,
    "title": "Longest Consecutive Sequence",
    "slug": "longest-consecutive-sequence",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Hashing"
    ],
    "description": "Given an unsorted array of integers nums, return the length of the longest consecutive elements sequence in O(n) time.",
    "inputFormat": "nums = [int]",
    "outputFormat": "int",
    "constraints": [
      "0 <= nums.length <= 10^5"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [100, 4, 200, 1, 3, 2]",
        "output": "4",
        "explanation": "Sequence is [1, 2, 3, 4].",
        "type": "official"
      }
    ],
    "approach": "HashSet sequence boundary: Only expand sequence if !numSet.has(x - 1). This ensures each element is visited at most twice.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Set Insert",
        "description": "Store nums in HashSet for O(1) lookups.",
        "stateSnapshot": "set = Set(nums)",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Start Boundary Check",
        "description": "If !set.has(x - 1), x is start of a sequence.",
        "stateSnapshot": "!set.has(x - 1)",
        "highlight": "Start"
      },
      {
        "step": 3,
        "title": "Count Streak",
        "description": "Increment while set.has(curr++).",
        "stateSnapshot": "streak = 4",
        "highlight": "Streak"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Each number is touched at most twice.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "HashSet stores up to n elements.",
    "visualizerUrl": "/visualizers/longest_consecutive_sequence_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Filter starting numbers with !has(x - 1) to avoid redundant scans."
    ],
    "importantPattern": "Set Sequence Origin Detection",
    "commonMistakes": [
      "Scanning from all numbers instead of sequence origins."
    ],
    "optimalApproach": "HashSet with Sequence Origin Filter",
    "relatedProblems": [
      {
        "number": 1,
        "title": "Two Sum",
        "difficulty": "Easy"
      },
      {
        "number": 3,
        "title": "Longest Substring Without Repeating Characters",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/longest-consecutive-sequence/"
  },
  {
    "id": "group-anagrams",
    "number": 49,
    "title": "Group Anagrams",
    "slug": "group-anagrams",
    "difficulty": "Medium",
    "categories": [
      "Strings",
      "Hashing"
    ],
    "description": "Given an array of strings strs, group the anagrams together in any order.",
    "inputFormat": "strs = [string]",
    "outputFormat": "[[string]]",
    "constraints": [
      "1 <= strs.length <= 10^4",
      "0 <= strs[i].length <= 100"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "strs = [\"eat\",\"tea\",\"tan\",\"ate\",\"nat\",\"bat\"]",
        "output": "[[\"bat\"],[\"nat\",\"tan\"],[\"ate\",\"eat\",\"tea\"]]",
        "explanation": "Grouped anagrams.",
        "type": "official"
      }
    ],
    "approach": "Canonical sorted key hashing: Sort each string (e.g. \"eat\" -> \"aet\") and group words under map[key].",
    "flowSteps": [
      {
        "step": 1,
        "title": "Canonical Key",
        "description": "Sort chars of word to form map key.",
        "stateSnapshot": "key = \"aet\"",
        "highlight": "Key"
      },
      {
        "step": 2,
        "title": "Append to Bucket",
        "description": "map[key].push(word).",
        "stateSnapshot": "map[\"aet\"] = [\"eat\", \"tea\"]",
        "highlight": "Bucket"
      },
      {
        "step": 3,
        "title": "Return Values",
        "description": "Return all arrays in map.",
        "stateSnapshot": "return Array.from(map.values())",
        "highlight": "Result"
      }
    ],
    "timeComplexity": "O(n * k log k)",
    "timeComplexityExplanation": "Sorting string of length k takes k log k.",
    "spaceComplexity": "O(n * k)",
    "spaceComplexityExplanation": "Stores all characters across anagram groups.",
    "visualizerUrl": "/visualizers/group_anagrams_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "All anagrams share the identical sorted character representation."
    ],
    "importantPattern": "Canonical Representation Hashing",
    "commonMistakes": [
      "Using ASCII sum which has hash collisions."
    ],
    "optimalApproach": "Sorted Key Hash Map Grouping",
    "relatedProblems": [
      {
        "number": 242,
        "title": "Valid Anagram",
        "difficulty": "Easy"
      },
      {
        "number": 1941,
        "title": "Check if All Characters Have Equal Number of Occurrences",
        "difficulty": "Easy"
      },
      {
        "number": 567,
        "title": "Permutation in String",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/group-anagrams/"
  },
  {
    "id": "max-meetings",
    "number": 252,
    "title": "Max Meetings in One Room",
    "slug": "max-meetings",
    "difficulty": "Medium",
    "categories": [
      "Greedy",
      "Sorting"
    ],
    "description": "Given start and end times of meetings, find the maximum number of meetings that can be accommodated in one room without overlap.",
    "inputFormat": "start = [int], end = [int]",
    "outputFormat": "int",
    "constraints": [
      "1 <= n <= 10^5"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "start = [1, 3, 0, 5, 8, 5], end = [2, 4, 6, 7, 9, 9]",
        "output": "4",
        "explanation": "Meetings (1,2), (3,4), (5,7), (8,9) can be scheduled.",
        "type": "official"
      }
    ],
    "approach": "Greedy Interval Scheduling: Sort meetings by earliest finish time. Always pick the meeting that finishes earliest and starts after the previous meeting ended.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Sort by End Time",
        "description": "Sort intervals by finishing time ascending.",
        "stateSnapshot": "intervals.sort((a,b) => a.end - b.end)",
        "highlight": "Sort"
      },
      {
        "step": 2,
        "title": "Greedy Selection",
        "description": "If start >= lastEndTime, schedule meeting.",
        "stateSnapshot": "lastEndTime = current.end, count++",
        "highlight": "Schedule"
      }
    ],
    "timeComplexity": "O(n log n)",
    "timeComplexityExplanation": "Sorting intervals dominates runtime.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Holds meetings array.",
    "visualizerUrl": "/visualizers/max_meetings_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Earliest end time leaves the maximum possible remaining time for subsequent meetings."
    ],
    "importantPattern": "Greedy Interval Scheduling",
    "commonMistakes": [
      "Sorting by start time instead of end time."
    ],
    "optimalApproach": "Sort by Finish Time Greedy Selection",
    "relatedProblems": [
      {
        "number": 452,
        "title": "Minimum Number of Arrows to Burst Balloons",
        "difficulty": "Medium"
      },
      {
        "number": 56,
        "title": "Meeting Rooms (Interval Overlap)",
        "difficulty": "Medium"
      },
      {
        "number": 253,
        "title": "Minimum Railway Platforms (Interval Scheduling)",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/meeting-rooms/"
  },
  {
    "id": "balanced-split-array",
    "number": 724,
    "title": "Find Pivot Index (Balanced Split Array)",
    "slug": "find-pivot-index",
    "difficulty": "Easy",
    "categories": [
      "Arrays",
      "Prefix Sum"
    ],
    "description": "Calculate the pivot index of an array where the sum of numbers strictly to the left equals the sum of numbers strictly to the right.",
    "inputFormat": "nums = [int]",
    "outputFormat": "int",
    "constraints": [
      "1 <= nums.length <= 10^4"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [1, 7, 3, 6, 5, 6]",
        "output": "3",
        "explanation": "Left sum 1+7+3 = 11, Right sum 5+6 = 11.",
        "type": "official"
      }
    ],
    "approach": "Compute totalSum. As you iterate i, rightSum = totalSum - leftSum - nums[i]. If leftSum === rightSum, return i.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Compute Total Sum",
        "description": "Sum all elements in one pass.",
        "stateSnapshot": "totalSum = 28",
        "highlight": "Total"
      },
      {
        "step": 2,
        "title": "Balance Check",
        "description": "Check if leftSum === totalSum - leftSum - num.",
        "stateSnapshot": "leftSum === rightSum?",
        "highlight": "Balance"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Two passes of array length n.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Only scalar sums stored.",
    "visualizerUrl": "/visualizers/balanced_split_array_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "rightSum = totalSum - leftSum - nums[i] eliminates extra array allocations."
    ],
    "importantPattern": "Running Prefix Sum Balance",
    "commonMistakes": [
      "Including current element in left or right sum."
    ],
    "optimalApproach": "Total Sum Running Prefix Comparison",
    "relatedProblems": [
      {
        "number": 1480,
        "title": "Running Sum of 1d Array (Prefix Sum)",
        "difficulty": "Easy"
      },
      {
        "number": 238,
        "title": "Product of Array Except Self",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/find-pivot-index/"
  },
  {
    "id": "floyds-cycle-detection",
    "number": 141,
    "title": "Linked List Cycle (Floyd's Cycle Detection)",
    "slug": "linked-list-cycle",
    "difficulty": "Easy",
    "categories": [
      "Linked Lists",
      "Two Pointers"
    ],
    "description": "Given head of a linked list, determine if the linked list has a cycle in it using two pointers (slow and fast).",
    "inputFormat": "head = ListNode",
    "outputFormat": "boolean (true | false)",
    "constraints": [
      "0 <= nodes <= 10^4"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "head = [3,2,0,-4], pos = 1",
        "output": "true",
        "explanation": "Tail connects to node 1.",
        "type": "official"
      }
    ],
    "approach": "Tortoise and Hare: slow moves 1 step, fast moves 2 steps. If there is a cycle, fast and slow will meet.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Init Pointers",
        "description": "Set slow = head, fast = head.",
        "stateSnapshot": "slow = head, fast = head",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Advance Pointers",
        "description": "slow = slow.next, fast = fast.next.next.",
        "stateSnapshot": "moving through nodes",
        "highlight": "Advance"
      },
      {
        "step": 3,
        "title": "Detect Collision",
        "description": "If slow === fast, return true.",
        "stateSnapshot": "slow === fast -> true",
        "highlight": "Collision"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Fast pointer catches slow within cycle length.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Only two pointer variables.",
    "visualizerUrl": "/visualizers/floyd_s_cycle_detection_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "In a cyclic track, the faster runner is guaranteed to lap the slower runner."
    ],
    "importantPattern": "Fast & Slow Pointers (Tortoise & Hare)",
    "commonMistakes": [
      "Not checking fast.next !== null before fast.next.next."
    ],
    "optimalApproach": "Floyd's Tortoise and Hare Cycle Finding",
    "relatedProblems": [
      {
        "number": 876,
        "title": "Middle of the Linked List",
        "difficulty": "Easy"
      },
      {
        "number": 83,
        "title": "Remove Duplicates from Sorted List",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/linked-list-cycle/"
  },
  {
    "id": "k-closest-points-to-origin",
    "number": 973,
    "title": "K Closest Points to Origin",
    "slug": "k-closest-points-to-origin",
    "difficulty": "Medium",
    "categories": [
      "Heaps / Priority Queues",
      "Math"
    ],
    "description": "Given an array of points where points[i] = [xi, yi] and an integer k, return the k closest points to the origin (0, 0).",
    "inputFormat": "points = [[int, int]], k = int",
    "outputFormat": "[[int, int]]",
    "constraints": [
      "1 <= k <= points.length <= 10^4"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "points = [[1,3],[-2,2]], k = 1",
        "output": "[[-2,2]]",
        "explanation": "Distance (-2)^2 + 2^2 = 8 is smaller than 1^2 + 3^2 = 10.",
        "type": "official"
      }
    ],
    "approach": "Max-Heap of size k: Keep the k closest elements. If current distance is smaller than heap top, pop root and push new point.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Distance Metric",
        "description": "Euclidean squared distance x^2 + y^2.",
        "stateSnapshot": "dist = x*x + y*y",
        "highlight": "Distance"
      },
      {
        "step": 2,
        "title": "Maintain Max-Heap",
        "description": "If heap size > k, pop maximum distance.",
        "stateSnapshot": "maxHeap.size === k",
        "highlight": "Heap"
      },
      {
        "step": 3,
        "title": "Collect K Points",
        "description": "Remaining points in heap are the k closest.",
        "stateSnapshot": "return heap items",
        "highlight": "Result"
      }
    ],
    "timeComplexity": "O(n log k)",
    "timeComplexityExplanation": "Maintaining a heap of size k for n points takes O(n log k).",
    "spaceComplexity": "O(k)",
    "spaceComplexityExplanation": "Heap stores at most k items.",
    "visualizerUrl": "/visualizers/k_closest_points_to_origin_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Square root is unnecessary since x^2 + y^2 preserves relative order."
    ],
    "importantPattern": "Bounded Max-Heap for Top-K Smallest",
    "commonMistakes": [
      "Using Min-Heap of size n (O(n log n)) instead of Max-Heap of size k."
    ],
    "optimalApproach": "Bounded Max-Heap of size K",
    "relatedProblems": [
      {
        "number": 347,
        "title": "Top K Frequent Elements",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/k-closest-points-to-origin/"
  },
  {
    "id": "min-moves-to-equal-elements",
    "number": 453,
    "title": "Minimum Moves to Equal Array Elements",
    "slug": "min-moves-to-equal-elements",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Math"
    ],
    "description": "Given an integer array nums of size n, return the minimum number of moves required to make all array elements equal, where a move increments n - 1 elements by 1.",
    "inputFormat": "nums = [int]",
    "outputFormat": "int",
    "constraints": [
      "1 <= nums.length <= 10^5"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [1, 2, 3]",
        "output": "3",
        "explanation": "[1,2,3] -> [2,3,3] -> [3,4,3] -> [4,4,4].",
        "type": "official"
      }
    ],
    "approach": "Mathematical inversion: Incrementing n - 1 elements by 1 is mathematically equivalent to decrementing 1 element by 1. Therefore, total moves = sum(nums) - n * min(nums).",
    "flowSteps": [
      {
        "step": 1,
        "title": "Find Min Value",
        "description": "Locate minimum element in nums.",
        "stateSnapshot": "minVal = Math.min(...nums)",
        "highlight": "Min"
      },
      {
        "step": 2,
        "title": "Accumulate Deviations",
        "description": "Sum (x - minVal) for all elements x.",
        "stateSnapshot": "moves += (x - minVal)",
        "highlight": "Sum"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single pass to find minimum and sum differences.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Constant space.",
    "visualizerUrl": "/visualizers/min_moves_to_equal_elements_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Incrementing n - 1 elements by 1 is relative to decrementing 1 element by 1."
    ],
    "importantPattern": "Relative Delta Mathematical Inversion",
    "commonMistakes": [
      "Simulating increments step-by-step."
    ],
    "optimalApproach": "Mathematical Reduction to Minimum Element",
    "relatedProblems": [
      {
        "number": 169,
        "title": "Majority Element",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/minimum-moves-to-equal-elements/"
  },
  {
    "id": "grid-reachability-bfs",
    "number": 1091,
    "title": "Shortest Path in Binary Matrix (Grid Reachability BFS)",
    "slug": "shortest-path-in-binary-matrix",
    "difficulty": "Medium",
    "categories": [
      "Graphs",
      "Queues"
    ],
    "description": "Given an n x n binary matrix grid, return the length of the shortest clear path from top-left (0, 0) to bottom-right (n - 1, n - 1) using BFS traversal.",
    "inputFormat": "grid = [[int]]",
    "outputFormat": "int",
    "constraints": [
      "n == grid.length",
      "grid[i][j] is 0 or 1"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "grid = [[0,1],[1,0]]",
        "output": "2",
        "explanation": "Path (0,0) -> (1,1) length 2.",
        "type": "official"
      }
    ],
    "approach": "Breadth-First Search (BFS): Use queue to explore cells level by level across all 8 cardinal and diagonal directions.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Queue Setup",
        "description": "Enqueue (0,0, dist=1) if grid[0][0] == 0.",
        "stateSnapshot": "queue = [[0, 0, 1]]",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Level Traversal",
        "description": "Dequeue (r, c) and visit all valid 8 neighbor cells.",
        "stateSnapshot": "explore 8 directions",
        "highlight": "BFS"
      },
      {
        "step": 3,
        "title": "Target Reached",
        "description": "Return dist when reaching destination.",
        "stateSnapshot": "r == n-1 && c == n-1",
        "highlight": "Found"
      }
    ],
    "timeComplexity": "O(n^2)",
    "timeComplexityExplanation": "Visits each cell in the n x n grid at most once.",
    "spaceComplexity": "O(n^2)",
    "spaceComplexityExplanation": "Queue stores at most n^2 coordinates.",
    "visualizerUrl": "/visualizers/grid_reachability_bfs_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "BFS guarantees shortest path in unweighted graphs."
    ],
    "importantPattern": "Multi-Directional BFS Grid Traversal",
    "commonMistakes": [
      "Using DFS which does not guarantee shortest path."
    ],
    "optimalApproach": "Queue-based BFS with 8 Directions",
    "relatedProblems": [
      {
        "number": 232,
        "title": "Implement Queue using Stacks",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/shortest-path-in-binary-matrix/"
  },
  {
    "id": "meeting-overlap",
    "number": 56,
    "title": "Meeting Rooms (Interval Overlap)",
    "slug": "meeting-rooms",
    "difficulty": "Easy",
    "categories": [
      "Arrays",
      "Sorting",
      "Greedy"
    ],
    "description": "Given an array of meeting time intervals where intervals[i] = [starti, endi], determine if a person could attend all meetings without overlap.",
    "inputFormat": "intervals = [[int, int]]",
    "outputFormat": "boolean (true | false)",
    "constraints": [
      "0 <= intervals.length <= 10^4"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "intervals = [[0,30],[5,10],[15,20]]",
        "output": "false",
        "explanation": "[0,30] overlaps with [5,10].",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "intervals = [[7,10],[2,4]]",
        "output": "true",
        "explanation": "No overlapping intervals.",
        "type": "official"
      }
    ],
    "approach": "Sort intervals by start time. Iterate through intervals from i = 1 to n - 1: if intervals[i][0] < intervals[i - 1][1], return false.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Sort by Start Time",
        "description": "Sort meetings by start ascending.",
        "stateSnapshot": "intervals.sort((a,b) => a[0] - b[0])",
        "highlight": "Sort"
      },
      {
        "step": 2,
        "title": "Adjacent Check",
        "description": "If current start < previous end, conflict exists.",
        "stateSnapshot": "intervals[i][0] < intervals[i-1][1] -> false",
        "highlight": "Conflict"
      }
    ],
    "timeComplexity": "O(n log n)",
    "timeComplexityExplanation": "Sorting dominates.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "In-place sorting.",
    "visualizerUrl": "/visualizers/meeting_overlap_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Sorting brings potential overlapping intervals directly adjacent to each other."
    ],
    "importantPattern": "Interval Sorting & Adjacent Sweep",
    "commonMistakes": [
      "Comparing non-adjacent intervals without sorting."
    ],
    "optimalApproach": "Sort by Start Time Adjacent Comparison",
    "relatedProblems": [
      {
        "number": 252,
        "title": "Max Meetings in One Room",
        "difficulty": "Easy"
      },
      {
        "number": 452,
        "title": "Minimum Number of Arrows to Burst Balloons",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/meeting-rooms/"
  },
  {
    "id": "max-inventory-increase",
    "number": 53,
    "title": "Maximum Subarray (Max Inventory Increase)",
    "slug": "maximum-subarray",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Dynamic Programming"
    ],
    "description": "Given an integer array nums, find the contiguous subarray (containing at least one number) which has the largest sum and return its sum (Kadane's Algorithm).",
    "inputFormat": "nums = [int]",
    "outputFormat": "int",
    "constraints": [
      "1 <= nums.length <= 10^5",
      "-10^4 <= nums[i] <= 10^4"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [-2,1,-3,4,-1,2,1,-5,4]",
        "output": "6",
        "explanation": "Subarray [4,-1,2,1] has the largest sum = 6.",
        "type": "official"
      }
    ],
    "approach": "Kadane's Algorithm: Track currentSum and maxSum. At each step, currentSum = max(nums[i], currentSum + nums[i]). Update maxSum = max(maxSum, currentSum).",
    "flowSteps": [
      {
        "step": 1,
        "title": "State Init",
        "description": "currentSum = nums[0], maxSum = nums[0].",
        "stateSnapshot": "currentSum = nums[0], maxSum = nums[0]",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Kadane Step",
        "description": "currentSum = max(nums[i], currentSum + nums[i]).",
        "stateSnapshot": "maxSum = max(maxSum, currentSum)",
        "highlight": "Update"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single pass of length n.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Constant variables.",
    "visualizerUrl": "/visualizers/max_inventory_increase_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "If currentSum drops below 0, discard it and restart at current element."
    ],
    "importantPattern": "Kadane's Running Subarray Sum",
    "commonMistakes": [
      "Initializing maxSum to 0 when all elements are negative."
    ],
    "optimalApproach": "Kadane's Algorithm",
    "relatedProblems": [
      {
        "number": 55,
        "title": "Jump Game",
        "difficulty": "Medium"
      },
      {
        "number": 1480,
        "title": "Running Sum of 1d Array (Prefix Sum)",
        "difficulty": "Easy"
      },
      {
        "number": 121,
        "title": "Best Time to Buy and Sell Stock",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/maximum-subarray/"
  },
  {
    "id": "longest-substring-without-repeating-characters",
    "number": 3,
    "title": "Longest Substring Without Repeating Characters",
    "slug": "longest-substring-without-repeating-characters",
    "difficulty": "Medium",
    "categories": [
      "Sliding Window",
      "Hashing",
      "Strings"
    ],
    "description": "Given a string s, find the length of the longest substring without duplicate characters.\n\nA substring is a contiguous non-empty sequence of characters within a string.",
    "inputFormat": "s = string",
    "outputFormat": "int (maximum length)",
    "constraints": [
      "0 <= s.length <= 5 * 10^4",
      "s consists of English letters, digits, symbols and spaces"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "s = \"abcabcbb\"",
        "output": "3",
        "explanation": "The answer is \"abc\", with the length of 3.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "s = \"bbbbb\"",
        "output": "1",
        "explanation": "The answer is \"b\", with the length of 1.",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "s = \"pwwkew\"",
        "output": "3",
        "explanation": "The answer is \"wke\", with the length of 3. Notice that the answer must be a substring, \"pwke\" is a subsequence and not a substring.",
        "type": "official"
      }
    ],
    "approach": "Sliding Window with HashSet: Maintain a dynamic window s[left..right] and a HashSet<Character> storing all characters currently in the window. As right advances from 0 to s.length() - 1, read ch = s.charAt(right). While set.contains(ch), remove s.charAt(left) from the set and increment left++ until the duplicate is evicted. Then add ch to the set and update maxLength = Math.max(maxLength, right - left + 1). Because both left and right only move forward, this runs in amortized O(n) time.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Window & Set",
        "description": "Set left = 0, maxLength = 0, and allocate an empty HashSet<Character> to track window characters.",
        "stateSnapshot": "left = 0, maxLength = 0, set = {}",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Shrink Window on Duplicate Conflict",
        "description": "While set.contains(s.charAt(right)): remove s.charAt(left) from set and advance left++ until the conflict is resolved.",
        "stateSnapshot": "while (set.contains(ch)) { set.remove(s[left++]); }",
        "highlight": "Evict"
      },
      {
        "step": 3,
        "title": "Expand Window & Update Max",
        "description": "Add s.charAt(right) to set, and update maxLength = Math.max(maxLength, right - left + 1).",
        "stateSnapshot": "set.add(ch); maxLength = max(maxLength, right - left + 1)",
        "highlight": "Expand"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Each character is visited by right once and left at most once, and added/removed from the HashSet at most once.",
    "spaceComplexity": "O(min(n, |Σ|))",
    "spaceComplexityExplanation": "The HashSet stores at most min(n, |Σ|) distinct characters where Σ is the character alphabet.",
    "visualizerUrl": "/visualizers/longest_substring_without_repeating_sliding_window_visualizer.html",
    "addedDate": "2026-11-30",
    "solutions": [
      {
        "id": "sliding-window-hashmap",
        "label": "Sliding Window + HashMap (Last Seen)",
        "badge": "Optimal · O(n)",
        "approach": "Track each character's last seen index in a HashMap; when a duplicate appears inside [left..right], jump left directly to lastSeen[ch] + 1 in O(1).",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(min(n, |Σ|))",
        "visualizerUrl": "/visualizers/longest_substring_without_repeating_sliding_window_visualizer.html"
      },
      {
        "id": "sliding-window-hashset",
        "label": "Sliding Window + HashSet Eviction",
        "badge": "HashSet · O(n)",
        "approach": "Maintain a HashSet of active window characters and evict s[left++] while the incoming character is already in the set.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(min(n, |Σ|))",
        "visualizerUrl": "/visualizers/longest_substring_without_repeating_characters_visualizer.html"
      },
      {
        "id": "brute-force-hashset",
        "label": "Brute Force (All Substrings + HashSet)",
        "badge": "Brute Force · O(n²)",
        "approach": "Try every starting index i and extend j while characters remain unique in a fresh HashSet, breaking immediately on the first duplicate.",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(min(n, |Σ|))",
        "visualizerUrl": "/visualizers/longest_substring_without_repeating_bruteforce_visualizer.html"
      }
    ],
    "keyObservations": [
      "Contiguous substring constraint makes this ideal for a two-pointer sliding window where right expands and left contracts.",
      "Using a HashSet guarantees O(1) membership checks to immediately catch duplicate characters.",
      "Although there is a nested while loop, each character enters and exits the set at most once, maintaining linear O(n) runtime."
    ],
    "importantPattern": "Elastic Sliding Window with Dynamic Set Contraction",
    "commonMistakes": [
      "Confusing substrings (must be contiguous) with subsequences.",
      "Forgetting to handle spaces, digits, and special characters.",
      "Failing to advance the left pointer when removing duplicates from the HashSet."
    ],
    "optimalApproach": "Sliding Window with HashSet Eviction",
    "relatedProblems": [
      {
        "number": 128,
        "title": "Longest Consecutive Sequence",
        "difficulty": "Medium"
      },
      {
        "number": 1446,
        "title": "Consecutive Characters (Longest Equal Run)",
        "difficulty": "Easy"
      },
      {
        "number": 125,
        "title": "Valid Palindrome",
        "difficulty": "Easy"
      },
      {
        "number": 11,
        "title": "Container With Most Water",
        "difficulty": "Medium"
      },
      {
        "number": 424,
        "title": "Longest Repeating Character Replacement",
        "difficulty": "Medium"
      },
      {
        "number": 567,
        "title": "Permutation in String",
        "difficulty": "Medium"
      },
      {
        "number": 76,
        "title": "Minimum Window Substring",
        "difficulty": "Hard"
      },
      {
        "number": 239,
        "title": "Sliding Window Maximum",
        "difficulty": "Hard"
      },
      {
        "number": 1004,
        "title": "Max Consecutive Ones III",
        "difficulty": "Medium"
      },
      {
        "number": 340,
        "title": "Longest Substring with At Most K Distinct Characters",
        "difficulty": "Medium"
      },
      {
        "number": 1358,
        "title": "Number of Substrings Containing All Three Characters",
        "difficulty": "Medium"
      },
      {
        "number": 930,
        "title": "Binary Subarrays With Sum",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/longest-substring-without-repeating-characters/"
  },
  {
    "id": "min-stack",
    "number": 155,
    "title": "Min Stack (Dual Stack O(1) Minimum)",
    "slug": "min-stack",
    "difficulty": "Medium",
    "categories": [
      "Stacks"
    ],
    "description": "Design a stack that supports push, pop, top, and retrieving the minimum element in constant time O(1).",
    "inputFormat": "[\"MinStack\",\"push\",\"push\",\"push\",\"getMin\",\"pop\",\"top\",\"getMin\"]",
    "outputFormat": "[null,null,null,null,-3,null,0,-2]",
    "constraints": [
      "Methods called up to 3 * 10^4 times"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "push(-2), push(0), push(-3), getMin() -> -3, pop(), top() -> 0, getMin() -> -2",
        "output": "-3, 0, -2",
        "explanation": "O(1) min extraction.",
        "type": "official"
      }
    ],
    "approach": "Dual Stack technique: Maintain primary stack for values and secondary minStack for prefix minimums. Every push pushes Math.min(val, minStack.peek()), and pop() pops both stacks in O(1) time.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Push Operation",
        "description": "stack.push(val); minStack.push(minStack.isEmpty() ? val : Math.min(val, minStack.peek())).",
        "stateSnapshot": "minStack keeps track of minimum at each depth",
        "highlight": "Push"
      },
      {
        "step": 2,
        "title": "Pop & GetMin in O(1)",
        "description": "pop() pops both stack and minStack; getMin() returns minStack.peek() in O(1).",
        "stateSnapshot": "return minStack.peek()",
        "highlight": "O(1) Min"
      }
    ],
    "timeComplexity": "O(1)",
    "timeComplexityExplanation": "All operations push, pop, top, getMin run in constant O(1) time.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Dual stacks each hold n elements.",
    "visualizerUrl": "/visualizers/minstack_dual_stack_visualizer.html",
    "addedDate": "2026-11-25",
    "keyObservations": [
      "Pairing each value with the minimum seen up to that level enables instant rollback on pop."
    ],
    "importantPattern": "Dual Stack State Snapshot",
    "commonMistakes": [
      "Scanning stack linearly for minimum (O(n) instead of O(1))."
    ],
    "optimalApproach": "Dual Stack with Parallel Minimum Tracking",
    "relatedProblems": [
      {
        "number": 20,
        "title": "Valid Parentheses (Balanced Stack)",
        "difficulty": "Easy"
      },
      {
        "number": 150,
        "title": "Evaluate Reverse Polish Notation",
        "difficulty": "Medium"
      },
      {
        "number": 496,
        "title": "Next Greater Element I",
        "difficulty": "Easy"
      },
      {
        "number": 232,
        "title": "Implement Queue using Stacks",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/min-stack/"
  },
  {
    "id": "same-frequencies-hashmap",
    "number": 1941,
    "title": "Check if All Characters Have Equal Number of Occurrences",
    "slug": "check-if-all-characters-have-equal-number-of-occurrences",
    "difficulty": "Easy",
    "categories": [
      "Strings",
      "Hashing"
    ],
    "description": "Given a string s, return true if all characters that appear in s have the same number of occurrences, and false otherwise.",
    "inputFormat": "s = string",
    "outputFormat": "boolean (true | false)",
    "constraints": [
      "1 <= s.length <= 1000"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "s = \"abacbc\"",
        "output": "true",
        "explanation": "Every character appears 2 times.",
        "type": "official"
      }
    ],
    "approach": "Count character frequencies with HashMap. Convert frequencies into a Set. If set.size === 1, return true.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Frequency Count",
        "description": "Count each character using map.",
        "stateSnapshot": "freq = {a:2, b:2, c:2}",
        "highlight": "Count"
      },
      {
        "step": 2,
        "title": "Uniqueness Check",
        "description": "new Set(Object.values(freq)).size === 1.",
        "stateSnapshot": "Set([2]).size === 1 -> true",
        "highlight": "Verify"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single pass to build frequency map.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "At most 26 lowercase English characters.",
    "visualizerUrl": "/visualizers/same_frequencies_hashmap_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "A Set of map values having size 1 implies all frequencies are identical."
    ],
    "importantPattern": "Frequency Homogeneity via Set",
    "commonMistakes": [
      "Checking empty strings."
    ],
    "optimalApproach": "Frequency Hash Map + Set Length Check",
    "relatedProblems": [
      {
        "number": 242,
        "title": "Valid Anagram",
        "difficulty": "Easy"
      },
      {
        "number": 49,
        "title": "Group Anagrams",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/check-if-all-characters-have-equal-number-of-occurrences/"
  },
  {
    "id": "middle-of-the-linked-list",
    "number": 876,
    "title": "Middle of the Linked List",
    "slug": "middle-of-the-linked-list",
    "difficulty": "Easy",
    "categories": [
      "Linked Lists",
      "Two Pointers"
    ],
    "description": "Given the head of a singly linked list, return the middle node of the linked list. If there are two middle nodes, return the second middle node.",
    "inputFormat": "head = ListNode",
    "outputFormat": "ListNode",
    "constraints": [
      "1 <= nodes <= 100"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "head = [1,2,3,4,5]",
        "output": "[3,4,5]",
        "explanation": "Middle node is 3.",
        "type": "official"
      }
    ],
    "approach": "Fast and slow pointer: slow advances 1 node, fast advances 2 nodes. When fast reaches end, slow is at middle.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Init Pointers",
        "description": "slow = head, fast = head.",
        "stateSnapshot": "slow = 1, fast = 1",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Advance Pointers",
        "description": "slow = slow.next, fast = fast.next.next.",
        "stateSnapshot": "slow at middle when fast at end",
        "highlight": "Traverse"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single pass traversal.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Two pointers only.",
    "visualizerUrl": "/visualizers/middle_of_the_linked_list_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Fast travels at 2x speed, leaving slow at exactly 0.5x when fast finishes."
    ],
    "importantPattern": "2x Fast-Slow Pointer Stride",
    "commonMistakes": [
      "Not checking fast && fast.next."
    ],
    "optimalApproach": "Tortoise and Hare Midpoint Detection",
    "relatedProblems": [
      {
        "number": 141,
        "title": "Linked List Cycle (Floyd's Cycle Detection)",
        "difficulty": "Easy"
      },
      {
        "number": 83,
        "title": "Remove Duplicates from Sorted List",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/middle-of-the-linked-list/"
  },
  {
    "id": "remove-duplicates-linked-list",
    "number": 83,
    "title": "Remove Duplicates from Sorted List",
    "slug": "remove-duplicates-from-sorted-list",
    "difficulty": "Easy",
    "categories": [
      "Linked Lists"
    ],
    "description": "Given the head of a sorted linked list, delete all duplicates such that each element appears only once. Return the linked list sorted as well.",
    "inputFormat": "head = ListNode",
    "outputFormat": "ListNode",
    "constraints": [
      "0 <= nodes <= 300"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "head = [1,1,2]",
        "output": "[1,2]",
        "explanation": "Duplicate 1 removed.",
        "type": "official"
      }
    ],
    "approach": "Single pointer curr: if curr.val === curr.next.val, bypass curr.next = curr.next.next. Else curr = curr.next.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Check Next Node",
        "description": "Compare curr.val with curr.next.val.",
        "stateSnapshot": "curr.val === curr.next.val?",
        "highlight": "Compare"
      },
      {
        "step": 2,
        "title": "Bypass Duplicate",
        "description": "curr.next = curr.next.next.",
        "stateSnapshot": "skip duplicate node",
        "highlight": "Bypass"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single pass visiting each node once.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "In-place pointer redirection.",
    "visualizerUrl": "/visualizers/remove_duplicates_linked_list_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Because list is sorted, duplicates are strictly consecutive."
    ],
    "importantPattern": "Sequential Pointer Relinking",
    "commonMistakes": [
      "Moving curr forward after deleting a duplicate (misses triplicates)."
    ],
    "optimalApproach": "Single-Pass In-Place Bypass",
    "relatedProblems": [
      {
        "number": 876,
        "title": "Middle of the Linked List",
        "difficulty": "Easy"
      },
      {
        "number": 141,
        "title": "Linked List Cycle (Floyd's Cycle Detection)",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/remove-duplicates-from-sorted-list/"
  },
  {
    "id": "queue-using-two-stacks",
    "number": 232,
    "title": "Implement Queue using Stacks",
    "slug": "implement-queue-using-stacks",
    "difficulty": "Easy",
    "categories": [
      "Stacks",
      "Queues"
    ],
    "description": "Implement a first-in-first-out (FIFO) queue using only two standard LIFO stacks.",
    "inputFormat": "[\"MyQueue\",\"push\",\"push\",\"peek\",\"pop\",\"empty\"]",
    "outputFormat": "[null,null,null,1,1,false]",
    "constraints": [
      "Up to 100 calls to push, pop, peek, empty"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "push(1), push(2), peek() -> 1, pop() -> 1, empty() -> false",
        "output": "1, 1, false",
        "explanation": "FIFO behavior.",
        "type": "official"
      }
    ],
    "approach": "Dual Stack: inStack for push, outStack for pop/peek. When outStack is empty, pop everything from inStack to outStack to reverse order.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Push to inStack",
        "description": "inStack.push(x).",
        "stateSnapshot": "inStack.push(x)",
        "highlight": "Push"
      },
      {
        "step": 2,
        "title": "Lazy Transfer",
        "description": "If outStack empty, transfer inStack to outStack.",
        "stateSnapshot": "outStack.push(inStack.pop())",
        "highlight": "Transfer"
      }
    ],
    "timeComplexity": "O(1) Amortized",
    "timeComplexityExplanation": "Each element moved at most twice across stacks.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Total capacity holds n items.",
    "visualizerUrl": "/visualizers/queue_using_two_stacks_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Reversing order twice produces original FIFO ordering."
    ],
    "importantPattern": "Lazy Amortized Reversal",
    "commonMistakes": [
      "Transferring elements back and forth on every operation."
    ],
    "optimalApproach": "Dual Stack Amortized O(1)",
    "relatedProblems": [
      {
        "number": 155,
        "title": "Min Stack (Dual Stack O(1) Minimum)",
        "difficulty": "Medium"
      },
      {
        "number": 20,
        "title": "Valid Parentheses (Balanced Stack)",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/implement-queue-using-stacks/"
  },
  {
    "id": "next-greater-element",
    "number": 496,
    "title": "Next Greater Element I",
    "slug": "next-greater-element-i",
    "difficulty": "Easy",
    "categories": [
      "Stacks",
      "Arrays"
    ],
    "description": "The next greater element of some element x in an array is the first greater element that is to the right of x in the same array.",
    "inputFormat": "nums1 = [int], nums2 = [int]",
    "outputFormat": "[int]",
    "constraints": [
      "1 <= nums1.length <= nums2.length <= 1000"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums1 = [4,1,2], nums2 = [1,3,4,2]",
        "output": "[-1,3,-1]",
        "explanation": "Next greater for 4 is none (-1), 1 is 3, 2 is none (-1).",
        "type": "official"
      }
    ],
    "approach": "Monotonic Decreasing Stack: Iterate nums2. While stack has smaller element than current, map[stack.pop()] = current. Then answer nums1 queries in O(1).",
    "flowSteps": [
      {
        "step": 1,
        "title": "Monotonic Stack",
        "description": "While stack.top() < x, map[stack.pop()] = x.",
        "stateSnapshot": "resolves next greater for smaller elements",
        "highlight": "Resolve"
      },
      {
        "step": 2,
        "title": "Query Map",
        "description": "For each x in nums1, query map[x] ?? -1.",
        "stateSnapshot": "result.push(map[x] ?? -1)",
        "highlight": "Query"
      }
    ],
    "timeComplexity": "O(n + m)",
    "timeComplexityExplanation": "Each element pushed and popped once.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Stack and map store up to n elements.",
    "visualizerUrl": "/visualizers/next_greater_element_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "A monotonic decreasing stack naturally pairs elements with their first larger rightward neighbor."
    ],
    "importantPattern": "Monotonic Stack Resolution",
    "commonMistakes": [
      "Nested loops leading to O(n * m) runtime."
    ],
    "optimalApproach": "Monotonic Stack + Hash Map Lookup",
    "relatedProblems": [
      {
        "number": 739,
        "title": "Daily Temperatures",
        "difficulty": "Medium"
      },
      {
        "number": 155,
        "title": "Min Stack (Dual Stack O(1) Minimum)",
        "difficulty": "Medium"
      },
      {
        "number": 20,
        "title": "Valid Parentheses (Balanced Stack)",
        "difficulty": "Easy"
      },
      {
        "number": 239,
        "title": "Sliding Window Maximum",
        "difficulty": "Hard"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/next-greater-element-i/"
  },
  {
    "id": "second-largest-element",
    "number": 1796,
    "title": "Second Largest Element in Array",
    "slug": "second-largest-element",
    "difficulty": "Easy",
    "categories": [
      "Arrays"
    ],
    "description": "Given an array of integers, find the second largest distinct element without sorting the array.",
    "inputFormat": "nums = [int]",
    "outputFormat": "int",
    "constraints": [
      "2 <= nums.length <= 10^5"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [12, 35, 1, 10, 34, 1]",
        "output": "34",
        "explanation": "35 is largest, 34 is second largest.",
        "type": "official"
      }
    ],
    "approach": "Single pass: Track largest and secondLargest. If x > largest: secondLargest = largest, largest = x. Else if x > secondLargest and x !== largest: secondLargest = x.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Candidate Update",
        "description": "If x > largest: shift largest down to secondLargest.",
        "stateSnapshot": "secondLargest = largest; largest = x",
        "highlight": "Shift"
      },
      {
        "step": 2,
        "title": "Runner Up Update",
        "description": "Else if x > secondLargest && x !== largest: secondLargest = x.",
        "stateSnapshot": "secondLargest = x",
        "highlight": "Runner Up"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single linear pass.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Two scalar variables.",
    "visualizerUrl": "/visualizers/second_largest_playing_card_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Sorting costs O(n log n); two variables achieve optimal O(n) and O(1) space."
    ],
    "importantPattern": "Top-Two Variable Cascading",
    "commonMistakes": [
      "Not handling duplicate instances of the largest element."
    ],
    "optimalApproach": "One-Pass Two-Variable Cascade",
    "solutions": [
      {
        "id": "one-pass-cascade",
        "label": "One-Pass Cascade (Classic)",
        "badge": "Optimal · O(n)",
        "approach": "Track largest and secondLargest in a single scan, demoting largest to secondLargest whenever a new maximum arrives.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/second_largest_playing_card_visualizer.html"
      },
      {
        "id": "one-pass-podium",
        "label": "One-Pass Top-2 Podium (Java)",
        "badge": "Java · O(n) / O(1)",
        "approach": "Initialize largest and secondLargest to Integer.MIN_VALUE so negative arrays work cleanly, handling duplicates via value < largest && value > secondLargest.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/second_largest_one_pass_visualizer.html"
      }
    ],
    "relatedProblems": [
      {
        "number": 169,
        "title": "Majority Element",
        "difficulty": "Easy"
      },
      {
        "number": 217,
        "title": "Contains Duplicate",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/second-largest-digit-in-a-string/"
  },
  {
    "id": "prefix-sum-array",
    "number": 1480,
    "title": "Running Sum of 1d Array (Prefix Sum)",
    "slug": "running-sum-of-1d-array",
    "difficulty": "Easy",
    "categories": [
      "Arrays",
      "Prefix Sum"
    ],
    "description": "Given an array nums. We define a running sum of an array as runningSum[i] = sum(nums[0]…nums[i]). Return the running sum of nums.",
    "inputFormat": "nums = [int]",
    "outputFormat": "[int]",
    "constraints": [
      "1 <= nums.length <= 1000"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [1,2,3,4]",
        "output": "[1,3,6,10]",
        "explanation": "Running sum is 1, 1+2, 1+2+3, 1+2+3+4.",
        "type": "official"
      }
    ],
    "approach": "In-place accumulation: for i = 1 to n - 1: nums[i] += nums[i - 1].",
    "flowSteps": [
      {
        "step": 1,
        "title": "In-Place Accumulation",
        "description": "Add previous running sum to current value.",
        "stateSnapshot": "nums[i] += nums[i-1]",
        "highlight": "Accumulate"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single pass of length n.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "In-place modification.",
    "visualizerUrl": "/visualizers/prefix_sum_array_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Prefix sums enable O(1) range sum queries range(i, j) = prefix[j] - prefix[i-1]."
    ],
    "importantPattern": "Prefix Sum Array",
    "commonMistakes": [
      "Recomputing sums repeatedly in O(n^2)."
    ],
    "optimalApproach": "In-Place Running Sum Accumulation",
    "relatedProblems": [
      {
        "number": 724,
        "title": "Find Pivot Index (Balanced Split Array)",
        "difficulty": "Easy"
      },
      {
        "number": 238,
        "title": "Product of Array Except Self",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/running-sum-of-1d-array/"
  },
  {
    "id": "first-repeated-element",
    "number": 2351,
    "title": "First Letter to Appear Twice (First Repeated Element)",
    "slug": "first-letter-to-appear-twice",
    "difficulty": "Easy",
    "categories": [
      "Arrays",
      "Hashing"
    ],
    "description": "Given a string or array, return the first element to appear twice in left-to-right order.",
    "inputFormat": "s = string or nums = [int]",
    "outputFormat": "character or int",
    "constraints": [
      "1 <= length <= 10^5"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "s = \"abccbaacz\"",
        "output": "'c'",
        "explanation": "'c' is the first character to appear twice.",
        "type": "official"
      }
    ],
    "approach": "Maintain a visited HashSet. The very first item x encountered where seen.has(x) is true is the answer.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Inspect & Check",
        "description": "seen.has(x) ? return x : seen.add(x).",
        "stateSnapshot": "first duplicate hit",
        "highlight": "Check"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Terminates on first repeat.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Set stores visited unique items.",
    "visualizerUrl": "/visualizers/first_repeated_element_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Checking set containment sequentially guarantees the first repeat encountered is earliest in time."
    ],
    "importantPattern": "Early-Exit HashSet Containment",
    "commonMistakes": [
      "Returning the element with highest frequency instead of earliest second occurrence."
    ],
    "optimalApproach": "Set with Early Return",
    "relatedProblems": [
      {
        "number": 217,
        "title": "Contains Duplicate",
        "difficulty": "Easy"
      },
      {
        "number": 1,
        "title": "Two Sum",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/first-letter-to-appear-twice/"
  },
  {
    "id": "valid-parentheses",
    "number": 20,
    "title": "Valid Parentheses (Balanced Stack)",
    "slug": "valid-parentheses",
    "difficulty": "Easy",
    "categories": [
      "Stacks",
      "Strings"
    ],
    "description": "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.",
    "inputFormat": "s = string",
    "outputFormat": "boolean (true | false)",
    "constraints": [
      "1 <= s.length <= 10^4"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "s = \"()[]{}\"",
        "output": "true",
        "explanation": "All matching.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "s = \"(]\"",
        "output": "false",
        "explanation": "Mismatched types.",
        "type": "official"
      }
    ],
    "approach": "LIFO Stack: Push each opening bracket ('(', '{', '[') onto the stack. When a closing bracket is encountered, check that the stack is not empty, pop the top opening bracket, and verify that the types match.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Push Opening Bracket",
        "description": "If ch is '(', '{', or '[', push ch onto the LIFO stack.",
        "stateSnapshot": "stack.push(ch)",
        "highlight": "Push"
      },
      {
        "step": 2,
        "title": "Guard & Pop Top",
        "description": "If ch is a closing bracket and stack.isEmpty(), return false; otherwise pop char top = stack.pop().",
        "stateSnapshot": "char top = stack.pop()",
        "highlight": "Pop"
      },
      {
        "step": 3,
        "title": "Verify Pair & Empty End",
        "description": "Check that top matches ch's opening type; at the end of the string, return stack.isEmpty().",
        "stateSnapshot": "return stack.isEmpty()",
        "highlight": "Validate"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single pass of length n.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Stack holds up to n characters.",
    "visualizerUrl": "/visualizers/balanced_parentheses_stack_visualizer.html",
    "addedDate": "2026-11-25",
    "solutions": [
      {
        "id": "balanced-stack",
        "label": "Valid Parentheses (Balanced Stack)",
        "badge": "Optimal",
        "approach": "Use a LIFO stack to match every closing bracket with the most recent opening bracket",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/balanced_parentheses_stack_visualizer.html"
      },
      {
        "id": "valid-parenthesis-string-greedy",
        "label": "Variation: Valid Parenthesis String — LC 678 (Optimal Greedy)",
        "badge": "Variation (Optimal)",
        "approach": "Track feasible open-parenthesis balance interval [low, high] in one O(n) time, O(1) space pass",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/valid_parenthesis_string_greedy_visualizer.html"
      },
      {
        "id": "valid-parenthesis-string-dp",
        "label": "Variation: Valid Parenthesis String — LC 678 (DP)",
        "badge": "Variation (DP)",
        "approach": "2D reachability DP dp[i][balance] propagating valid balances row by row",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(n²)",
        "visualizerUrl": "/visualizers/valid_parenthesis_string_dp_visualizer.html"
      },
      {
        "id": "valid-parenthesis-string-variation",
        "label": "Variation: Valid Parenthesis String — LC 678 (Brute Force)",
        "badge": "Variation",
        "approach": "3-way backtracking on '*' wildcards ('(', ')', or \"\") while pruning balance < 0",
        "timeComplexity": "O(3^k * n)",
        "spaceComplexity": "O(n) Stack",
        "visualizerUrl": "/visualizers/valid_parenthesis_string_bruteforce_visualizer.html"
      }
    ],
    "keyObservations": [
      "Last opened bracket must be the first closed bracket (LIFO)."
    ],
    "importantPattern": "LIFO Matching Stack",
    "commonMistakes": [
      "Forgetting to check if stack is empty at the end."
    ],
    "optimalApproach": "Stack Matching",
    "relatedProblems": [
      {
        "number": 155,
        "title": "Min Stack (Dual Stack O(1) Minimum)",
        "difficulty": "Medium"
      },
      {
        "number": 150,
        "title": "Evaluate Reverse Polish Notation",
        "difficulty": "Medium"
      },
      {
        "number": 232,
        "title": "Implement Queue using Stacks",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/valid-parentheses/"
  },
  {
    "id": "longest-equal-run",
    "number": 1446,
    "title": "Consecutive Characters (Longest Equal Run)",
    "slug": "consecutive-characters",
    "difficulty": "Easy",
    "categories": [
      "Arrays",
      "Strings"
    ],
    "description": "The power of the string is the maximum length of a non-empty substring that contains only one unique character. Given string s, return its power.",
    "inputFormat": "s = string",
    "outputFormat": "int",
    "constraints": [
      "1 <= s.length <= 500"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "s = \"leetcode\"",
        "output": "2",
        "explanation": "\"ee\" has length 2.",
        "type": "official"
      }
    ],
    "approach": "Single pass tracking currentRun and maxRun. If s[i] === s[i-1], currentRun++; else currentRun = 1.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Adjacent Match",
        "description": "Compare s[i] with s[i-1].",
        "stateSnapshot": "s[i] === s[i-1] ? currentRun++ : currentRun = 1",
        "highlight": "Run"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single pass.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Two scalar counters.",
    "visualizerUrl": "/visualizers/longest_equal_run_playing_card_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Resetting the running counter on character change preserves contiguous runs."
    ],
    "importantPattern": "Consecutive Adjacent Streak",
    "commonMistakes": [
      "Not updating maxRun on string boundary."
    ],
    "optimalApproach": "Running Streak Counter",
    "relatedProblems": [
      {
        "number": 3,
        "title": "Longest Substring Without Repeating Characters",
        "difficulty": "Medium"
      },
      {
        "number": 424,
        "title": "Longest Repeating Character Replacement",
        "difficulty": "Medium"
      },
      {
        "number": 1004,
        "title": "Max Consecutive Ones III",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/consecutive-characters/"
  },
  {
    "id": "rotate-array",
    "number": 189,
    "title": "Rotate Array",
    "slug": "rotate-array",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Two Pointers"
    ],
    "description": "Given an integer array nums, rotate the array to the right by k steps, where k is non-negative.",
    "inputFormat": "nums = [int], k = int",
    "outputFormat": "void (in-place)",
    "constraints": [
      "1 <= nums.length <= 10^5"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [1,2,3,4,5,6,7], k = 3",
        "output": "[5,6,7,1,2,3,4]",
        "explanation": "Rotated by 3 steps.",
        "type": "official"
      }
    ],
    "approach": "Triple Reverse: k = k % n. Reverse entire array. Reverse first k elements. Reverse remaining n - k elements.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Reverse All",
        "description": "reverse(0, n - 1).",
        "stateSnapshot": "[7,6,5,4,3,2,1]",
        "highlight": "Full Reverse"
      },
      {
        "step": 2,
        "title": "Reverse Prefix",
        "description": "reverse(0, k - 1).",
        "stateSnapshot": "[5,6,7,4,3,2,1]",
        "highlight": "Prefix"
      },
      {
        "step": 3,
        "title": "Reverse Suffix",
        "description": "reverse(k, n - 1).",
        "stateSnapshot": "[5,6,7,1,2,3,4]",
        "highlight": "Suffix"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Each element reversed twice in linear time.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "In-place two-pointer swap.",
    "visualizerUrl": "/visualizers/array_rotation_playing_card_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Three simple reversals achieve cyclic rotation without allocating any extra buffer."
    ],
    "importantPattern": "Triple Reversal Cyclic Shift",
    "commonMistakes": [
      "Forgetting k = k % n when k >= nums.length."
    ],
    "optimalApproach": "In-Place Triple Reversal",
    "solutions": [
      {
        "id": "triple-reversal",
        "label": "In-Place Triple Reversal",
        "badge": "Optimal · O(1) Space",
        "approach": "Normalize k = k % n, reverse the entire array, reverse the first k elements, and reverse the remaining n - k elements in-place.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/array_rotation_playing_card_visualizer.html"
      },
      {
        "id": "rotate-right-reversal",
        "label": "Rotate Right (Reversal Algorithm)",
        "badge": "LC 189 · O(1) Space",
        "approach": "Normalize k = k % n, reverse [0..n-1], reverse [0..k-1], and reverse [k..n-1] to shift elements right by k.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/rotate_array_right_reversal_visualizer.html"
      },
      {
        "id": "rotate-left-reversal",
        "label": "Rotate Left (Reversal Algorithm)",
        "badge": "Left Shift · O(1) Space",
        "approach": "Normalize k = k % n, reverse [0..k-1], reverse [k..n-1], and reverse [0..n-1] to shift elements left by k.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/rotate_array_left_reversal_visualizer.html"
      },
      {
        "id": "rotate-unified",
        "label": "Unified Left / Right Rotation",
        "badge": "Unified · O(1) Space",
        "approach": "Single rotate(arr, k, right) helper that converts right rotation into left rotation via k = n - (k % n) and applies the 3-step reversal.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/rotate_array_unified_visualizer.html"
      },
      {
        "id": "extra-array",
        "label": "Extra Array (Modulo Buffer)",
        "badge": "Approach 1 · O(n) Space",
        "approach": "Allocate temp[n], place each arr[i] at temp[(i + k) % n], then copy temp back into arr.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/rotate_array_extra_array_visualizer.html"
      }
    ],
    "relatedProblems": [
      {
        "number": 238,
        "title": "Product of Array Except Self",
        "difficulty": "Medium"
      },
      {
        "number": 31,
        "title": "Next Permutation",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/rotate-array/"
  },
  {
    "id": "minimum-arrows-to-burst-balloons",
    "number": 452,
    "title": "Minimum Number of Arrows to Burst Balloons",
    "slug": "minimum-number-of-arrows-to-burst-balloons",
    "difficulty": "Medium",
    "categories": [
      "Greedy",
      "Sorting",
      "Arrays"
    ],
    "description": "Find the minimum number of arrows that must be shot to burst all balloons given their horizontal diameter intervals [xstart, xend].",
    "inputFormat": "points = [[int, int]]",
    "outputFormat": "int",
    "constraints": [
      "1 <= points.length <= 10^5"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "points = [[10,16],[2,8],[1,6],[7,12]]",
        "output": "2",
        "explanation": "Arrows at x = 6 and x = 12.",
        "type": "official"
      }
    ],
    "approach": "Greedy Interval End: Sort by xend ascending. If current xstart > lastArrowPos, shoot a new arrow at current xend.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Sort by End Point",
        "description": "Sort balloons by xend ascending.",
        "stateSnapshot": "points.sort((a,b) => a[1] - b[1])",
        "highlight": "Sort"
      },
      {
        "step": 2,
        "title": "Greedy Arrow Placement",
        "description": "Shoot arrow at earliest xend to burst overlapping intervals.",
        "stateSnapshot": "arrows++, lastArrow = balloon.end",
        "highlight": "Arrow"
      }
    ],
    "timeComplexity": "O(n log n)",
    "timeComplexityExplanation": "Sorting intervals dominates.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "In-place sorting.",
    "visualizerUrl": "/visualizers/minimum_arrows_to_burst_balloons_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Placing an arrow at the earliest balloon end maximizes the chance of piercing subsequent overlapping balloons."
    ],
    "importantPattern": "Greedy Interval Piercing",
    "commonMistakes": [
      "Integer overflow when using subtraction a[1] - b[1] instead of comparison."
    ],
    "optimalApproach": "Earliest End Coordinate Greedy Selection",
    "relatedProblems": [
      {
        "number": 252,
        "title": "Max Meetings in One Room",
        "difficulty": "Easy"
      },
      {
        "number": 55,
        "title": "Jump Game",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons/"
  },
  {
    "id": "jump-game",
    "number": 55,
    "title": "Jump Game",
    "slug": "jump-game",
    "difficulty": "Medium",
    "categories": [
      "Greedy",
      "Dynamic Programming",
      "Arrays"
    ],
    "description": "You are given an integer array nums. You are initially positioned at index 0. Return true if you can reach the last index.",
    "inputFormat": "nums = [int]",
    "outputFormat": "boolean (true | false)",
    "constraints": [
      "1 <= nums.length <= 10^4"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [2,3,1,1,4]",
        "output": "true",
        "explanation": "Jump 1 step from 0 to 1, then 3 steps to last index.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [3,2,1,0,4]",
        "output": "false",
        "explanation": "Always get stuck at index 3 with 0 jump.",
        "type": "official"
      }
    ],
    "approach": "Greedy Max Reachable: Maintain maxReach. For each i <= maxReach, update maxReach = max(maxReach, i + nums[i]). If maxReach >= n - 1, return true.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Track Horizon",
        "description": "maxReach = max(maxReach, i + nums[i]).",
        "stateSnapshot": "maxReach updated at each step",
        "highlight": "Horizon"
      },
      {
        "step": 2,
        "title": "Check Stagnation",
        "description": "If i > maxReach, cannot proceed.",
        "stateSnapshot": "return false if stuck",
        "highlight": "Check"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single pass.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Only maxReach variable.",
    "visualizerUrl": "/visualizers/jump_game_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "At every step, extending the furthest reachable index guarantees optimal greedy progression."
    ],
    "importantPattern": "Greedy Reachable Horizon",
    "commonMistakes": [
      "Using exponential recursion without memoization."
    ],
    "optimalApproach": "Greedy Horizon Tracking",
    "relatedProblems": [
      {
        "number": 452,
        "title": "Minimum Number of Arrows to Burst Balloons",
        "difficulty": "Medium"
      },
      {
        "number": 53,
        "title": "Maximum Subarray (Max Inventory Increase)",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/jump-game/"
  },
  {
    "id": "greedy-coin-change",
    "number": 322,
    "title": "Greedy Coin Change (Standard Denominations)",
    "slug": "coin-change",
    "difficulty": "Medium",
    "categories": [
      "Greedy",
      "Dynamic Programming"
    ],
    "description": "Given standard coin denominations and an amount, find the minimum number of coins to make up that amount using greedy denomination selection.",
    "inputFormat": "coins = [int], amount = int",
    "outputFormat": "int",
    "constraints": [
      "1 <= amount <= 10^4"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "coins = [25, 10, 5, 1], amount = 63",
        "output": "6",
        "explanation": "2x25 + 1x10 + 3x1 = 6 coins.",
        "type": "official"
      }
    ],
    "approach": "Sort coins in descending order. Repeatedly take the largest coin less than or equal to remaining amount.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Pick Largest Coin",
        "description": "Take as many of largest coin as fit.",
        "stateSnapshot": "amount -= coin * count",
        "highlight": "Greedy Choice"
      }
    ],
    "timeComplexity": "O(coins.length)",
    "timeComplexityExplanation": "Iterates through coin denominations.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Constant space.",
    "visualizerUrl": "/visualizers/greedy_coin_change_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Greedy works optimally for canonical coin systems (e.g., US currency)."
    ],
    "importantPattern": "Largest-Denomination Greedy Choice",
    "commonMistakes": [
      "Assuming greedy always works for non-canonical arbitrary coin systems (which requires DP)."
    ],
    "optimalApproach": "Descending Greedy Coin Selection",
    "relatedProblems": [
      {
        "number": 1710,
        "title": "Fractional Knapsack (Greedy by Ratio)",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/coin-change/"
  },
  {
    "id": "fractional-knapsack",
    "number": 1710,
    "title": "Fractional Knapsack (Greedy by Ratio)",
    "slug": "fractional-knapsack",
    "difficulty": "Medium",
    "categories": [
      "Greedy",
      "Sorting"
    ],
    "description": "Given weights and values of n items and capacity W, maximize total value in knapsack where items can be broken down into fractions.",
    "inputFormat": "values = [int], weights = [int], W = int",
    "outputFormat": "double",
    "constraints": [
      "1 <= n <= 10^5"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "values = [60, 100, 120], weights = [10, 20, 30], W = 50",
        "output": "240.0",
        "explanation": "Take item 1 (60), item 2 (100), and 2/3 of item 3 (80) = 240.",
        "type": "official"
      }
    ],
    "approach": "Calculate value/weight ratio for each item. Sort items descending by ratio. Greedily take whole items, then take a fraction of the final item.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Value Density Ratio",
        "description": "Sort by value/weight ratio descending.",
        "stateSnapshot": "items.sort((a,b) => (b.val/b.wt) - (a.val/a.wt))",
        "highlight": "Ratio"
      },
      {
        "step": 2,
        "title": "Greedy Pack",
        "description": "Take full items while weight fits, then take fraction.",
        "stateSnapshot": "totalValue += fraction * item.val",
        "highlight": "Pack"
      }
    ],
    "timeComplexity": "O(n log n)",
    "timeComplexityExplanation": "Sorting by value density ratio.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Holds items with density ratios.",
    "visualizerUrl": "/visualizers/fractional_knapsack_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Because items can be divided, taking the highest value density item is provably optimal."
    ],
    "importantPattern": "Value Density Greedy Sort",
    "commonMistakes": [
      "Confusing Fractional Knapsack (Greedy) with 0/1 Knapsack (DP)."
    ],
    "optimalApproach": "Greedy by Value-to-Weight Ratio",
    "relatedProblems": [
      {
        "number": 322,
        "title": "Greedy Coin Change (Standard Denominations)",
        "difficulty": "Medium"
      },
      {
        "number": 252,
        "title": "Max Meetings in One Room",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/maximum-units-on-a-truck/"
  },
  {
    "id": "railway-platforms",
    "number": 253,
    "title": "Minimum Railway Platforms (Interval Scheduling)",
    "slug": "minimum-platforms",
    "difficulty": "Medium",
    "categories": [
      "Greedy",
      "Sorting",
      "Arrays"
    ],
    "description": "Given arrival and departure times of trains, find the minimum number of platforms required at the railway station so that no train has to wait.",
    "inputFormat": "arr = [int], dep = [int]",
    "outputFormat": "int",
    "constraints": [
      "1 <= n <= 50000"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "arr = [900, 940, 950, 1100, 1500, 1800], dep = [910, 1200, 1120, 1130, 1900, 2000]",
        "output": "3",
        "explanation": "At 9:50, 3 trains are simultaneously at the station.",
        "type": "official"
      }
    ],
    "approach": "Sort arrival and departure arrays independently. Use two pointers i (arrivals) and j (departures). If arr[i] <= dep[j], platforms++, i++; else platforms--, j++. Update maxPlatforms.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Dual Array Sort",
        "description": "Sort arrivals and departures separately.",
        "stateSnapshot": "arr.sort(), dep.sort()",
        "highlight": "Sort"
      },
      {
        "step": 2,
        "title": "Two Pointer Timeline",
        "description": "arr[i] <= dep[j] ? needed++ : needed--.",
        "stateSnapshot": "maxPlatforms = max(maxPlatforms, needed)",
        "highlight": "Timeline"
      }
    ],
    "timeComplexity": "O(n log n)",
    "timeComplexityExplanation": "Sorting arrays dominates.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Two pointers only.",
    "visualizerUrl": "/visualizers/minimum_railway_platforms_greedy_visualizer.html",
    "addedDate": "2026-12-02",
    "solutions": [
      {
        "id": "greedy-sweep-line",
        "label": "Optimal (Greedy Sweep Line)",
        "badge": "Optimal",
        "approach": "Sort arrival and departure arrays independently and use a two-pointer chronological sweep to track peak simultaneous trains",
        "timeComplexity": "O(n log n)",
        "spaceComplexity": "O(1) extra",
        "visualizerUrl": "/visualizers/minimum_railway_platforms_greedy_visualizer.html"
      },
      {
        "id": "brute-force-overlap",
        "label": "Brute Force (Overlap Scan)",
        "badge": "Brute Force",
        "approach": "For each train i, scan all trains j to count how many intervals overlap with train i's arrival time",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/minimum_railway_platforms_bruteforce_visualizer.html"
      }
    ],
    "keyObservations": [
      "Sorting arrivals and departures separately converts the problem into chronological events."
    ],
    "importantPattern": "Two-Pointer Timeline Sweep",
    "commonMistakes": [
      "Keeping arrival and departure paired together instead of chronological independent sweep."
    ],
    "optimalApproach": "Chronological Event Sweep with Two Pointers",
    "relatedProblems": [
      {
        "number": 252,
        "title": "Max Meetings in One Room",
        "difficulty": "Easy"
      },
      {
        "number": 56,
        "title": "Meeting Rooms (Interval Overlap)",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/meeting-rooms-ii/"
  },
  {
    "id": "reverse-pairs",
    "number": 493,
    "title": "Reverse Pairs",
    "slug": "reverse-pairs",
    "difficulty": "Hard",
    "categories": [
      "Arrays",
      "Sorting",
      "Two Pointers"
    ],
    "description": "Given an integer array nums, return the number of reverse pairs in the array.\n\nA reverse pair is defined as a pair (i, j) such that:\n• 0 <= i < j < nums.length and\n• nums[i] > 2 * nums[j]",
    "inputFormat": "nums = [int]",
    "outputFormat": "int (count of reverse pairs)",
    "constraints": [
      "1 <= nums.length <= 5 * 10^4",
      "-2^31 <= nums[i] <= 2^31 - 1"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [1, 3, 2, 3, 1]",
        "output": "2",
        "explanation": "The reverse pairs are: (1, 4) since nums[1] = 3 > 2 * nums[4] = 2; and (3, 4) since nums[3] = 3 > 2 * nums[4] = 2.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [2, 4, 3, 5, 1]",
        "output": "3",
        "explanation": "The reverse pairs are: (1, 4) where 4 > 2*1; (2, 4) where 3 > 2*1; and (3, 4) where 5 > 2*1.",
        "type": "official"
      }
    ],
    "approach": "Divide and conquer using modified Merge Sort. Before merging two sorted halves [low..mid] and [mid+1..high], count qualifying pairs using a two-pointer scan in O(high - low) linear time, then merge the two sorted halves into a temporary buffer.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Divide Subarrays",
        "description": "Recursively split nums into left [low..mid] and right [mid+1..high] until base case (low >= high).",
        "stateSnapshot": "mid = low + (high - low) / 2",
        "highlight": "Divide"
      },
      {
        "step": 2,
        "title": "Monotonic Two-Pointer Scan",
        "description": "For each left element, advance right pointer while nums[left] > 2L * nums[right]. Accumulate (right - (mid + 1)).",
        "stateSnapshot": "count += right - (mid + 1)",
        "highlight": "Count"
      },
      {
        "step": 3,
        "title": "Merge Sorted Halves",
        "description": "Standard two-pointer merge into temp[] buffer and copy back to maintain sorted order for higher levels.",
        "stateSnapshot": "merge(nums, temp, low, mid, high)",
        "highlight": "Merge"
      }
    ],
    "timeComplexity": "O(n log n)",
    "timeComplexityExplanation": "O(log n) recursion tree depth with O(n) two-pointer pair counting and merging at each level.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "One auxiliary array temp[] of size n for merging, plus O(log n) call stack.",
    "visualizerUrl": "/visualizers/reverse_pairs_visualizer.html",
    "addedDate": "2026-11-09",
    "keyObservations": [
      "Sorting the halves allows the right pointer to advance monotonically without resetting, keeping countPairs strictly linear O(n).",
      "Always cast nums[left] and nums[right] to 64-bit long (2L * nums[right]) to prevent integer overflow."
    ],
    "importantPattern": "Modified Merge Sort (Divide & Conquer with Monotonic Two-Pointer Counting)",
    "commonMistakes": [
      "32-bit signed integer overflow when multiplying nums[j] by 2.",
      "Resetting the right pointer to mid + 1 for each left element instead of exploiting sorted monotonicity."
    ],
    "optimalApproach": "Modified Merge Sort with Two Pointers",
    "relatedProblems": [
      {
        "number": 189,
        "title": "Rotate Array",
        "difficulty": "Medium"
      },
      {
        "number": 1796,
        "title": "Second Largest Element in Array",
        "difficulty": "Easy"
      },
      {
        "number": 453,
        "title": "Minimum Moves to Equal Array Elements",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/reverse-pairs/"
  },
  {
    "id": "maximum-size-subarray-sum-equals-k",
    "number": 325,
    "title": "Maximum Size Subarray Sum Equals K",
    "slug": "maximum-size-subarray-sum-equals-k",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Hashing",
      "Prefix Sum"
    ],
    "description": "Given an integer array nums and an integer k, return the maximum length of a subarray that sums to k. If there is not one, return 0 instead.",
    "inputFormat": "nums = [int], k = int",
    "outputFormat": "int (maximum subarray length)",
    "constraints": [
      "1 <= nums.length <= 2 * 10^5",
      "-10^4 <= nums[i] <= 10^4",
      "-10^9 <= k <= 10^9"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [1, -1, 5, -2, 3], k = 3",
        "output": "4",
        "explanation": "The subarray [1, -1, 5, -2] sums to 3 and has the maximum length 4.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [-2, -1, 2, 1], k = 1",
        "output": "2",
        "explanation": "The subarray [-1, 2] sums to 1 and has the maximum length 2.",
        "type": "official"
      }
    ],
    "approach": "Prefix Sum + Hash Table: Keep running sum and store the earliest index of each prefix sum. If running sum equals k, length is i + 1. If (running sum - k) exists in the map at index j, the subarray from j + 1 to i sums to k with length i - j. Never overwrite existing map entries to preserve the earliest index and maximize length.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Prefix Map",
        "description": "Create an empty map to record prefixSum -> earliestIndex, and set maxLength = 0.",
        "stateSnapshot": "seen = {}, prefixSum = 0, maxLen = 0",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Accumulate & Check Complement",
        "description": "At each element nums[i], prefixSum += nums[i]. Check if prefixSum == k (len = i + 1) or if (prefixSum - k) exists in seen.",
        "stateSnapshot": "complement = prefixSum - k",
        "highlight": "Check"
      },
      {
        "step": 3,
        "title": "Store Earliest Occurrence",
        "description": "If prefixSum is not yet in seen, insert seen[prefixSum] = i. If already present, do not overwrite to keep maximum subarray span.",
        "stateSnapshot": "seen.has(prefixSum) ? keep : set(i)",
        "highlight": "Update"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single linear scan through the array with O(1) hash map operations.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Stores at most n distinct prefix sums in the hash table.",
    "visualizerUrl": "/visualizers/maximum_size_subarray_sum_equals_k.html",
    "addedDate": "2026-11-10",
    "keyObservations": [
      "Subarray sum nums[j+1..i] = prefix[i] - prefix[j]. Thus prefix[j] = prefix[i] - k.",
      "Only save the earliest index where each prefix sum appears to maximize the span (i - j).",
      "Handling negative numbers prevents standard two-pointer sliding window, making prefix sum + hash map the optimal approach."
    ],
    "importantPattern": "Prefix Sum with Earliest Index Hash Map",
    "commonMistakes": [
      "Overwriting the index of an already recorded prefix sum, which shrinks subarray length.",
      "Trying to use a two-pointer sliding window when negative numbers are present."
    ],
    "optimalApproach": "Prefix Sum + Earliest-Index Hash Map",
    "relatedProblems": [
      {
        "number": 1480,
        "title": "Running Sum of 1d Array (Prefix Sum)",
        "difficulty": "Easy"
      },
      {
        "number": 724,
        "title": "Find Pivot Index (Balanced Split Array)",
        "difficulty": "Easy"
      },
      {
        "number": 53,
        "title": "Maximum Subarray (Max Inventory Increase)",
        "difficulty": "Medium"
      },
      {
        "number": 1,
        "title": "Two Sum",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/maximum-size-subarray-sum-equals-k/"
  },
  {
    "id": "subarray-sum-equals-k",
    "number": 560,
    "title": "Subarray Sum Equals K",
    "slug": "subarray-sum-equals-k",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Hashing",
      "Prefix Sum"
    ],
    "description": "Given an array of integers nums and an integer k, return the total number of subarrays whose sum equals to k.\n\nA subarray is a contiguous non-empty sequence of elements within an array.",
    "inputFormat": "nums = [int], k = int",
    "outputFormat": "int (total count of subarrays)",
    "constraints": [
      "1 <= nums.length <= 2 * 10^4",
      "-1000 <= nums[i] <= 1000",
      "-10^7 <= k <= 10^7"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [1, 1, 1], k = 2",
        "output": "2",
        "explanation": "Two subarrays sum to 2: [nums[0], nums[1]] and [nums[1], nums[2]].",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [1, 2, 3], k = 3",
        "output": "2",
        "explanation": "Two subarrays sum to 3: [nums[0], nums[1]] = 1+2=3, and [nums[2]] = 3.",
        "type": "official"
      }
    ],
    "approach": "Prefix Sum + Frequency Hash Map: Maintain a running sum prefixSum and a map recording frequencies of previously seen prefix sums (initialized with { 0: 1 }). For each number, prefixSum += num. If (prefixSum - k) exists in the map, add its frequency count to the result. Then increment the frequency of prefixSum in the map.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Map with Base Offset",
        "description": "Initialize prefixCount = { 0: 1 } to account for subarrays starting at index 0 whose sum directly equals k. Set prefixSum = 0 and totalCount = 0.",
        "stateSnapshot": "prefixCount = { 0: 1 }, prefixSum = 0, count = 0",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Add & Query Target Complement",
        "description": "At each element nums[i], prefixSum += nums[i]. Check if complement = (prefixSum - k) exists in prefixCount.",
        "stateSnapshot": "complement = prefixSum - k",
        "highlight": "Query"
      },
      {
        "step": 3,
        "title": "Accumulate & Record Frequency",
        "description": "If complement is found, add prefixCount[complement] to totalCount. Then increment prefixCount[prefixSum] by 1.",
        "stateSnapshot": "totalCount += count[comp], count[prefixSum]++",
        "highlight": "Update"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single linear traversal through the array with O(1) average-time hash map lookups and updates.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "The hash map stores at most n + 1 distinct prefix sum values.",
    "visualizerUrl": "/visualizers/subarray_sum_equals_k.html",
    "addedDate": "2026-11-10",
    "solutions": [
      {
        "id": "prefix-sum-hashmap",
        "label": "Prefix Sum + Frequency Hash Map",
        "badge": "Optimal · O(n)",
        "approach": "Maintain running prefixSum and a frequency map initialized with {0: 1}. At each element, add prefixCount[prefixSum - k] to count and increment prefixCount[prefixSum].",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/subarray_sum_equals_k.html"
      },
      {
        "id": "brute-force-scan",
        "label": "Brute Force Subarray Scan",
        "badge": "Brute Force · O(n²)",
        "approach": "For each start index, extend end from start to n - 1 while accumulating sum += arr[end]; whenever sum == k, increment count.",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/subarray_sum_equals_k_bruteforce_visualizer.html"
      }
    ],
    "keyObservations": [
      "Subarray sum between indices (j, i] equals prefixSum[i] - prefixSum[j]. Setting this to k yields prefixSum[j] = prefixSum[i] - k.",
      "Always initialize the map with { 0: 1 } to capture subarrays whose sum equals k starting from index 0.",
      "Because negative numbers can occur, prefix sums are not monotonically increasing, so a sliding window cannot be used; a hash map is required."
    ],
    "importantPattern": "Prefix Sum with Frequency Hash Map",
    "commonMistakes": [
      "Forgetting the initial base case prefixCount[0] = 1, missing subarrays that sum to k starting at index 0.",
      "Attempting two-pointer sliding window on arrays with negative numbers."
    ],
    "optimalApproach": "Single-Pass Prefix Sum with Frequency Hash Map",
    "relatedProblems": [
      {
        "number": 325,
        "title": "Maximum Size Subarray Sum Equals K",
        "difficulty": "Medium"
      },
      {
        "number": 1480,
        "title": "Running Sum of 1d Array (Prefix Sum)",
        "difficulty": "Easy"
      },
      {
        "number": 724,
        "title": "Find Pivot Index (Balanced Split Array)",
        "difficulty": "Easy"
      },
      {
        "number": 1,
        "title": "Two Sum",
        "difficulty": "Easy"
      },
      {
        "number": 930,
        "title": "Binary Subarrays With Sum",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/subarray-sum-equals-k/"
  },
  {
    "id": "3sum",
    "number": 15,
    "title": "3Sum",
    "slug": "3sum",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Two Pointers",
      "Sorting",
      "Hashing"
    ],
    "addedDate": "2027-01-02",
    "visualizerUrl": "/visualizers/3sum_two_pointers_visualizer.html",
    "solutions": [
      {
        "id": "sorting-two-pointers",
        "label": "Approach 2: Sorting + Two Pointers (Optimal)",
        "badge": "Optimal · O(n²)",
        "approach": "Sort nums[] in-place with Arrays.sort(nums). Fix anchor i from 0 to n - 3 (skipping duplicate anchors where nums[i] == nums[i - 1]). Run converging pointers left = i + 1 and right = n - 1: if sum == 0 record the triplet, move both inward, and skip duplicate left/right values inline (zero HashSet!); if sum < 0 move left++; else move right--.",
        "timeComplexity": "O(n^2)",
        "spaceComplexity": "O(log n)",
        "visualizerUrl": "/visualizers/3sum_two_pointers_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Sort Array In-Place",
            "description": "Call Arrays.sort(nums) so values increase left to right and duplicates sit adjacent.",
            "stateSnapshot": "Arrays.sort(nums);",
            "highlight": "Sort"
          },
          {
            "step": 2,
            "title": "Fix Anchor & Skip Duplicate i",
            "description": "Loop i = 0..n-3; if i > 0 && nums[i] == nums[i - 1], continue to prevent duplicate triplets.",
            "stateSnapshot": "if (i > 0 && nums[i] == nums[i - 1]) continue;",
            "highlight": "Anchor"
          },
          {
            "step": 3,
            "title": "Converge Two Pointers (left → ← right)",
            "description": "Compute sum = nums[i] + nums[left] + nums[right]; if sum < 0 move left++, if sum > 0 move right--.",
            "stateSnapshot": "while (left < right) { sum = nums[i] + nums[left] + nums[right]; }",
            "highlight": "Two Pointers"
          },
          {
            "step": 4,
            "title": "Record Match & Skip Inner Duplicates",
            "description": "When sum == 0, add triplet directly to result, move left++ and right--, and skip adjacent repeats on both sides.",
            "stateSnapshot": "result.add(...); left++; right--; // skip left & right dups",
            "highlight": "Dedup"
          }
        ]
      },
      {
        "id": "brute-force-hashset",
        "label": "Approach 1: Brute Force (Sort + 3 Loops + HashSet)",
        "badge": "Brute Force · O(n³)",
        "approach": "Sort nums[] in-place with Arrays.sort(nums) so every triplet generated with i < j < k appears in non-decreasing canonical order. Use three nested loops to test all C(n, 3) triplets for nums[i] + nums[j] + nums[k] == 0, adding matches into a HashSet<List<Integer>> to automatically deduplicate, then return new ArrayList<>(set).",
        "timeComplexity": "O(n^3)",
        "spaceComplexity": "O(k + log n)",
        "visualizerUrl": "/visualizers/3sum_bruteforce_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Sort Array In-Place",
            "description": "Call Arrays.sort(nums) so duplicate triplets always share the exact same sorted order.",
            "stateSnapshot": "Arrays.sort(nums);",
            "highlight": "Sort"
          },
          {
            "step": 2,
            "title": "Enumerate All Triplets (i < j < k)",
            "description": "Loop i = 0..n-3, j = i+1..n-2, k = j+1..n-1 to inspect all C(n, 3) distinct index triples.",
            "stateSnapshot": "for (i < n - 2) for (j < n - 1) for (k < n)",
            "highlight": "Triple Loop"
          },
          {
            "step": 3,
            "title": "Check Zero Sum & Deduplicate",
            "description": "If nums[i] + nums[j] + nums[k] == 0, call set.add(Arrays.asList(...)) to reject duplicates in O(1) expected time.",
            "stateSnapshot": "if (nums[i] + nums[j] + nums[k] == 0) set.add(...);",
            "highlight": "HashSet"
          },
          {
            "step": 4,
            "title": "Return Unique Triplets",
            "description": "Convert the HashSet to a new ArrayList<>(set) and return it.",
            "stateSnapshot": "return new ArrayList<>(set);",
            "highlight": "Result"
          }
        ]
      }
    ],
    "description": "Given an integer array `nums`, return all unique triplets `[nums[i], nums[j], nums[k]]` such that `i != j`, `i != k`, `j != k`, and `nums[i] + nums[j] + nums[k] == 0`. Notice that the solution set must not contain duplicate triplets. One element can be part of multiple triplets, and triplets can be returned in any order.",
    "inputFormat": "An integer array `nums` of length `n` (`1 <= n <= 3000`, `-10^4 <= nums[i] <= 10^4`).",
    "outputFormat": "A list of unique triplets `[[a, b, c], ...]` where `a + b + c == 0`.",
    "constraints": [
      "1 <= nums.length <= 3000",
      "-10^4 <= nums[i] <= 10^4"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [2, -2, 0, 3, -3, 5]",
        "output": "[[-3, -2, 5], [-3, 0, 3], [-2, 0, 2]]",
        "explanation": "(-3)+(-2)+5 = 0, (-3)+0+3 = 0, and (-2)+0+2 = 0.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [2, -1, -1, 3, -1]",
        "output": "[[-1, -1, 2]]",
        "explanation": "Two -1s at different indices form [-1, -1, 2]; reusing the third -1 produces duplicates skipped inline.",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "nums = [8, -6, 5, 4]",
        "output": "[]",
        "explanation": "No three distinct elements sum to 0.",
        "type": "illustrative"
      }
    ],
    "approach": "Sort `nums[]` ascending, then fix each unique anchor `nums[i]` and run converging two pointers `left = i + 1` and `right = n - 1`. Use monotonicity (`sum < 0 → left++`, `sum > 0 → right--`) to find pairs in `O(n)` per anchor, skipping duplicate `i`, `left`, and `right` values inline with **zero `HashSet` allocation**.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Sort Array Ascending",
        "description": "Call Arrays.sort(nums) so duplicates sit adjacent and sums behave monotonically."
      },
      {
        "step": 2,
        "title": "Fix Anchor & Skip Dup i",
        "description": "Iterate i = 0..n-3 and continue when i > 0 && nums[i] == nums[i - 1]."
      },
      {
        "step": 3,
        "title": "Converge left → ← right",
        "description": "Compute sum = nums[i] + nums[left] + nums[right]; move left++ if < 0, right-- if > 0."
      },
      {
        "step": 4,
        "title": "Add & Skip Inner Dups",
        "description": "On sum == 0, append triplet to result, move both pointers inward, and skip duplicate left/right values."
      }
    ],
    "timeComplexity": "O(n^2)",
    "timeComplexityExplanation": "O(n log n) for Arrays.sort(nums) plus n anchors each scanned linearly by converging left/right pointers: O(n log n + n^2) = O(n^2).",
    "spaceComplexity": "O(log n)",
    "spaceComplexityExplanation": "Zero auxiliary HashSet allocated; uses only O(log n) Dual-Pivot Quicksort recursion stack (excluding the O(k) output list).",
    "keyObservations": [
      "Sorting makes the sum monotonic in left and right, eliminating the 3rd nested loop.",
      "Inline duplicate skipping on i (compare with i - 1), left (compare with left - 1), and right (compare with right + 1) eliminates the HashSet.",
      "Comparing i with i - 1 (not i + 1) ensures valid triplets with repeated values like [-1, -1, 2] are still captured."
    ],
    "importantPattern": "Sorting + Converging Two Pointers (3-Way Inline Deduplication)",
    "commonMistakes": [
      "Comparing nums[i] == nums[i + 1] instead of nums[i] == nums[i - 1], which misses triplets like [-1, -1, 2].",
      "Forgetting to skip duplicates on both left and right after recording a sum == 0 match.",
      "Moving only left++ or only right-- instead of both after finding a zero-sum triplet."
    ],
    "optimalApproach": "Sorting + Converging Two Pointers with duplicate skipping reduces time to O(n^2) and auxiliary space to O(log n).",
    "relatedProblems": [
      {
        "number": 1,
        "title": "Two Sum",
        "difficulty": "Easy"
      },
      {
        "number": 16,
        "title": "3Sum Closest",
        "difficulty": "Medium"
      },
      {
        "number": 18,
        "title": "4Sum",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/3sum/"
  },
  {
    "id": "next-permutation",
    "number": 31,
    "title": "Next Permutation",
    "slug": "next-permutation",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Two Pointers"
    ],
    "description": "A permutation of an array of integers is an arrangement of its members into a sequence or linear order.\n\nThe next permutation of an array of integers is the next lexicographically greater permutation of its integer. More formally, if all the permutations of the array are sorted in one container according to their lexicographical order using the default number comparison, then the next permutation of that array is the permutation that follows it in the sorted container. If such arrangement is not possible, the array must be rearranged as the lowest possible order (i.e., sorted in ascending order).\n\nGiven an array of integers nums, find the next permutation of nums. The replacement must be in place and use only constant extra memory.",
    "inputFormat": "nums = [int]",
    "outputFormat": "void (rearrange nums in place)",
    "constraints": [
      "1 <= nums.length <= 100",
      "0 <= nums[i] <= 100"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [1, 2, 3]",
        "output": "[1, 3, 2]",
        "explanation": "The next lexicographical permutation of [1, 2, 3] is [1, 3, 2].",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [3, 2, 1]",
        "output": "[1, 2, 3]",
        "explanation": "[3, 2, 1] is the largest permutation, so wrap around to the smallest [1, 2, 3].",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "nums = [1, 1, 5]",
        "output": "[1, 5, 1]",
        "explanation": "Next lexicographical permutation is [1, 5, 1].",
        "type": "official"
      }
    ],
    "approach": "Three-Step In-Place Pivot Algorithm: 1. Find pivot: scan right-to-left to find first index i where nums[i] < nums[i+1]. 2. Find successor: if pivot exists, scan right-to-left to find smallest nums[j] > nums[i] and swap nums[i] with nums[j]. 3. Reverse suffix: reverse all elements from i + 1 to end to obtain the minimal lexicographical tail.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Find Pivot Breakpoint",
        "description": "Traverse backwards from index n - 2 to find the first index i where nums[i] < nums[i+1]. If none found, the whole array is descending.",
        "stateSnapshot": "while (i >= 0 && nums[i] >= nums[i+1]) i--",
        "highlight": "Pivot"
      },
      {
        "step": 2,
        "title": "Swap with Next Greater Element",
        "description": "If pivot i >= 0, find index j from the right where nums[j] > nums[i], then swap nums[i] and nums[j].",
        "stateSnapshot": "swap(nums, i, j)",
        "highlight": "Swap"
      },
      {
        "step": 3,
        "title": "Reverse Descending Suffix",
        "description": "Reverse elements from index i + 1 through n - 1 using two pointers to convert descending suffix into smallest ascending sequence.",
        "stateSnapshot": "reverse(nums, i + 1, n - 1)",
        "highlight": "Reverse"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "At most two backwards scans of length n and one half-array reversal, strictly linear O(n).",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Mutates the input array completely in place without auxiliary data structures.",
    "visualizerUrl": "/visualizers/next_permutation_visualizer.html",
    "addedDate": "2026-11-19",
    "keyObservations": [
      "Any suffix that is non-increasing is already at its maximum lexicographical configuration and cannot be increased.",
      "The first element from the right that drops (nums[i] < nums[i+1]) is the highest-value position that can be made larger.",
      "Reversing the descending suffix guarantees the minimal lexicographical increment after the swap."
    ],
    "importantPattern": "Lexicographic Pivot Breakpoint + Suffix Reversal",
    "commonMistakes": [
      "Forgetting to handle arrays that are already in strictly descending order (must reverse whole array).",
      "Finding the maximum element in suffix instead of the smallest element strictly greater than nums[i]."
    ],
    "optimalApproach": "Single-Pass Pivot Search with In-Place Suffix Reversal",
    "solutions": [
      {
        "id": "pivot-suffix-reversal",
        "label": "In-Place Pivot & Suffix Reversal",
        "badge": "Optimal · O(n)",
        "approach": "Find rightmost pivot a[i] < a[i+1], swap with rightmost successor a[j] > a[i], and reverse suffix [i+1..n-1].",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/next_permutation_visualizer.html"
      },
      {
        "id": "pivot-suffix-java",
        "label": "In-Place Pivot & Reverse (Java)",
        "badge": "Java · O(n) / O(1)",
        "approach": "Step-by-step Java trace of nextPermutation(int[] a) with helper reverse(a, left, right) and wrap-around handling.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/next_permutation_in_place_visualizer.html"
      }
    ],
    "relatedProblems": [
      {
        "number": 189,
        "title": "Rotate Array",
        "difficulty": "Medium"
      },
      {
        "number": 15,
        "title": "3Sum",
        "difficulty": "Medium"
      },
      {
        "number": 75,
        "title": "Sort Colors",
        "difficulty": "Medium"
      },
      {
        "number": 493,
        "title": "Reverse Pairs",
        "difficulty": "Hard"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/next-permutation/"
  },
  {
    "id": "sort-colors",
    "number": 75,
    "title": "Sort Colors",
    "slug": "sort-colors",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Two Pointers",
      "Sorting"
    ],
    "description": "Given an array nums with n objects colored red, white, or blue, sort them in-place so that objects of the same color are adjacent, with the colors in the order red, white, and blue.\n\nWe will use the integers 0, 1, and 2 to represent the color red, white, and blue, respectively.\n\nYou must solve this problem without using the library's sort function and in one pass with constant extra space.",
    "inputFormat": "nums = [int] containing only 0s, 1s, and 2s",
    "outputFormat": "void (rearrange nums in place)",
    "constraints": [
      "n == nums.length",
      "1 <= n <= 300",
      "nums[i] is either 0, 1, or 2"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [2, 0, 2, 1, 1, 0]",
        "output": "[0, 0, 1, 1, 2, 2]",
        "explanation": "Zeros are partitioned to front, ones in the middle, and twos at the back.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [2, 0, 1]",
        "output": "[0, 1, 2]",
        "explanation": "Values sorted in place to red (0), white (1), and blue (2).",
        "type": "official"
      }
    ],
    "approach": "Dutch National Flag 3-Way Partitioning: Maintain three pointers: low (next slot for 0), mid (current element under inspection), and high (next slot for 2). While mid <= high: if nums[mid] == 0, swap nums[low] and nums[mid], increment low and mid; if nums[mid] == 1, increment mid; if nums[mid] == 2, swap nums[mid] and nums[high], decrement high (do not increment mid since swapped element is uninspected).",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Tri-Pointers",
        "description": "Set low = 0 (boundary of 0s), mid = 0 (current scanner), and high = n - 1 (boundary of 2s).",
        "stateSnapshot": "low = 0, mid = 0, high = n - 1",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Inspect & Route Element",
        "description": "If nums[mid] == 0: swap(low++, mid++). If nums[mid] == 1: mid++. If nums[mid] == 2: swap(mid, high--).",
        "stateSnapshot": "nums[mid] matches 0, 1, or 2",
        "highlight": "Partition"
      },
      {
        "step": 3,
        "title": "Converge & Complete",
        "description": "Continue until mid > high, partitioning array cleanly into [0...low-1] as 0s, [low...high] as 1s, and [high+1...n-1] as 2s.",
        "stateSnapshot": "mid > high -> Sorted",
        "highlight": "Finish"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single-pass algorithm where either mid increments or high decrements on each step, guaranteeing at most n operations.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Operates strictly in place using three integer pointers.",
    "visualizerUrl": "/visualizers/sort_012_dutch_national_flag_visualizer.html",
    "addedDate": "2026-12-15",
    "solutions": [
      {
        "id": "dutch-national-flag-q12",
        "label": "Dutch National Flag (1-Pass Q12)",
        "badge": "Optimal · O(n) 1-Pass",
        "approach": "Partition nums in one linear pass using three pointers (low, mid, high): swap nums[mid] == 0 to low (advance low & mid), advance mid on 1, and swap nums[mid] == 2 to high (decrement high without advancing mid).",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/sort_012_dutch_national_flag_visualizer.html"
      },
      {
        "id": "two-pass-counting-sort-q12",
        "label": "Two-Pass Counting Sort (Q12)",
        "badge": "Normal · O(n) 2-Pass",
        "approach": "Pass 1 tallies c0, c1, c2 frequencies in constant space; Pass 2 overwrites nums[0..c0-1] with 0, the next c1 slots with 1, and the remaining c2 slots with 2.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/sort_012_counting_sort_visualizer.html"
      },
      {
        "id": "classic-sort-colors",
        "label": "Dutch National Flag (Classic)",
        "badge": "Classic Visualizer",
        "approach": "Classic 3-pointer in-place partition visualizer for Sort Colors (0s, 1s, and 2s).",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/sort_colors_visualizer.html"
      }
    ],
    "keyObservations": [
      "When swapping nums[mid] with nums[low], nums[low] is guaranteed to be 1, so mid can safely advance.",
      "When swapping nums[mid] with nums[high], the element arriving at mid from high is unknown, so mid must NOT advance until checked.",
      "Solves the 3-category sorting problem in exactly one linear pass without auxiliary counting arrays."
    ],
    "importantPattern": "Dutch National Flag 3-Way Partitioning",
    "commonMistakes": [
      "Advancing mid after swapping with high, causing uninspected elements from the back to be skipped.",
      "Using two-pass counting sort instead of the required one-pass in-place algorithm."
    ],
    "optimalApproach": "One-Pass Dutch National Flag Algorithm",
    "relatedProblems": [
      {
        "number": 31,
        "title": "Next Permutation",
        "difficulty": "Medium"
      },
      {
        "number": 15,
        "title": "3Sum",
        "difficulty": "Medium"
      },
      {
        "number": 189,
        "title": "Rotate Array",
        "difficulty": "Medium"
      },
      {
        "number": 167,
        "title": "Two Sum II - Input Array Is Sorted",
        "difficulty": "Medium"
      },
      {
        "number": 88,
        "title": "Merge Sorted Array",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/sort-colors/"
  },
  {
    "id": "valid-palindrome",
    "number": 125,
    "title": "Valid Palindrome",
    "slug": "valid-palindrome",
    "difficulty": "Easy",
    "categories": [
      "Two Pointers",
      "Strings"
    ],
    "description": "A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Alphanumeric characters include letters and numbers.\n\nGiven a string s, return true if it is a palindrome, or false otherwise.",
    "inputFormat": "s = string",
    "outputFormat": "boolean (true if palindrome, false otherwise)",
    "constraints": [
      "1 <= s.length <= 2 * 10^5",
      "s consists only of printable ASCII characters"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "s = \"A man, a plan, a canal: Panama\"",
        "output": "true",
        "explanation": "\"amanaplanacanalpanama\" is a palindrome.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "s = \"race a car\"",
        "output": "false",
        "explanation": "\"raceacar\" is not a palindrome.",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "s = \" \"",
        "output": "true",
        "explanation": "s is an empty string \"\" after removing non-alphanumeric characters. An empty string reads the same forward and backward.",
        "type": "official"
      }
    ],
    "approach": "In-Place Converging Two Pointers: Position left = 0 and right = s.length - 1. While left < right, skip non-alphanumeric characters at both ends. Compare Character.toLowerCase(s[left]) with Character.toLowerCase(s[right]). If unequal, return false. Otherwise increment left and decrement right. If pointers meet without mismatch, return true.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Edge Pointers",
        "description": "Initialize left = 0 at start and right = s.length - 1 at end.",
        "stateSnapshot": "left = 0, right = n - 1",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Skip Non-Alphanumeric Chars",
        "description": "Advance left while left < right and !isLetterOrDigit(s[left]). Decrement right while left < right and !isLetterOrDigit(s[right]).",
        "stateSnapshot": "Skip punctuation & spaces",
        "highlight": "Filter"
      },
      {
        "step": 3,
        "title": "Case-Insensitive Match",
        "description": "Compare toLower(s[left]) === toLower(s[right]). If mismatch, return false; otherwise left++, right--.",
        "stateSnapshot": "toLower(s[left]) === toLower(s[right])",
        "highlight": "Compare"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Each character is inspected by either left or right pointer at most once, running in strictly O(n) time.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Requires no string copies, regex filtering buffers, or reversed string allocations.",
    "visualizerUrl": "/visualizers/valid_palindrome_visualizer.html",
    "solutions": [
      {
        "id": "two-pointers-leetcode-125",
        "label": "In-Place Two Pointers (LeetCode 125)",
        "badge": "Optimal · O(n), O(1)",
        "approach": "In-Place Converging Two Pointers: Position left = 0 and right = s.length - 1. While left < right, skip non-alphanumeric characters at both ends, then compare Character.toLowerCase(s[left]) with Character.toLowerCase(s[right]). Return false on mismatch; otherwise move inward and return true if they cross.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/valid_palindrome_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Initialize Edge Pointers",
            "description": "Initialize left = 0 at start and right = s.length - 1 at end.",
            "stateSnapshot": "left = 0, right = n - 1",
            "highlight": "Init"
          },
          {
            "step": 2,
            "title": "Skip Non-Alphanumeric Chars",
            "description": "Advance left while left < right and !isLetterOrDigit(s[left]). Decrement right while left < right and !isLetterOrDigit(s[right]).",
            "stateSnapshot": "Skip punctuation & spaces",
            "highlight": "Filter"
          },
          {
            "step": 3,
            "title": "Case-Insensitive Match",
            "description": "Compare toLower(s[left]) === toLower(s[right]). If mismatch, return false; otherwise left++, right--.",
            "stateSnapshot": "toLower(s[left]) === toLower(s[right])",
            "highlight": "Compare"
          }
        ]
      },
      {
        "id": "sentence-palindrome-two-pointers",
        "label": "Sentence Palindrome — Two Pointers (GFG Expected)",
        "badge": "Expected · GFG O(n), O(1)",
        "approach": "GFG Sentence Palindrome with a 4-branch else-if gate inside while (i < j): skip left if !Character.isLetterOrDigit(s.charAt(i)), else skip right if !Character.isLetterOrDigit(s.charAt(j)), else compare Character.toLowerCase() on both ends and advance inward on match, else return false early.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/sentence_palindrome_two_pointers_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Set Two Pointers i & j",
            "description": "Initialize i = 0 and j = s.length() - 1 with zero auxiliary heap allocations.",
            "stateSnapshot": "i = 0, j = n - 1",
            "highlight": "Init"
          },
          {
            "step": 2,
            "title": "Skip Non-Alphanumeric Ends",
            "description": "If !isLetterOrDigit(s[i]) execute i++; else if !isLetterOrDigit(s[j]) execute j--.",
            "stateSnapshot": "Skip invalid left/right char",
            "highlight": "Filter"
          },
          {
            "step": 3,
            "title": "Compare Lowercase Pair",
            "description": "If toLowerCase(s[i]) == toLowerCase(s[j]), do i++ and j--; else return false immediately.",
            "stateSnapshot": "return false on mismatch",
            "highlight": "Compare"
          },
          {
            "step": 4,
            "title": "Return True on Crossing",
            "description": "Once i >= j with no mismatches, return true.",
            "stateSnapshot": "return true",
            "highlight": "Result"
          }
        ]
      },
      {
        "id": "sentence-palindrome-normalize-reverse",
        "label": "Sentence Palindrome — Normalize & Reverse (GFG Naive)",
        "badge": "Naive · O(n), O(n)",
        "approach": "Filter s.toCharArray() into a StringBuilder s1 containing only lowercased alphanumeric characters, construct a second StringBuilder rev from s1.toString(), call rev.reverse(), and compare s1.toString().equals(rev.toString()).",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/sentence_palindrome_normalize_reverse_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Filter & Lowercase into s1",
            "description": "Walk s.toCharArray(); for each letter or digit, append Character.toLowerCase(ch) to StringBuilder s1.",
            "stateSnapshot": "s1 = normalized alphanumeric string",
            "highlight": "Filter"
          },
          {
            "step": 2,
            "title": "Copy & Reverse rev",
            "description": "Create StringBuilder rev = new StringBuilder(s1.toString()) and call rev.reverse().",
            "stateSnapshot": "rev = reverse(s1)",
            "highlight": "Reverse"
          },
          {
            "step": 3,
            "title": "Compare Content Equality",
            "description": "Return s1.toString().equals(rev.toString()) (using .toString() because StringBuilder does not override .equals()).",
            "stateSnapshot": "return s1.toString().equals(rev.toString())",
            "highlight": "Result"
          }
        ]
      }
    ],
    "addedDate": "2026-11-19",
    "keyObservations": [
      "Pre-filtering the string with regex or building a new string requires O(n) extra heap memory; two pointers do it in O(1) space.",
      "Numbers ('0'-'9') are alphanumeric and must match identically without case conversion.",
      "An empty string or string with only non-alphanumeric characters is trivially a valid palindrome."
    ],
    "importantPattern": "Two Pointers Converging with Predicate Skip",
    "commonMistakes": [
      "Filtering out digits or treating them as invalid characters.",
      "Creating new filtered strings or using regex replacements that consume O(n) memory."
    ],
    "optimalApproach": "In-Place Two-Pointer Scan with Character Filtering",
    "relatedProblems": [
      {
        "number": 167,
        "title": "Two Sum II - Input Array Is Sorted",
        "difficulty": "Medium"
      },
      {
        "number": 11,
        "title": "Container With Most Water",
        "difficulty": "Medium"
      },
      {
        "number": 242,
        "title": "Valid Anagram",
        "difficulty": "Easy"
      },
      {
        "number": 1446,
        "title": "Consecutive Characters (Longest Equal Run)",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/valid-palindrome/"
  },
  {
    "id": "two-sum-ii-input-array-is-sorted",
    "number": 167,
    "title": "Two Sum II - Input Array Is Sorted",
    "slug": "two-sum-ii-input-array-is-sorted",
    "difficulty": "Medium",
    "categories": [
      "Two Pointers",
      "Arrays"
    ],
    "description": "Given a 1-indexed array of integers numbers that is already sorted in non-decreasing order, find two numbers such that they add up to a specific target number. Let these two numbers be numbers[index1] and numbers[index2] where 1 <= index1 < index2 <= numbers.length.\n\nReturn the indices of the two numbers, index1 and index2, added by one as an integer array [index1, index2] of length 2.\n\nThe tests are generated such that there is exactly one solution. You may not use the same element twice.\n\nYour solution must use only constant extra space.",
    "inputFormat": "numbers = [int] (sorted non-decreasing), target = int",
    "outputFormat": "[int, int] (1-based indices)",
    "constraints": [
      "2 <= numbers.length <= 3 * 10^4",
      "-1000 <= numbers[i] <= 1000",
      "numbers is sorted in non-decreasing order",
      "-1000 <= target <= 1000",
      "The tests are generated such that there is exactly one solution"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "numbers = [2, 7, 11, 15], target = 9",
        "output": "[1, 2]",
        "explanation": "The sum of 2 and 7 is 9. Therefore, index1 = 1, index2 = 2. We return [1, 2].",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "numbers = [2, 3, 4], target = 6",
        "output": "[1, 3]",
        "explanation": "The sum of 2 and 4 is 6. Therefore index1 = 1, index2 = 3. We return [1, 3].",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "numbers = [-1, 0], target = -1",
        "output": "[1, 2]",
        "explanation": "The sum of -1 and 0 is -1. Therefore index1 = 1, index2 = 2. We return [1, 2].",
        "type": "official"
      }
    ],
    "approach": "Two-Pointer Bilateral Convergence: Initialize left = 0 at start and right = numbers.length - 1 at end. Compute currentSum = numbers[left] + numbers[right]. If currentSum == target, return [left + 1, right + 1]. If currentSum < target, advance left to increase the sum. If currentSum > target, retreat right to decrease the sum.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Boundaries",
        "description": "Place left at index 0 and right at index n - 1.",
        "stateSnapshot": "left = 0, right = n - 1",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Evaluate Sum vs Target",
        "description": "Calculate currentSum = numbers[left] + numbers[right]. If currentSum < target: left++. If currentSum > target: right--.",
        "stateSnapshot": "currentSum = numbers[left] + numbers[right]",
        "highlight": "Evaluate"
      },
      {
        "step": 3,
        "title": "Target Found",
        "description": "When currentSum === target, return 1-based indices [left + 1, right + 1].",
        "stateSnapshot": "return [left + 1, right + 1]",
        "highlight": "Match"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Each step moves either left rightward or right leftward, guaranteeing at most n pointer moves.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Operates strictly in constant auxiliary memory without hash tables.",
    "visualizerUrl": "/visualizers/two_sum_ii_visualizer.html",
    "addedDate": "2026-11-19",
    "keyObservations": [
      "Because the array is already sorted, increasing left strictly increases the sum, and decreasing right strictly decreases the sum.",
      "The sorted property eliminates the need for hash map memory, reducing space complexity from O(n) to O(1).",
      "Problem requires 1-based index return format."
    ],
    "importantPattern": "Bilateral Converging Two Pointers on Sorted Arrays",
    "commonMistakes": [
      "Returning 0-based indices instead of the requested 1-based indices.",
      "Using a hash map when the problem strictly constrains extra space to O(1)."
    ],
    "optimalApproach": "Two-Pointer Converging Search",
    "relatedProblems": [
      {
        "number": 1,
        "title": "Two Sum",
        "difficulty": "Easy"
      },
      {
        "number": 15,
        "title": "3Sum",
        "difficulty": "Medium"
      },
      {
        "number": 11,
        "title": "Container With Most Water",
        "difficulty": "Medium"
      },
      {
        "number": 125,
        "title": "Valid Palindrome",
        "difficulty": "Easy"
      },
      {
        "number": 88,
        "title": "Merge Sorted Array",
        "difficulty": "Easy"
      },
      {
        "number": 18,
        "title": "4Sum",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/"
  },
  {
    "id": "calculate-digit-sum-of-a-string",
    "number": 2243,
    "title": "Calculate Digit Sum of a String",
    "slug": "calculate-digit-sum-of-a-string",
    "difficulty": "Easy",
    "categories": [
      "Strings",
      "Simulation"
    ],
    "description": "You are given a string s consisting of digits and an integer k.\n\nA round can be completed if the length of s is greater than k. In one round, do the following:\n1. Divide s into consecutive groups of size k such that the first k characters are in the first group, the next k characters are in the second group, and so on. Note that the size of the last group can be smaller than k.\n2. Replace each group of digits with a string representing the sum of all its digits. For example, \"346\" is replaced with 13 because 3 + 4 + 6 = 13.\n3. Merge consecutive new digit strings together, in order, to form a new string.\n\nRepeat the process until the string's length is less than or equal to k. Return s after all rounds have been completed.",
    "inputFormat": "s = string, k = int",
    "outputFormat": "string",
    "constraints": [
      "1 <= s.length <= 100",
      "2 <= k <= 100",
      "s consists of digits only"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "s = \"11111222223\", k = 3",
        "output": "\"135\"",
        "explanation": "- For round 1, divide s into groups of size 3: \"111\", \"112\", \"222\", and \"23\".\n  Replace each group with sum: 1+1+1=3, 1+1+2=4, 2+2+2=6, 2+3=5. New string: \"3465\".\n- For round 2, divide \"3465\" into groups of 3: \"346\" and \"5\".\n  Sums: 3+4+6=13, 5=5. New string: \"135\".\n- String length is 3 <= k, so process stops. Output is \"135\".",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "s = \"00000000\", k = 3",
        "output": "\"000\"",
        "explanation": "- Round 1: \"000\" -> \"0\", \"000\" -> \"0\", \"00\" -> \"0\". New string: \"000\".\n- Length is 3 <= k. Stop and return \"000\".",
        "type": "official"
      }
    ],
    "approach": "Iterative Chunk Partition & Summation: While s.length > k, construct a new StringBuilder. Step through index i by increments of k. For each window s[i .. min(i+k, s.length)], sum numeric values of chars (char - '0'), convert sum to string, and append to the builder. Update s with the merged result until length <= k.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Check Termination Condition",
        "description": "Check if s.length <= k. If so, return s immediately.",
        "stateSnapshot": "while (s.length > k)",
        "highlight": "Check"
      },
      {
        "step": 2,
        "title": "Partition into Groups of k",
        "description": "Iterate i from 0 to s.length with step k. Slice chunk s.substring(i, min(i+k, s.length)).",
        "stateSnapshot": "chunk = s.substring(i, min(i+k, n))",
        "highlight": "Chunk"
      },
      {
        "step": 3,
        "title": "Sum & Concatenate",
        "description": "Sum digits in chunk, append stringified sum to next round's StringBuilder, and repeat until s.length <= k.",
        "stateSnapshot": "nextStr.append(chunkSum)",
        "highlight": "Transform"
      }
    ],
    "timeComplexity": "O(n * log_k(n))",
    "timeComplexityExplanation": "In each round, the string shrinks roughly by a factor of k (since sum of k digits <= 9k, having at most log10(9k) digits).",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Allocates intermediate StringBuilders to hold transformed chunk sum strings during each round.",
    "visualizerUrl": "/visualizers/calculate_digit_sum_of_a_string_visualizer.html",
    "addedDate": "2026-11-19",
    "keyObservations": [
      "The last chunk may have fewer than k digits, but must be summed identically.",
      "The sum can produce multi-digit strings (e.g. 9+9+9 = 27), which contribute multiple characters to the next round.",
      "Because k >= 2, each round strictly shrinks the string length, guaranteeing termination."
    ],
    "importantPattern": "Chunk-Based String Reduction Simulation",
    "commonMistakes": [
      "Forgetting that the last chunk can be shorter than k digits.",
      "Assuming chunk sums are always single digits."
    ],
    "optimalApproach": "StringBuilder Chunk Slicing Simulation",
    "relatedProblems": [
      {
        "number": 1446,
        "title": "Consecutive Characters (Longest Equal Run)",
        "difficulty": "Easy"
      },
      {
        "number": 1941,
        "title": "Check if All Characters Have Equal Number of Occurrences",
        "difficulty": "Easy"
      },
      {
        "number": 125,
        "title": "Valid Palindrome",
        "difficulty": "Easy"
      },
      {
        "number": 242,
        "title": "Valid Anagram",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/calculate-digit-sum-of-a-string/"
  },
  {
    "id": "trapping-rain-water",
    "number": 42,
    "title": "Trapping Rain Water",
    "slug": "trapping-rain-water",
    "difficulty": "Hard",
    "categories": [
      "Two Pointers",
      "Arrays"
    ],
    "description": "Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.",
    "inputFormat": "height = [int]",
    "outputFormat": "int (total trapped water units)",
    "constraints": [
      "n == height.length",
      "1 <= n <= 2 * 10^4",
      "0 <= height[i] <= 10^5"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "height = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]",
        "output": "6",
        "explanation": "The elevation map traps 6 units of rain water between peaks.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "height = [4, 2, 0, 3, 2, 5]",
        "output": "9",
        "explanation": "Between bar 4 and bar 5, a total of 9 units of water are trapped.",
        "type": "official"
      }
    ],
    "approach": "Two Pointers with Running Maxima: Place left = 0 and right = n - 1. Track leftMax and rightMax. Water trapped above index i is determined by min(leftMax, rightMax) - height[i]. If height[left] <= height[right]: if height[left] >= leftMax, update leftMax; else water += leftMax - height[left]; then left++. Otherwise: if height[right] >= rightMax, update rightMax; else water += rightMax - height[right]; then right--.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Dual Pointers & Maxima",
        "description": "Set left = 0, right = n - 1, leftMax = 0, rightMax = 0, and totalWater = 0.",
        "stateSnapshot": "left = 0, right = n - 1, leftMax = 0, rightMax = 0",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Compare Boundary Heights",
        "description": "Compare height[left] and height[right]. The smaller side is the limiting barrier that decides water depth.",
        "stateSnapshot": "height[left] <= height[right] ? Process Left : Process Right",
        "highlight": "Bottleneck"
      },
      {
        "step": 3,
        "title": "Trap Water & Advance",
        "description": "Accumulate trapped water (max(0, currentMax - height[curr])) and advance the corresponding pointer until left > right.",
        "stateSnapshot": "totalWater += max - height[i]",
        "highlight": "Accumulate"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Each position in the array is visited exactly once as left and right pointers converge.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Maintains only four scalar variables (left, right, leftMax, rightMax) without prefix/suffix arrays or stacks.",
    "visualizerUrl": "/visualizers/trapping_rain_water_visualizer.html",
    "addedDate": "2026-11-19",
    "keyObservations": [
      "Water level above any bar is strictly governed by min(maxLeft, maxRight) - height.",
      "If height[left] < height[right], we know with certainty that leftMax < rightMax (or bounded by right's height), so the water trapped at left depends only on leftMax.",
      "Reduces space complexity from O(n) (prefix/suffix arrays or monotonic stack) down to O(1)."
    ],
    "importantPattern": "Two Pointers Converging on Limiting Bottleneck",
    "commonMistakes": [
      "Using precomputed prefix-max arrays and suffix-max arrays when O(1) space is achievable.",
      "Moving both pointers inward simultaneously without verifying which side is the true limiting barrier."
    ],
    "optimalApproach": "Two-Pointer Running Maxima Convergence",
    "relatedProblems": [
      {
        "number": 11,
        "title": "Container With Most Water",
        "difficulty": "Medium"
      },
      {
        "number": 15,
        "title": "3Sum",
        "difficulty": "Medium"
      },
      {
        "number": 167,
        "title": "Two Sum II - Input Array Is Sorted",
        "difficulty": "Medium"
      },
      {
        "number": 53,
        "title": "Maximum Subarray (Max Inventory Increase)",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/trapping-rain-water/"
  },
  {
    "id": "container-with-most-water",
    "number": 11,
    "title": "Container With Most Water",
    "slug": "container-with-most-water",
    "difficulty": "Medium",
    "categories": [
      "Two Pointers",
      "Arrays",
      "Greedy"
    ],
    "description": "You are given an integer array height of length n. There are n vertical lines drawn such that the two endpoints of the ith line are (i, 0) and (i, height[i]).\n\nFind two lines that together with the x-axis form a container, such that the container contains the most water.\n\nReturn the maximum amount of water a container can store.\n\nNotice that you may not slant the container.",
    "inputFormat": "height = [int]",
    "outputFormat": "int (maximum water area)",
    "constraints": [
      "n == height.length",
      "2 <= n <= 10^5",
      "0 <= height[i] <= 10^4"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "height = [1, 8, 6, 2, 5, 4, 8, 3, 7]",
        "output": "49",
        "explanation": "The vertical lines are at index 1 (height 8) and index 8 (height 7). Width = 8 - 1 = 7. Height = min(8, 7) = 7. Area = 7 * 7 = 49.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "height = [1, 1]",
        "output": "1",
        "explanation": "Width is 1, min height is 1, maximum area is 1.",
        "type": "official"
      }
    ],
    "approach": "Greedy Shrinking Two Pointers: Start with the widest possible container by setting left = 0 and right = n - 1. In each step, calculate area = (right - left) * min(height[left], height[right]) and update maxArea. Since area is limited by the shorter line, moving the taller line inward would decrease width while height cannot exceed the shorter line, guaranteeing a smaller area. Therefore, greedily advance the pointer at the shorter line.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Maximum Width",
        "description": "Start at maximum possible width: left = 0, right = n - 1, and maxArea = 0.",
        "stateSnapshot": "left = 0, right = n - 1, maxArea = 0",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Compute Area & Update Maximum",
        "description": "Calculate currentArea = (right - left) * min(height[left], height[right]). Update maxArea = max(maxArea, currentArea).",
        "stateSnapshot": "area = (right - left) * min(h[l], h[r])",
        "highlight": "Calculate"
      },
      {
        "step": 3,
        "title": "Greedily Advance Shorter Line",
        "description": "If height[left] < height[right], increment left; otherwise decrement right. Repeat until left >= right.",
        "stateSnapshot": "height[left] < height[right] ? left++ : right--",
        "highlight": "Advance"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Pointers start at opposite ends and move toward each other by 1 on each step, running in strictly O(n) time.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Requires only constant extra memory for pointer indices and area trackers.",
    "visualizerUrl": "/visualizers/container_with_most_water_visualizer.html",
    "addedDate": "2026-11-19",
    "keyObservations": [
      "Width decreases on every single step. To find a larger area with smaller width, we MUST find taller lines.",
      "The shorter line is the limiting bottleneck; moving the taller line can never produce a larger area.",
      "Greedily discarding the shorter line prunes an entire row/column of inferior pairs in O(1) decision time."
    ],
    "importantPattern": "Two-Pointer Inward Contraction with Greedy Elimination",
    "commonMistakes": [
      "Moving both pointers inward simultaneously.",
      "Moving the pointer corresponding to the taller line, which mathematically cannot yield an area larger than the current one."
    ],
    "optimalApproach": "Greedy Two Pointers Converging on Shorter Bar",
    "relatedProblems": [
      {
        "number": 42,
        "title": "Trapping Rain Water",
        "difficulty": "Hard"
      },
      {
        "number": 167,
        "title": "Two Sum II - Input Array Is Sorted",
        "difficulty": "Medium"
      },
      {
        "number": 15,
        "title": "3Sum",
        "difficulty": "Medium"
      },
      {
        "number": 125,
        "title": "Valid Palindrome",
        "difficulty": "Easy"
      },
      {
        "number": 121,
        "title": "Best Time to Buy and Sell Stock",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/container-with-most-water/"
  },
  {
    "id": "merge-sorted-array",
    "number": 88,
    "title": "Merge Sorted Array",
    "slug": "merge-sorted-array",
    "difficulty": "Easy",
    "categories": [
      "Arrays",
      "Two Pointers",
      "Sorting"
    ],
    "description": "You are given two integer arrays nums1 and nums2, sorted in non-decreasing order, and two integers m and n, representing the number of elements in nums1 and nums2 respectively.\n\nMerge nums1 and nums2 into a single array sorted in non-decreasing order.\n\nThe final sorted array should not be returned by the function, but instead be stored inside the array nums1. To accommodate this, nums1 has a length of m + n, where the first m elements denote the elements that should be merged, and the last n elements are set to 0 and should be ignored. nums2 has a length of n.",
    "inputFormat": "nums1 = [int], m = int, nums2 = [int], n = int",
    "outputFormat": "void (rearrange nums1 in place)",
    "constraints": [
      "nums1.length == m + n",
      "nums2.length == n",
      "0 <= m, n <= 200",
      "1 <= m + n <= 200",
      "-10^9 <= nums1[i], nums2[j] <= 10^9"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums1 = [1, 2, 3, 0, 0, 0], m = 3, nums2 = [2, 5, 6], n = 3",
        "output": "[1, 2, 2, 3, 5, 6]",
        "explanation": "The arrays we are merging are [1, 2, 3] and [2, 5, 6]. The result of the merge is [1, 2, 2, 3, 5, 6].",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums1 = [1], m = 1, nums2 = [], n = 0",
        "output": "[1]",
        "explanation": "The arrays we are merging are [1] and []. The result of the merge is [1].",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "nums1 = [0], m = 0, nums2 = [1], n = 1",
        "output": "[1]",
        "explanation": "The arrays we are merging are [] and [1]. The result of the merge is [1]. Note that because m = 0, there are no active elements in nums1.",
        "type": "official"
      }
    ],
    "approach": "Reverse Three-Pointer In-Place Merge: Initialize i = m - 1 (reading active elements of nums1), j = n - 1 (reading nums2), and write pointer k = m + n - 1 (back of nums1). Compare nums1[i] and nums2[j] and write the larger element into nums1[k], decrementing k and whichever pointer was chosen. Continue until one array is exhausted. If nums2 still has leftover elements (j >= 0), copy them into nums1[0..k]. Any remaining elements of nums1 are already in their correct sorted positions.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Dual Readers & Tail Writer",
        "description": "Set i = m - 1 (end of active nums1), j = n - 1 (end of nums2), and k = m + n - 1 (write boundary).",
        "stateSnapshot": "i = m - 1, j = n - 1, k = m + n - 1",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Reverse Convergence Comparison",
        "description": "While i >= 0 && j >= 0: if nums1[i] > nums2[j], nums1[k--] = nums1[i--]; else nums1[k--] = nums2[j--].",
        "stateSnapshot": "nums1[k] = max(nums1[i], nums2[j])",
        "highlight": "Compare"
      },
      {
        "step": 3,
        "title": "Copy Remaining nums2 Elements",
        "description": "While j >= 0: nums1[k--] = nums2[j--]. Leftover nums1 elements are already in their sorted final positions.",
        "stateSnapshot": "while (j >= 0) nums1[k--] = nums2[j--]",
        "highlight": "Cleanup"
      }
    ],
    "timeComplexity": "O(m + n)",
    "timeComplexityExplanation": "Each element from both arrays is inspected and placed into nums1 exactly once.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Operates strictly in-place inside the trailing buffer zeros of nums1 using three pointer variables.",
    "visualizerUrl": "/visualizers/merge_two_sorted_arrays_without_extra_space_visualizer.html",
    "addedDate": "2026-11-19",
    "keyObservations": [
      "Merging forwards from index 0 would overwrite unread nums1 elements, requiring an O(m) auxiliary array.",
      "Merging backwards from index m + n - 1 guarantees k >= i at all times, making overwriting unread elements physically impossible.",
      "When j < 0, nums1[0..i] is already sorted and correctly placed, so no additional copy loop is needed for nums1."
    ],
    "importantPattern": "Reverse Three-Pointer In-Place Traversal",
    "commonMistakes": [
      "Merging from the front and clobbering unread values of nums1.",
      "Adding an unnecessary cleanup loop for nums1 when j < 0.",
      "Forgetting to handle m = 0 or n = 0 edge cases."
    ],
    "optimalApproach": "Reverse Three-Pointer In-Place Merge",
    "solutions": [
      {
        "id": "reverse-three-pointer",
        "label": "Reverse 3-Pointer In-Place (LC 88)",
        "badge": "Optimal · O(1) Space",
        "approach": "Fill nums1 from the back (k = m + n - 1) comparing nums1[i] and nums2[j] so unread elements are never overwritten.",
        "timeComplexity": "O(m + n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/merge_sorted_lc88_in_place_visualizer.html"
      },
      {
        "id": "gap-method",
        "label": "Gap Method / Shell Sort (GFG)",
        "badge": "No Buffer · O(1) Space",
        "approach": "Treat separate arrays a[m] and b[n] as one virtual sequence and compare/swap across shrinking ceiling-half gaps.",
        "timeComplexity": "O((m+n) log(m+n))",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/merge_sorted_gap_method_visualizer.html"
      },
      {
        "id": "extra-array-two-pointer",
        "label": "Extra Array Two-Pointer",
        "badge": "Classic · O(m+n) Space",
        "approach": "Merge a[0..m-1] and b[0..n-1] left-to-right into a new merged[m + n] buffer using three forward pointers.",
        "timeComplexity": "O(m + n)",
        "spaceComplexity": "O(m + n)",
        "visualizerUrl": "/visualizers/merge_sorted_extra_array_visualizer.html"
      },
      {
        "id": "in-place-variant-classic",
        "label": "In-Place Merge (Classic View)",
        "badge": "Alternative",
        "approach": "Original in-place merge visualizer.",
        "timeComplexity": "O(m + n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/merge_two_sorted_arrays_without_extra_space_visualizer.html"
      }
    ],
    "relatedProblems": [
      {
        "number": 167,
        "title": "Two Sum II - Input Array Is Sorted",
        "difficulty": "Medium"
      },
      {
        "number": 75,
        "title": "Sort Colors",
        "difficulty": "Medium"
      },
      {
        "number": 15,
        "title": "3Sum",
        "difficulty": "Medium"
      },
      {
        "number": 31,
        "title": "Next Permutation",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/merge-sorted-array/"
  },
  {
    "id": "4sum",
    "number": 18,
    "title": "4Sum",
    "slug": "4sum",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Two Pointers",
      "Sorting"
    ],
    "description": "Given an array nums of n integers, return an array of all the unique quadruplets [nums[a], nums[b], nums[c], nums[d]] such that:\n- 0 <= a, b, c, d < n\n- a, b, c, and d are distinct.\n- nums[a] + nums[b] + nums[c] + nums[d] == target\n\nYou may return the answer in any order.",
    "inputFormat": "nums = [int], target = int",
    "outputFormat": "[[int, int, int, int]] (list of unique quadruplets)",
    "constraints": [
      "1 <= nums.length <= 200",
      "-10^9 <= nums[i] <= 10^9",
      "-10^9 <= target <= 10^9"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [1, 0, -1, 0, -2, 2], target = 0",
        "output": "[[-2, -1, 1, 2], [-2, 0, 0, 2], [-1, 0, 0, 1]]",
        "explanation": "The distinct quadruplets that sum up to 0 are [-2, -1, 1, 2], [-2, 0, 0, 2], and [-1, 0, 0, 1].",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [2, 2, 2, 2, 2], target = 8",
        "output": "[[2, 2, 2, 2]]",
        "explanation": "There is only one unique combination of 4 elements summing to 8.",
        "type": "official"
      }
    ],
    "approach": "Sorting + Dual Anchors + Converging Two Pointers: Sort nums in O(n log n). Run two nested loops with anchors i (0 to n - 4) and j (i + 1 to n - 3), pruning duplicate elements whenever nums[i] == nums[i - 1] or nums[j] == nums[j - 1]. In the innermost loop, set left = j + 1 and right = n - 1. Compute 64-bit long sum = (long) nums[i] + nums[j] + nums[left] + nums[right]. If sum == target, record quadruplet, move left++ and right--, and skip identical values. If sum < target, advance left++; if sum > target, retreat right--.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Sort Array & Fix Dual Anchors",
        "description": "Sort nums ascending. Iterate anchor i from 0 to n-4 (skip if nums[i] == nums[i-1]). Iterate anchor j from i+1 to n-3 (skip if nums[j] == nums[j-1]).",
        "stateSnapshot": "Arrays.sort(nums); i in [0..n-4], j in [i+1..n-3]",
        "highlight": "Anchors"
      },
      {
        "step": 2,
        "title": "Bilateral Two-Pointer Convergence",
        "description": "Initialize left = j + 1 and right = n - 1. Compute 64-bit sum = (long) nums[i] + nums[j] + nums[left] + nums[right].",
        "stateSnapshot": "sum = (long) nums[i] + nums[j] + nums[left] + nums[right]",
        "highlight": "Evaluate"
      },
      {
        "step": 3,
        "title": "Match & 4-Level Duplicate Pruning",
        "description": "If sum == target, append [nums[i], nums[j], nums[left], nums[right]], then advance left, retreat right, and skip adjacent duplicate values.",
        "stateSnapshot": "result.add(...); while (left < right && nums[left] == nums[left-1]) left++",
        "highlight": "Prune"
      }
    ],
    "timeComplexity": "O(n^3)",
    "timeComplexityExplanation": "Sorting takes O(n log n). Dual nested anchor loops yield O(n^2) iterations, each running an O(n) two-pointer scan, giving strictly O(n^3) total time.",
    "spaceComplexity": "O(log n)",
    "spaceComplexityExplanation": "Zero auxiliary HashSet allocated; uses only O(log n) Dual-Pivot Quicksort recursion stack (excluding the O(k) output list).",
    "visualizerUrl": "/visualizers/4sum_two_pointers_visualizer.html",
    "addedDate": "2027-01-02",
    "solutions": [
      {
        "id": "sorting-two-pointers",
        "label": "Optimized: Sorting + Two Pointers (0 HashSet)",
        "badge": "Optimal · O(n³)",
        "approach": "Sort nums[] in-place with Arrays.sort(nums). Fix anchors i (0..n-4, skipping if i > 0 && nums[i] == nums[i-1]) and j (i+1..n-3, skipping if j > i+1 && nums[j] == nums[j-1]). Converge left = j + 1 and right = n - 1 against target, skipping duplicate left/right values inline on matches.",
        "timeComplexity": "O(n^3)",
        "spaceComplexity": "O(log n)",
        "visualizerUrl": "/visualizers/4sum_two_pointers_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Sort Array In-Place",
            "description": "Call Arrays.sort(nums) so duplicates sit adjacent and sums behave monotonically.",
            "stateSnapshot": "Arrays.sort(nums);",
            "highlight": "Sort"
          },
          {
            "step": 2,
            "title": "Fix Anchors i & j (With j > i + 1 Guard)",
            "description": "Skip duplicate i (i > 0) and duplicate j (j > i + 1 so valid pairs like [2,2,2,2] are preserved).",
            "stateSnapshot": "if (j > i + 1 && nums[j] == nums[j - 1]) continue;",
            "highlight": "Anchors"
          },
          {
            "step": 3,
            "title": "Converge Two Pointers (left → ← right)",
            "description": "Compute sum = nums[i] + nums[j] + nums[left] + nums[right]; move left++ if < target, right-- if > target.",
            "stateSnapshot": "while (left < right) { sum = nums[i] + nums[j] + nums[left] + nums[right]; }",
            "highlight": "Two Pointers"
          },
          {
            "step": 4,
            "title": "Record Quadruplet & Skip Inner Dups",
            "description": "When sum == target, add quadruplet directly to result, move left++ and right--, and skip adjacent duplicates on both ends.",
            "stateSnapshot": "result.add(...); left++; right--; // skip left & right dups",
            "highlight": "Dedup"
          }
        ]
      },
      {
        "id": "brute-force-hashset",
        "label": "Normal: Brute Force (Sort + 4 Loops + HashSet)",
        "badge": "Brute Force · O(n⁴)",
        "approach": "Sort nums[] in-place so every quadruplet (i < j < k < l) is generated in canonical non-decreasing order. Test all C(n, 4) combinations using 4 nested loops; insert matches (sum == target) into a HashSet<List<Integer>> to deduplicate, then return new ArrayList<>(set).",
        "timeComplexity": "O(n^4)",
        "spaceComplexity": "O(k + log n)",
        "visualizerUrl": "/visualizers/4sum_bruteforce_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Sort Array In-Place",
            "description": "Call Arrays.sort(nums) so duplicate quadruplets always share the exact same sorted order.",
            "stateSnapshot": "Arrays.sort(nums);",
            "highlight": "Sort"
          },
          {
            "step": 2,
            "title": "Enumerate All C(n, 4) Quadruplets",
            "description": "Run four nested loops (i < j < k < l) to inspect every distinct 4-index subset.",
            "stateSnapshot": "for (i < n-3) for (j < n-2) for (k < n-1) for (l < n)",
            "highlight": "Quad Loops"
          },
          {
            "step": 3,
            "title": "Check sum == target & Deduplicate",
            "description": "Insert matching quadruplets into HashSet<List<Integer>> to discard duplicates in O(1) expected time.",
            "stateSnapshot": "if (sum == target) set.add(Arrays.asList(...));",
            "highlight": "HashSet"
          },
          {
            "step": 4,
            "title": "Return Unique Quadruplets",
            "description": "Return new ArrayList<>(set) containing all unique target-sum quadruplets.",
            "stateSnapshot": "return new ArrayList<>(set);",
            "highlight": "Result"
          }
        ]
      },
      {
        "id": "two-pointers-long-classic",
        "label": "Classic View: 64-bit long Overflow-Safe Two Pointers",
        "badge": "Classic · long Sum",
        "approach": "Sorting + Dual Anchors + Converging Two Pointers using 64-bit long sum casting to guard against ±10^9 integer overflow, with 4-level duplicate pruning.",
        "timeComplexity": "O(n^3)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/four_sum_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Sort Array & Fix Dual Anchors",
            "description": "Sort nums ascending. Iterate anchor i from 0 to n-4 (skip if nums[i] == nums[i-1]) and j from i+1 to n-3.",
            "stateSnapshot": "Arrays.sort(nums); i in [0..n-4], j in [i+1..n-3]",
            "highlight": "Anchors"
          },
          {
            "step": 2,
            "title": "64-bit Two-Pointer Convergence",
            "description": "Compute 64-bit sum = (long) nums[i] + nums[j] + nums[left] + nums[right] to avoid 32-bit overflow.",
            "stateSnapshot": "sum = (long) nums[i] + nums[j] + nums[left] + nums[right]",
            "highlight": "Evaluate"
          },
          {
            "step": 3,
            "title": "Match & 4-Level Duplicate Pruning",
            "description": "Append matches, advance left, retreat right, and skip adjacent duplicate values.",
            "stateSnapshot": "result.add(...); while (left < right && nums[left] == nums[left-1]) left++",
            "highlight": "Prune"
          }
        ]
      }
    ],
    "keyObservations": [
      "Sorting reduces 4Sum from O(n^4) brute force down to O(n^3) by transforming the inner pair into sorted Two Sum.",
      "Guarantees unique quadruplets without a HashSet by skipping identical consecutive values at i, j, left, and right.",
      "Since elements can reach 10^9, four integers can sum up to 4 * 10^9, exceeding Java's 32-bit Integer.MAX_VALUE (2.14 * 10^9); 64-bit long casting is mandatory."
    ],
    "importantPattern": "Sorting + Dual Anchors + Converging Two Pointers",
    "commonMistakes": [
      "32-bit integer overflow when calculating sum without casting to long.",
      "Missing duplicate skips after a match, generating redundant quadruplets.",
      "Moving only left or only right upon finding a target match."
    ],
    "optimalApproach": "Sorting + Dual Anchors + Two Pointers with 4-Way Duplicate Pruning",
    "relatedProblems": [
      {
        "number": 15,
        "title": "3Sum",
        "difficulty": "Medium"
      },
      {
        "number": 1,
        "title": "Two Sum",
        "difficulty": "Easy"
      },
      {
        "number": 167,
        "title": "Two Sum II - Input Array Is Sorted",
        "difficulty": "Medium"
      },
      {
        "number": 11,
        "title": "Container With Most Water",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/4sum/"
  },
  {
    "id": "best-time-to-buy-and-sell-stock",
    "number": 121,
    "title": "Best Time to Buy and Sell Stock",
    "slug": "best-time-to-buy-and-sell-stock",
    "difficulty": "Easy",
    "categories": [
      "Arrays",
      "Dynamic Programming"
    ],
    "description": "You are given an array prices where prices[i] is the price of a given stock on the ith day.\n\nYou want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock.\n\nReturn the maximum profit you can achieve from this transaction. If you cannot achieve any profit, return 0.",
    "inputFormat": "prices = [int]",
    "outputFormat": "int (maximum profit)",
    "constraints": [
      "1 <= prices.length <= 10^5",
      "0 <= prices[i] <= 10^4"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "prices = [7, 1, 5, 3, 6, 4]",
        "output": "5",
        "explanation": "Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6 - 1 = 5. Note that buying on day 2 and selling on day 1 is not allowed because you must buy before you sell.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "prices = [7, 6, 4, 3, 1]",
        "output": "0",
        "explanation": "In this case, no transactions are done and the max profit = 0.",
        "type": "official"
      }
    ],
    "approach": "One-Pass Valley-Peak Greedy Scan: Track minPrice (initialized to Integer.MAX_VALUE) and maxProfit (initialized to 0). Traverse through prices chronologically: if prices[i] < minPrice, update minPrice = prices[i] as our new lowest buy candidate; else compute today's profit = prices[i] - minPrice and update maxProfit = Math.max(maxProfit, profit). Scanning left-to-right inherently enforces the constraint that the buy day must strictly precede the sell day.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Buy Floor & Max Profit",
        "description": "Set minPrice = Integer.MAX_VALUE (lowest buy candidate) and maxProfit = 0.",
        "stateSnapshot": "minPrice = ∞, maxProfit = 0",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Track Lowest Buy Price",
        "description": "For each day i, if prices[i] < minPrice, update minPrice = prices[i] to anchor a cheaper buying floor for future days.",
        "stateSnapshot": "if (prices[i] < minPrice) minPrice = prices[i]",
        "highlight": "Valley"
      },
      {
        "step": 3,
        "title": "Evaluate Sell Profit",
        "description": "Else, compute profit = prices[i] - minPrice, and record maxProfit = Math.max(maxProfit, profit).",
        "stateSnapshot": "profit = prices[i] - minPrice; maxProfit = max(maxProfit, profit)",
        "highlight": "Profit"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single linear pass over the prices array with constant-time scalar comparisons.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Requires only two integer variables (minPrice and maxProfit).",
    "visualizerUrl": "/visualizers/best_time_to_buy_and_sell_stock_visualizer.html",
    "addedDate": "2026-11-20",
    "keyObservations": [
      "To maximize profit = prices[sell] - prices[buy] where buy < sell, we greedily buy at the lowest historical price before the current day.",
      "Updating minPrice when a new low is seen never invalidates past profits, as earlier profits are already safely stored in maxProfit.",
      "If stock prices are strictly decreasing, no profitable trade is made and maxProfit remains 0."
    ],
    "importantPattern": "Greedy One-Pass Valley-Peak Tracking (Kadane's Variant)",
    "commonMistakes": [
      "Using an O(n^2) nested loop checking all pairs, leading to Time Limit Exceeded (TLE) on 10^5 elements.",
      "Sorting the array, which destroys the chronological buy-before-sell invariant."
    ],
    "optimalApproach": "Single-Pass Greedy Running Minimum",
    "solutions": [
      {
        "id": "one-pass",
        "label": "Single-Pass Greedy",
        "badge": "Optimal · O(n)",
        "approach": "Track the lowest historical price minPrice as you scan left-to-right and update maxProfit = max(maxProfit, prices[i] - minPrice).",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/best_time_to_buy_and_sell_stock_visualizer.html"
      },
      {
        "id": "max-difference-prefix-min",
        "label": "Maximum Difference (Prefix Min)",
        "badge": "Infosys Variant · O(n)",
        "approach": "Maintain running minSoFar and compute arr[i] - minSoFar before updating minSoFar, handling negative values and n < 2 guard.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/maximum_difference_prefix_min_visualizer.html"
      },
      {
        "id": "brute-force",
        "label": "Brute Force Nested Loop",
        "badge": "Baseline · O(n²)",
        "approach": "Check every chronological pair (buy, sell) with buy < sell via nested loops and track the maximum prices[sell] - prices[buy].",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/best_time_stock_bruteforce_visualizer.html"
      }
    ],
    "relatedProblems": [
      {
        "number": 122,
        "title": "Best Time to Buy and Sell Stock II",
        "difficulty": "Medium"
      },
      {
        "number": 53,
        "title": "Maximum Subarray (Max Inventory Increase)",
        "difficulty": "Medium"
      },
      {
        "number": 11,
        "title": "Container With Most Water",
        "difficulty": "Medium"
      },
      {
        "number": 42,
        "title": "Trapping Rain Water",
        "difficulty": "Hard"
      },
      {
        "number": 1480,
        "title": "Running Sum of 1d Array (Prefix Sum)",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/"
  },
  {
    "id": "longest-repeating-character-replacement",
    "number": 424,
    "title": "Longest Repeating Character Replacement",
    "slug": "longest-repeating-character-replacement",
    "difficulty": "Medium",
    "categories": [
      "Sliding Window",
      "Two Pointers",
      "Strings"
    ],
    "description": "You are given a string s and an integer k. You can choose any character of the string and change it to any other uppercase English character. You can perform this operation at most k times.\n\nReturn the length of the longest substring containing the same letter you can get after performing the above operations.",
    "inputFormat": "s = string, k = int",
    "outputFormat": "int (maximum length)",
    "constraints": [
      "1 <= s.length <= 10^5",
      "s consists of only uppercase English letters",
      "0 <= k <= s.length"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "s = \"ABAB\", k = 2",
        "output": "4",
        "explanation": "Replace the two 'A's with two 'B's or vice versa to get \"BBBB\".",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "s = \"AABABBA\", k = 1",
        "output": "4",
        "explanation": "Replace the one 'A' in the middle with 'B' and form \"AABBBBA\". The substring \"BBBB\" has the longest repeating letters, which is 4.",
        "type": "official"
      }
    ],
    "approach": "Sliding Window with Frequency Array: Maintain a window s[left..right] and an int[26] array counting character frequencies inside the window. Track maxFreq, the maximum frequency of any single character seen in the current window. The number of replacements needed to make all characters in the window identical is (windowLength - maxFreq) = ((right - left + 1) - maxFreq). If replacements > k, the window is invalid; decrement freq[s.charAt(left) - 'A'] and advance left++. Update maxLength = Math.max(maxLength, right - left + 1). Crucially, maxFreq does not need to decrease when the window shrinks, because a smaller maxFreq cannot produce a window larger than our current best maxLength.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Frequency Counter & Pointers",
        "description": "Create int[26] freq, set left = 0, maxFreq = 0, and maxLength = 0.",
        "stateSnapshot": "freq = new int[26], left = 0, maxFreq = 0, maxLen = 0",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Expand Window & Update Max Frequency",
        "description": "At each right: increment freq[s.charAt(right) - 'A']++ and update maxFreq = Math.max(maxFreq, freq[s.charAt(right) - 'A']).",
        "stateSnapshot": "freq[ch - 'A']++; maxFreq = max(maxFreq, freq[ch - 'A'])",
        "highlight": "Expand"
      },
      {
        "step": 3,
        "title": "Contract Window When Replacements Exceed k",
        "description": "While (right - left + 1) - maxFreq > k: decrement freq[s.charAt(left) - 'A']-- and advance left++.",
        "stateSnapshot": "while (len - maxFreq > k) { freq[s[left++] - 'A']--; }",
        "highlight": "Contract"
      },
      {
        "step": 4,
        "title": "Record Maximum Window Length",
        "description": "Record maxLength = Math.max(maxLength, right - left + 1).",
        "stateSnapshot": "maxLength = max(maxLength, right - left + 1)",
        "highlight": "Record"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Both right and left pointers traverse the string at most once, and each character is processed in O(1) time.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Fixed 26-slot integer frequency array for uppercase English letters.",
    "visualizerUrl": "/visualizers/longest_repeating_character_replacement_visualizer.html",
    "addedDate": "2026-11-20",
    "keyObservations": [
      "To maximize the window while keeping at most k replacements, keep the most frequent letter intact and replace all other (windowLength - maxFreq) letters.",
      "The condition (right - left + 1) - maxFreq <= k defines a valid window.",
      "maxFreq does not need to be decremented when shrinking the window because a new optimal window length can only be achieved when maxFreq strictly increases."
    ],
    "importantPattern": "Sliding Window with Dynamic Majority Element Tracking",
    "commonMistakes": [
      "Recalculating the max frequency across all 26 letters inside the while loop, needlessly increasing runtime to O(26n).",
      "Shrinking the window until the entire string is valid from scratch rather than advancing left by one."
    ],
    "optimalApproach": "Sliding Window with Non-Decreasing Max Frequency",
    "relatedProblems": [
      {
        "number": 3,
        "title": "Longest Substring Without Repeating Characters",
        "difficulty": "Medium"
      },
      {
        "number": 1446,
        "title": "Consecutive Characters (Longest Equal Run)",
        "difficulty": "Easy"
      },
      {
        "number": 11,
        "title": "Container With Most Water",
        "difficulty": "Medium"
      },
      {
        "number": 125,
        "title": "Valid Palindrome",
        "difficulty": "Easy"
      },
      {
        "number": 567,
        "title": "Permutation in String",
        "difficulty": "Medium"
      },
      {
        "number": 76,
        "title": "Minimum Window Substring",
        "difficulty": "Hard"
      },
      {
        "number": 239,
        "title": "Sliding Window Maximum",
        "difficulty": "Hard"
      },
      {
        "number": 1004,
        "title": "Max Consecutive Ones III",
        "difficulty": "Medium"
      },
      {
        "number": 340,
        "title": "Longest Substring with At Most K Distinct Characters",
        "difficulty": "Medium"
      },
      {
        "number": 1358,
        "title": "Number of Substrings Containing All Three Characters",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/longest-repeating-character-replacement/"
  },
  {
    "id": "permutation-in-string",
    "number": 567,
    "title": "Permutation in String",
    "slug": "permutation-in-string",
    "difficulty": "Medium",
    "categories": [
      "Sliding Window",
      "Two Pointers",
      "Hash Table",
      "Strings"
    ],
    "description": "Given two strings s1 and s2, return true if s2 contains a permutation of s1, or false otherwise.\n\nIn other words, return true if one of s1's permutations is a contiguous substring of s2.",
    "inputFormat": "s1 = string, s2 = string",
    "outputFormat": "boolean (true if permutation exists in s2, false otherwise)",
    "constraints": [
      "1 <= s1.length, s2.length <= 10^4",
      "s1 and s2 consist of lowercase English letters"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "s1 = \"ab\", s2 = \"eidbaooo\"",
        "output": "true",
        "explanation": "s2 contains one permutation of s1 (\"ba\" at indices [3..4]).",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "s1 = \"ab\", s2 = \"eidboaoo\"",
        "output": "false",
        "explanation": "None of the substrings of length 2 in s2 match the character count signature of s1.",
        "type": "official"
      }
    ],
    "approach": "Fixed-Size Sliding Window with Dual Frequency Counters: Let n = s1.length() and m = s2.length(). If n > m, return false immediately. Create two integer frequency arrays of size 26: s1Freq and windowFreq. Count character frequencies for s1 and the initial window s2[0..n-1]. If Arrays.equals(s1Freq, windowFreq), return true. Otherwise, slide the fixed-size window across s2 from right = n to m - 1: add the incoming character s2[right] (increment windowFreq[s2.charAt(right) - 'a']++) and remove the outgoing character s2[right - n] (decrement windowFreq[s2.charAt(right - n) - 'a']--). After each slide, compare s1Freq and windowFreq using Arrays.equals. If equal, return true. If the loop completes without finding a match, return false.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Length Guard Check",
        "description": "If n = s1.length() > m = s2.length(), return false immediately because no permutation can fit.",
        "stateSnapshot": "if (n > m) return false;",
        "highlight": "Guard"
      },
      {
        "step": 2,
        "title": "Build Target & First Window Frequencies",
        "description": "Initialize s1Freq[26] and windowFreq[26]. Populate frequencies for all chars in s1 and the first window s2[0..n-1].",
        "stateSnapshot": "for(i = 0..n-1) { s1Freq[s1[i]-'a']++; windowFreq[s2[i]-'a']++; }",
        "highlight": "Count"
      },
      {
        "step": 3,
        "title": "Evaluate First Window",
        "description": "Check if Arrays.equals(s1Freq, windowFreq). If true, return true immediately.",
        "stateSnapshot": "if (Arrays.equals(s1Freq, windowFreq)) return true;",
        "highlight": "Check Initial"
      },
      {
        "step": 4,
        "title": "Slide Fixed-Size Window Across s2",
        "description": "For right from n to m - 1: add incoming char s2[right], remove outgoing char s2[right - n], and check Arrays.equals.",
        "stateSnapshot": "windowFreq[s2[R]-'a']++; windowFreq[s2[R-n]-'a']--; if (equals) return true;",
        "highlight": "Slide"
      },
      {
        "step": 5,
        "title": "Return False on Exhaustion",
        "description": "If all windows of length n are traversed without finding a frequency signature match, return false.",
        "stateSnapshot": "return false;",
        "highlight": "Done"
      }
    ],
    "timeComplexity": "O(n + m)",
    "timeComplexityExplanation": "O(n) to compute initial frequencies plus O(26 * (m - n)) = O(m) to slide across s2 and compare fixed 26-slot frequency arrays.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Fixed-size 26-element integer arrays for lowercase English letters regardless of input lengths.",
    "visualizerUrl": "/visualizers/permutation_in_string_visualizer.html",
    "addedDate": "2026-11-20",
    "keyObservations": [
      "Two strings of equal length are permutations/anagrams of each other if and only if their character frequencies match identically across all 26 lowercase English letters.",
      "Since any permutation of s1 must have length equal to s1.length() = n, every candidate is a contiguous substring of exact fixed length n.",
      "Shifting the sliding window one step right requires updating exactly two character counts: incrementing the incoming character and decrementing the outgoing character."
    ],
    "importantPattern": "Fixed-Size Sliding Window with Dual Array Frequency Signature Matching",
    "commonMistakes": [
      "Generating all n! permutations of s1, resulting in factorial exponential time complexity.",
      "Sorting every substring of length n in s2, degrading performance to O(m * n log n).",
      "Missing the edge case where n > m, leading to potential array index out-of-bounds errors."
    ],
    "optimalApproach": "Fixed-Size Sliding Window with int[26] Array Frequency Comparison",
    "relatedProblems": [
      {
        "number": 242,
        "title": "Valid Anagram",
        "difficulty": "Easy"
      },
      {
        "number": 49,
        "title": "Group Anagrams",
        "difficulty": "Medium"
      },
      {
        "number": 3,
        "title": "Longest Substring Without Repeating Characters",
        "difficulty": "Medium"
      },
      {
        "number": 424,
        "title": "Longest Repeating Character Replacement",
        "difficulty": "Medium"
      },
      {
        "number": 76,
        "title": "Minimum Window Substring",
        "difficulty": "Hard"
      },
      {
        "number": 239,
        "title": "Sliding Window Maximum",
        "difficulty": "Hard"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/permutation-in-string/"
  },
  {
    "id": "sliding-window-maximum",
    "number": 239,
    "title": "Sliding Window Maximum",
    "slug": "sliding-window-maximum",
    "difficulty": "Hard",
    "categories": [
      "Sliding Window",
      "Monotonic Deque",
      "Queue",
      "Arrays"
    ],
    "description": "You are given an array of integers nums, there is a sliding window of size k which is moving from the very left of the array to the very right. You can only see the k numbers in the window. Each time the sliding window moves right by one position.\n\nReturn the max sliding window.",
    "inputFormat": "nums = int[], k = int",
    "outputFormat": "int[] (maximums in each sliding window)",
    "constraints": [
      "1 <= nums.length <= 10^5",
      "-10^4 <= nums[i] <= 10^4",
      "1 <= k <= nums.length"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [1,3,-1,-3,5,3,6,7], k = 3",
        "output": "[3,3,5,5,6,7]",
        "explanation": "Window [1, 3, -1] -> 3; [3, -1, -3] -> 3; [-1, -3, 5] -> 5; [-3, 5, 3] -> 5; [5, 3, 6] -> 6; [3, 6, 7] -> 7.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [1], k = 1",
        "output": "[1]",
        "explanation": "Single element array with window size 1 yields [1].",
        "type": "official"
      }
    ],
    "approach": "Monotonic Decreasing Deque: Maintain a double-ended queue (Deque<Integer>) storing indices of candidate maximum elements in strictly decreasing order of their values. For each index i from 0 to n - 1: (1) Expire out-of-bounds indices from the front: while (!deque.isEmpty() && deque.peekFirst() <= i - k) deque.pollFirst(). (2) Maintain monotonic property at the back: while (!deque.isEmpty() && nums[deque.peekLast()] <= nums[i]) deque.pollLast(), since earlier smaller or equal elements can never be the maximum of any window containing i. (3) Offer index i at the back: deque.offerLast(i). (4) Once the first window is formed (i >= k - 1), record the maximum at the front: result[index++] = nums[deque.peekFirst()]. This achieves amortized O(n) time and O(k) auxiliary space.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Expire Out-of-Bounds Indices",
        "description": "Remove indices from the front of the deque that fall outside [i - k + 1 .. i].",
        "stateSnapshot": "while (!deque.isEmpty() && deque.peekFirst() <= i - k) deque.pollFirst();",
        "highlight": "Expire"
      },
      {
        "step": 2,
        "title": "Prune Dominated Smaller Elements",
        "description": "Pop elements from the back of the deque that are <= nums[i], preserving decreasing monotonicity.",
        "stateSnapshot": "while (!deque.isEmpty() && nums[deque.peekLast()] <= nums[i]) deque.pollLast();",
        "highlight": "Prune"
      },
      {
        "step": 3,
        "title": "Offer Current Index at Back",
        "description": "Append current index i at the back of the deque.",
        "stateSnapshot": "deque.offerLast(i);",
        "highlight": "Push"
      },
      {
        "step": 4,
        "title": "Emit Window Maximum",
        "description": "If i >= k - 1, the front index deque.peekFirst() holds the window maximum; record it into result[index++].",
        "stateSnapshot": "if (i >= k - 1) result[index++] = nums[deque.peekFirst()];",
        "highlight": "Emit"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Each index is pushed into the deque exactly once and popped at most once across the entire iteration, giving amortized O(1) work per element and O(n) total.",
    "spaceComplexity": "O(k)",
    "spaceComplexityExplanation": "The deque holds at most k indices representing candidate maximums within any single sliding window.",
    "visualizerUrl": "/visualizers/sliding_window_maximum_visualizer.html",
    "addedDate": "2026-11-30",
    "solutions": [
      {
        "id": "monotonic-deque",
        "label": "Monotonic Decreasing Deque",
        "badge": "Optimal · O(n)",
        "approach": "Maintain an ArrayDeque of candidate indices in strictly decreasing value order, expiring out-of-window indices from the front and pruning smaller elements from the back.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(k)",
        "visualizerUrl": "/visualizers/sliding_window_maximum_visualizer.html"
      },
      {
        "id": "brute-force-window-scan",
        "label": "Brute Force (Scan Every Window)",
        "badge": "Brute Force · O(nk)",
        "approach": "For each of the n - k + 1 windows [i .. i + k - 1], scan all k elements linearly to find the window maximum.",
        "timeComplexity": "O(nk)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/sliding_window_maximum_bruteforce_visualizer.html"
      }
    ],
    "infosys": {
      "roles": [
        "Power Programmer",
        "SP"
      ],
      "frequency": "High",
      "frequencyCount": 6,
      "years": [
        2021,
        2022,
        2025,
        2026
      ],
      "sourceCount": 3
    },
    "keyObservations": [
      "An element nums[j] where j < i and nums[j] <= nums[i] is permanently obsolete because nums[i] is greater or equal and will outlive nums[j] in future windows.",
      "Storing indices rather than values in the deque allows instant O(1) verification of whether the maximum element has slid out of bounds.",
      "The front of the deque deque.peekFirst() always holds the index of the maximum element for the current window in O(1) time."
    ],
    "importantPattern": "Monotonic Decreasing Deque with Boundary Expiration",
    "commonMistakes": [
      "Storing values instead of indices in the deque, making it impossible to check if the maximum element is still inside the current window.",
      "Using a Max-Heap / PriorityQueue which results in O(n log k) runtime and requires lazy deletion.",
      "Failing to prune equal elements (<= vs <), potentially violating strict capacity bounds."
    ],
    "optimalApproach": "Monotonic Decreasing Deque storing indices (ArrayDeque)",
    "relatedProblems": [
      {
        "number": 76,
        "title": "Minimum Window Substring",
        "difficulty": "Hard"
      },
      {
        "number": 3,
        "title": "Longest Substring Without Repeating Characters",
        "difficulty": "Medium"
      },
      {
        "number": 424,
        "title": "Longest Repeating Character Replacement",
        "difficulty": "Medium"
      },
      {
        "number": 496,
        "title": "Next Greater Element I",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/sliding-window-maximum/"
  },
  {
    "id": "minimum-window-substring",
    "number": 76,
    "title": "Minimum Window Substring",
    "slug": "minimum-window-substring",
    "difficulty": "Hard",
    "categories": [
      "Sliding Window",
      "Hash Table",
      "Strings",
      "Two Pointers"
    ],
    "description": "Given two strings s and t of lengths m and n respectively, return the minimum window substring of s such that every character in t (including duplicates) is included in the window. If there is no such substring, return the empty string \"\".\n\nThe testcases will be generated such that the answer is unique.",
    "inputFormat": "s = string, t = string",
    "outputFormat": "string (minimum window substring or \"\")",
    "constraints": [
      "1 <= s.length, t.length <= 10^5",
      "s and t consist of uppercase and lowercase English letters"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "s = \"ADOBECODEBANC\", t = \"ABC\"",
        "output": "\"BANC\"",
        "explanation": "The minimum window substring \"BANC\" includes 'A', 'B', and 'C' from string t.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "s = \"a\", t = \"a\"",
        "output": "\"a\"",
        "explanation": "Entire string s is the minimum window.",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "s = \"a\", t = \"aa\"",
        "output": "\"\"",
        "explanation": "Both 'a's from t must be included in the window, but s only has one 'a'.",
        "type": "official"
      }
    ],
    "approach": "Dynamic Expand & Shrink Sliding Window with Frequency Ledger: Precompute required character counts from t into an ASCII frequency array need[128]. Maintain two pointers left = 0, right = 0, and a counter formed = 0 tracking how many required character occurrences are satisfied. As right expands from 0 to s.length() - 1: decrement need[s.charAt(right)]--; if need[s.charAt(right)] >= 0, it fulfilled a requirement from t, so increment formed++. When formed == t.length() (valid window), attempt to shrink from the left: update minLength and startIndex if right - left + 1 < minLength. Then release s.charAt(left) by incrementing need[s.charAt(left)]++; if need[s.charAt(left)] > 0, a mandatory character was lost, so decrement formed--. Advance left++. Return s.substring(startIndex, startIndex + minLength) or empty string if no window was found.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Record Target Demand",
        "description": "Count character frequencies in t using an int[128] array; set required = t.length().",
        "stateSnapshot": "for (char ch : t.toCharArray()) need[ch]++; required = t.length();",
        "highlight": "Init Demand"
      },
      {
        "step": 2,
        "title": "Expand Window to Right",
        "description": "Advance right, decrement need[s[right]]--, and if need[s[right]] >= 0 increment formed++.",
        "stateSnapshot": "need[s[right]]--; if (need[s[right]] >= 0) formed++;",
        "highlight": "Expand"
      },
      {
        "step": 3,
        "title": "Update Best Window Record",
        "description": "While formed == required: if current windowLength < minLength, update minLength and startIndex.",
        "stateSnapshot": "if (right - left + 1 < minLength) { minLength = right - left + 1; startIndex = left; }",
        "highlight": "Record Min"
      },
      {
        "step": 4,
        "title": "Shrink Window from Left",
        "description": "Release s[left] via need[s[left]]++; if need[s[left]] > 0 decrement formed--; advance left++.",
        "stateSnapshot": "need[s[left]]++; if (need[s[left]] > 0) formed--; left++;",
        "highlight": "Shrink"
      },
      {
        "step": 5,
        "title": "Extract Optimal Substring",
        "description": "Return s.substring(startIndex, startIndex + minLength) or \"\" if no valid window occurred.",
        "stateSnapshot": "return minLength == MAX ? \"\" : s.substring(startIndex, startIndex + minLength);",
        "highlight": "Done"
      }
    ],
    "timeComplexity": "O(m + n)",
    "timeComplexityExplanation": "O(n) to count characters in t, plus O(2m) = O(m) as both right and left pointers traverse s at most once.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Fixed 128-element integer array for ASCII characters.",
    "visualizerUrl": "/visualizers/minimum_window_substring_visualizer.html",
    "addedDate": "2026-11-20",
    "keyObservations": [
      "Positive values in need[c] represent deficit (characters still missing); negative values represent surplus (extra copies buffered inside the window).",
      "formed only increments when need[ch] >= 0 upon decrement, ensuring duplicate target characters are correctly required.",
      "Shrinking greedily from the left only stops when formed < required (i.e. need[leftChar] becomes > 0), ensuring the minimum valid window starting at each right boundary is discovered."
    ],
    "importantPattern": "Dynamic Expand-and-Shrink Sliding Window with Demand/Surplus Sign Invariant",
    "commonMistakes": [
      "Using full map equality comparisons on each character rather than formed counter, resulting in O(|Σ| * m) overhead.",
      "Handling case sensitivity incorrectly (e.g. using int[26] instead of int[128], which truncates or collides lowercase and uppercase letters).",
      "Failing to handle duplicate characters in t properly."
    ],
    "optimalApproach": "Dynamic Expand & Shrink Sliding Window with int[128] ASCII Demand Array",
    "relatedProblems": [
      {
        "number": 239,
        "title": "Sliding Window Maximum",
        "difficulty": "Hard"
      },
      {
        "number": 3,
        "title": "Longest Substring Without Repeating Characters",
        "difficulty": "Medium"
      },
      {
        "number": 424,
        "title": "Longest Repeating Character Replacement",
        "difficulty": "Medium"
      },
      {
        "number": 567,
        "title": "Permutation in String",
        "difficulty": "Medium"
      },
      {
        "number": 1004,
        "title": "Max Consecutive Ones III",
        "difficulty": "Medium"
      },
      {
        "number": 340,
        "title": "Longest Substring with At Most K Distinct Characters",
        "difficulty": "Medium"
      },
      {
        "number": 1358,
        "title": "Number of Substrings Containing All Three Characters",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/minimum-window-substring/"
  },
  {
    "id": "max-consecutive-ones-iii",
    "number": 1004,
    "title": "Max Consecutive Ones III",
    "slug": "max-consecutive-ones-iii",
    "difficulty": "Medium",
    "categories": [
      "Sliding Window",
      "Arrays",
      "Two Pointers",
      "Prefix Sum"
    ],
    "description": "Given a binary array nums and an integer k, return the maximum number of consecutive 1's in the array if you can flip at most k 0's.",
    "inputFormat": "nums = int[], k = int",
    "outputFormat": "int (maximum consecutive 1s after at most k flips)",
    "constraints": [
      "1 <= nums.length <= 10^5",
      "nums[i] is either 0 or 1",
      "0 <= k <= nums.length"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [1,1,1,0,0,0,1,1,1,1,0], k = 2",
        "output": "6",
        "explanation": "Flip the 0s at indices 5 and 10 (or 4 and 5) to achieve 6 consecutive 1s: [1,1,1,0,0,1,1,1,1,1,1].",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [0,0,1,1,0,0,1,1,1,0,1,1,0,0,0,1,1,1,1], k = 3",
        "output": "10",
        "explanation": "Flip the 0s at indices 5, 9, and 12 (or 4, 5, 9) to achieve 10 consecutive 1s.",
        "type": "official"
      }
    ],
    "approach": "Sliding Window with Zero Count Budget: Finding the longest run of 1s after flipping at most k zeros is equivalent to finding the longest contiguous subarray containing at most k zeros. Maintain two pointers left = 0 and right = 0, along with zeroCount = 0 and maxLength = 0. As right advances across nums: if nums[right] == 0, increment zeroCount++. When zeroCount exceeds k, shrink from the left by advancing left++ (decrementing zeroCount if nums[left] == 0) until zeroCount <= k. At each valid window, compute windowLength = right - left + 1 and record maxLength = Math.max(maxLength, windowLength). This yields linear O(n) time and O(1) auxiliary space.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Expand Window & Count Zeros",
        "description": "Increment zeroCount if the incoming element at nums[right] is 0.",
        "stateSnapshot": "if (nums[right] == 0) zeroCount++;",
        "highlight": "Expand"
      },
      {
        "step": 2,
        "title": "Shrink When Budget Exceeded",
        "description": "While zeroCount > k, decrement zeroCount if nums[left] is 0 and advance left forward.",
        "stateSnapshot": "while (zeroCount > k) { if (nums[left] == 0) zeroCount--; left++; }",
        "highlight": "Shrink"
      },
      {
        "step": 3,
        "title": "Calculate Valid Window Length",
        "description": "Calculate current window length as right - left + 1.",
        "stateSnapshot": "int windowLength = right - left + 1;",
        "highlight": "Window"
      },
      {
        "step": 4,
        "title": "Record Maximum Consecutive 1s",
        "description": "Update maxLength with the largest valid window observed so far.",
        "stateSnapshot": "maxLength = Math.max(maxLength, windowLength);",
        "highlight": "Record"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Both right and left pointers traverse each element of the array at most once, performing amortized O(1) work per element.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Only scalar counter and pointer variables (left, right, zeroCount, maxLength) are maintained in-place.",
    "visualizerUrl": "/visualizers/max_consecutive_ones_iii_visualizer.html",
    "addedDate": "2026-11-30",
    "solutions": [
      {
        "id": "sliding-window-zero-budget",
        "label": "Sliding Window (At Most K Zeros)",
        "badge": "Optimal · O(n)",
        "approach": "Maintain a variable sliding window [left..right] tracking zeroCount; shrink left whenever zeroCount > k to find the longest valid window in O(n) time.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/max_consecutive_ones_iii_visualizer.html"
      },
      {
        "id": "vacation-days-sliding-window",
        "label": "Maximum Consecutive Vacation Days (Sliding Window)",
        "badge": "Infosys SP · O(n)",
        "approach": "Expand right across calendar days[] and shrink left whenever canceled obligations exceed k, refunding passes when dropped left days are obligations.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/maximum_consecutive_vacation_days_sliding_window_visualizer.html"
      },
      {
        "id": "vacation-days-brute-force",
        "label": "Maximum Consecutive Vacation Days (Brute Force)",
        "badge": "Infosys SP · O(n²)",
        "approach": "For each starting day i, scan forward j = i..n-1 counting obligation days (0s) and stop once cancellations exceed K, tracking the longest vacation streak.",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/maximum_consecutive_vacation_days_bruteforce_visualizer.html"
      }
    ],
    "infosys": {
      "roles": [
        "SP"
      ],
      "frequency": "High",
      "frequencyCount": 5,
      "years": [
        2021,
        2024,
        2025
      ],
      "sourceCount": 3
    },
    "keyObservations": [
      "Flipping at most k zeros to ones is mathematically identical to finding the longest contiguous subarray that contains at most k zeros.",
      "The sliding window condition is monotonic: expanding right increases or keeps zeroCount equal, while advancing left decreases or keeps zeroCount equal.",
      "Since each element enters the window once at right and exits at most once at left, total pointer advancements are bounded by 2n, ensuring strict linear runtime."
    ],
    "importantPattern": "Variable-Size Sliding Window with Deficit Quota (At Most K Zeros)",
    "commonMistakes": [
      "Attempting to generate all possible combinations of k flips, which leads to exponential O(C(n, k)) complexity.",
      "Not decrementing zeroCount when shrinking the window from the left.",
      "Resetting left back to right when zeroCount > k instead of incrementing left incrementally until the window becomes valid again."
    ],
    "optimalApproach": "Two-Pointer Sliding Window with Dynamic Left Shrinking and Zero Counter",
    "relatedProblems": [
      {
        "number": 424,
        "title": "Longest Repeating Character Replacement",
        "difficulty": "Medium"
      },
      {
        "number": 3,
        "title": "Longest Substring Without Repeating Characters",
        "difficulty": "Medium"
      },
      {
        "number": 1446,
        "title": "Consecutive Characters (Longest Equal Run)",
        "difficulty": "Easy"
      },
      {
        "number": 76,
        "title": "Minimum Window Substring",
        "difficulty": "Hard"
      },
      {
        "number": 340,
        "title": "Longest Substring with At Most K Distinct Characters",
        "difficulty": "Medium"
      },
      {
        "number": 1358,
        "title": "Number of Substrings Containing All Three Characters",
        "difficulty": "Medium"
      },
      {
        "number": 930,
        "title": "Binary Subarrays With Sum",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/max-consecutive-ones-iii/"
  },
  {
    "id": "longest-substring-with-at-most-k-distinct-characters",
    "number": 340,
    "title": "Longest Substring with At Most K Distinct Characters",
    "slug": "longest-substring-with-at-most-k-distinct-characters",
    "difficulty": "Medium",
    "categories": [
      "Sliding Window",
      "Two Pointers",
      "Hash Table",
      "Strings"
    ],
    "description": "Given a string s and an integer k, return the length of the longest substring of s that contains at most k distinct characters.",
    "inputFormat": "s = string, k = int",
    "outputFormat": "int (maximum length)",
    "constraints": [
      "1 <= s.length <= 5 * 10^4",
      "0 <= k <= 50",
      "s consists of English letters."
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "s = \"aababbcaacc\", k = 2",
        "output": "6",
        "explanation": "The longest substring with at most 2 distinct characters is \"aababb\" of length 6.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "s = \"abcddefg\", k = 3",
        "output": "4",
        "explanation": "The longest substring with at most 3 distinct characters is \"bcdd\" with length 4.",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "s = \"eceba\", k = 2",
        "output": "3",
        "explanation": "T is \"ece\" which its length is 3.",
        "type": "official"
      }
    ],
    "approach": "Sliding Window with Frequency Map: Maintain an expandable window [left..right] and a frequency map tracking the counts of distinct characters currently in the window. As right pointer expands through s, insert or increment the count of s[right]. If the number of unique characters in the map exceeds k (map.size() > k), shrink the window from left by decrementing the count of s[left] and removing the key entirely when its frequency drops to 0, until map.size() <= k. At each valid step, update maxLength = Math.max(maxLength, right - left + 1). If k == 0, immediately return 0.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Check Zero Distinct Boundary & Initialize Map",
        "description": "If k == 0, return 0. Otherwise initialize HashMap<Character, Integer> map, left = 0, and maxLength = -1.",
        "stateSnapshot": "if (k == 0) return 0; Map<Character, Integer> map = new HashMap<>(); left = 0, maxLen = -1;",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Expand Right & Record Character Frequency",
        "description": "Increment right and update map.put(ch, map.getOrDefault(ch, 0) + 1).",
        "stateSnapshot": "map.put(s.charAt(right), map.getOrDefault(ch, 0) + 1);",
        "highlight": "Expand"
      },
      {
        "step": 3,
        "title": "Shrink Left When Unique Count Exceeds K",
        "description": "While map.size() > k: decrement count of s[left]. If count becomes 0, remove the key entirely (map.remove(leftChar)), then advance left++.",
        "stateSnapshot": "while (map.size() > k) { if (map.get(s[left]) == 1) map.remove(s[left]); else map.put(s[left], map.get(s[left])-1); left++; }",
        "highlight": "Shrink"
      },
      {
        "step": 4,
        "title": "Record Maximum Valid Substring Length",
        "description": "Calculate current window size right - left + 1 and update maxLength = Math.max(maxLength, right - left + 1).",
        "stateSnapshot": "maxLength = Math.max(maxLength, right - left + 1);",
        "highlight": "Record"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Both right and left pointers visit each index at most once. Character additions, lookups, and deletions in the map execute in amortized O(1) time.",
    "spaceComplexity": "O(k)",
    "spaceComplexityExplanation": "The hash map stores at most k + 1 distinct character keys at any given time during execution.",
    "visualizerUrl": "/visualizers/longest_substring_with_at_most_k_distinct_characters_visualizer.html",
    "addedDate": "2026-11-22",
    "keyObservations": [
      "When map.size() > k, only advancing left can reduce the number of distinct characters in the window.",
      "Crucially, when a character's frequency reaches 0, its key must be removed from the map via map.remove(), otherwise map.size() remains artificially inflated.",
      "If k = 0, no non-empty substring can satisfy having at most 0 distinct characters, so returning 0 immediately is required."
    ],
    "importantPattern": "Variable-Size Sliding Window with HashMap Frequency Tracking & Key Eviction",
    "commonMistakes": [
      "Leaving keys with a frequency of 0 in the hash map, preventing map.size() from decreasing.",
      "Forgetting to handle the edge case where k = 0.",
      "Shrinking by resetting left back to right instead of incrementing left incrementally."
    ],
    "optimalApproach": "Dynamic Two-Pointer Sliding Window with Character Frequency Map & Zero-Frequency Eviction",
    "relatedProblems": [
      {
        "number": 3,
        "title": "Longest Substring Without Repeating Characters",
        "difficulty": "Medium"
      },
      {
        "number": 424,
        "title": "Longest Repeating Character Replacement",
        "difficulty": "Medium"
      },
      {
        "number": 1004,
        "title": "Max Consecutive Ones III",
        "difficulty": "Medium"
      },
      {
        "number": 76,
        "title": "Minimum Window Substring",
        "difficulty": "Hard"
      },
      {
        "number": 1358,
        "title": "Number of Substrings Containing All Three Characters",
        "difficulty": "Medium"
      },
      {
        "number": 930,
        "title": "Binary Subarrays With Sum",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/longest-substring-with-at-most-k-distinct-characters/"
  },
  {
    "id": "number-of-substrings-containing-all-three-characters",
    "number": 1358,
    "title": "Number of Substrings Containing All Three Characters",
    "slug": "number-of-substrings-containing-all-three-characters",
    "difficulty": "Medium",
    "categories": [
      "Sliding Window",
      "Two Pointers",
      "Strings",
      "Hash Table"
    ],
    "description": "Given a string s consisting only of characters a, b and c, return the number of substrings containing at least one occurrence of all these characters a, b and c.",
    "inputFormat": "s = string",
    "outputFormat": "int (total valid substrings)",
    "constraints": [
      "3 <= s.length <= 5 * 10^4",
      "s only consists of 'a', 'b' or 'c' characters."
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "s = \"abcabc\"",
        "output": "10",
        "explanation": "The substrings containing at least one occurrence of the characters a, b and c are \"abc\", \"abca\", \"abcab\", \"abcabc\", \"bca\", \"bcab\", \"bcabc\", \"cab\", \"cabc\" and \"abc\".",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "s = \"aaacb\"",
        "output": "3",
        "explanation": "The substrings containing at least one occurrence of the characters a, b and c are \"aaacb\", \"aacb\" and \"acb\".",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "s = \"abc\"",
        "output": "1",
        "explanation": "The only valid substring is \"abc\".",
        "type": "official"
      }
    ],
    "approach": "Sliding Window with Suffix Extension Counting: Maintain a frequency array count of size 3 for 'a', 'b', and 'c'. As the right pointer traverses s from 0 to n - 1, increment count[s.charAt(right) - 'a']. When the current window [left..right] contains at least one of each character (count[0] > 0 && count[1] > 0 && count[2] > 0), any extension to the right up to index n - 1 will also contain all three characters. Therefore, there are exactly (n - right) valid substrings starting at index left. Add (n - right) to result, decrement count[s.charAt(left) - 'a'], and advance left++ until the triad condition is broken. This counts every valid substring in strict linear time.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Frequency Array & Counters",
        "description": "Allocate int[] count = new int[3], set left = 0, and result = 0.",
        "stateSnapshot": "int[] count = new int[3]; int left = 0, result = 0;",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Expand Window to Right",
        "description": "At index right, increment count[s.charAt(right) - 'a']++.",
        "stateSnapshot": "count[s.charAt(right) - 'a']++;",
        "highlight": "Expand"
      },
      {
        "step": 3,
        "title": "Count Suffix Extensions When Triad is Complete",
        "description": "While count[0] > 0 && count[1] > 0 && count[2] > 0: add (n - right) to result because all substrings starting at left and ending from right to n-1 are valid.",
        "stateSnapshot": "while (count[0] > 0 && count[1] > 0 && count[2] > 0) { result += n - right; count[s.charAt(left++) - 'a']--; }",
        "highlight": "Tally"
      },
      {
        "step": 4,
        "title": "Shrink Left Boundary",
        "description": "Decrement count[s.charAt(left) - 'a']-- and increment left++ to discover the next minimal valid window.",
        "stateSnapshot": "count[s.charAt(left) - 'a']--; left++;",
        "highlight": "Shrink"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Both left and right pointers traverse the string at most once, and each operation inside the loop runs in O(1) time.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Only a fixed-size 3-element integer array count is maintained for characters 'a', 'b', and 'c'.",
    "visualizerUrl": "/visualizers/number_of_substrings_containing_all_three_characters_visualizer.html",
    "addedDate": "2026-11-23",
    "keyObservations": [
      "If a substring s[left..right] already contains 'a', 'b', and 'c', extending it to s[left..right+1], s[left..right+2], ..., s[left..n-1] cannot remove any characters, so all (n - right) extensions starting at left are automatically valid.",
      "Counting batches of (n - right) suffixes converts what would be an O(n^2) substring enumeration problem into a strict O(n) single-pass algorithm.",
      "Advancing left++ inside the while loop ensures each starting position left is counted exactly once with zero duplicates."
    ],
    "importantPattern": "Variable Sliding Window with Suffix Extension Counting (n - right)",
    "commonMistakes": [
      "Generating every substring explicitly with nested loops, leading to O(n^2) or O(n^3) TLE.",
      "Double-counting substrings by not properly advancing left after adding (n - right).",
      "Using dynamic HashMaps with large overhead instead of a fixed int[3] array."
    ],
    "optimalApproach": "Two-Pointer Sliding Window with int[3] Triad Frequency and O(1) Suffix Accumulation (result += n - right)",
    "relatedProblems": [
      {
        "number": 3,
        "title": "Longest Substring Without Repeating Characters",
        "difficulty": "Medium"
      },
      {
        "number": 424,
        "title": "Longest Repeating Character Replacement",
        "difficulty": "Medium"
      },
      {
        "number": 1004,
        "title": "Max Consecutive Ones III",
        "difficulty": "Medium"
      },
      {
        "number": 340,
        "title": "Longest Substring with At Most K Distinct Characters",
        "difficulty": "Medium"
      },
      {
        "number": 76,
        "title": "Minimum Window Substring",
        "difficulty": "Hard"
      },
      {
        "number": 930,
        "title": "Binary Subarrays With Sum",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/number-of-substrings-containing-all-three-characters/"
  },
  {
    "id": "binary-subarrays-with-sum",
    "number": 930,
    "title": "Binary Subarrays With Sum",
    "slug": "binary-subarrays-with-sum",
    "difficulty": "Medium",
    "categories": [
      "Sliding Window",
      "Prefix Sum",
      "Arrays",
      "Hash Table"
    ],
    "description": "Given a binary array nums and an integer goal, return the number of non-empty subarrays with a sum goal.",
    "inputFormat": "nums = int[], goal = int",
    "outputFormat": "int (total subarrays with sum == goal)",
    "constraints": [
      "1 <= nums.length <= 3 * 10^4",
      "nums[i] is either 0 or 1",
      "0 <= goal <= nums.length"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [1,0,1,0,1], goal = 2",
        "output": "4",
        "explanation": "The 4 valid subarrays with sum 2 are: [1,0,1], [1,0,1,0], [0,1,0,1], and [1,0,1].",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [0,0,0,0,0], goal = 0",
        "output": "15",
        "explanation": "All 15 non-empty subarrays have sum 0.",
        "type": "official"
      }
    ],
    "approach": "Exact Sum Reduction via atMost(goal) - atMost(goal - 1): Finding subarrays with an exact sum goal in a binary array containing zeros cannot be solved with a naive single-window sliding approach because expanding with zeros doesn't increase the sum and shrinking zeros doesn't reduce it. However, counting subarrays with sum <= goal is strictly monotonic. Once a valid window [left..right] has sum <= goal, every contiguous subarray ending at right (right - left + 1) also has sum <= goal. By defining helper function atMost(nums, goal) that computes total subarrays with sum <= goal in O(n) time and O(1) space, the exact count is simply atMost(nums, goal) - atMost(nums, goal - 1). If goal < 0, atMost immediately returns 0.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Formulate Reduction Identity",
        "description": "Express exact(goal) as atMost(nums, goal) - atMost(nums, goal - 1).",
        "stateSnapshot": "return atMost(nums, goal) - atMost(nums, goal - 1);",
        "highlight": "Identity"
      },
      {
        "step": 2,
        "title": "Check Non-Negative Goal Guard",
        "description": "If goal < 0, return 0 immediately since binary arrays cannot produce negative sums.",
        "stateSnapshot": "if (goal < 0) return 0;",
        "highlight": "Guard"
      },
      {
        "step": 3,
        "title": "Expand Window & Accumulate Sum",
        "description": "For right from 0 to n-1: add nums[right] to sum. While sum > goal, subtract nums[left] and advance left++.",
        "stateSnapshot": "sum += nums[right]; while (sum > goal) sum -= nums[left++];",
        "highlight": "Slide"
      },
      {
        "step": 4,
        "title": "Tally Valid Subarrays Ending at Right",
        "description": "Add (right - left + 1) to count, then subtract the two pass results to return the exact count.",
        "stateSnapshot": "count += right - left + 1;",
        "highlight": "Count"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Two linear sliding-window passes (atMost(goal) and atMost(goal - 1)), each advancing right and left at most n times, giving 2 * 2n = O(n) operations.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Uses only scalar pointers and counters (left, right, sum, count) with zero auxiliary data structures.",
    "visualizerUrl": "/visualizers/binary_subarrays_with_sum_visualizer.html",
    "addedDate": "2026-11-23",
    "keyObservations": [
      "Because zeros contribute 0 to the sum, multiple windows with different left boundaries can have the exact same sum, breaking naive two-pointer shrinking.",
      "The property sum <= goal is monotonic: adding elements increases or keeps sum same, shrinking reduces or keeps sum same.",
      "Computing exact(k) = atMost(k) - atMost(k - 1) is a universal pattern for counting contiguous subarrays with an exact sum or condition."
    ],
    "importantPattern": "atMost(K) - atMost(K - 1) Sliding Window Reduction (Inclusion-Exclusion)",
    "commonMistakes": [
      "Attempting a single sliding window directly on exact sum == goal, which gets stuck handling leading and trailing zeros.",
      "Forgetting the goal < 0 guard check when computing atMost(goal - 1) for goal = 0.",
      "Using HashMap prefix sums with O(n) space when an O(1) space two-pass sliding window exists for binary arrays."
    ],
    "optimalApproach": "Two-Pass Sliding Window via atMost(goal) - atMost(goal - 1) with O(1) Auxiliary Space",
    "relatedProblems": [
      {
        "number": 1248,
        "title": "Count Number of Nice Subarrays",
        "difficulty": "Medium"
      },
      {
        "number": 560,
        "title": "Subarray Sum Equals K",
        "difficulty": "Medium"
      },
      {
        "number": 1004,
        "title": "Max Consecutive Ones III",
        "difficulty": "Medium"
      },
      {
        "number": 1358,
        "title": "Number of Substrings Containing All Three Characters",
        "difficulty": "Medium"
      },
      {
        "number": 340,
        "title": "Longest Substring with At Most K Distinct Characters",
        "difficulty": "Medium"
      },
      {
        "number": 3,
        "title": "Longest Substring Without Repeating Characters",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/binary-subarrays-with-sum/"
  },
  {
    "id": "count-number-of-nice-subarrays",
    "number": 1248,
    "title": "Count Number of Nice Subarrays",
    "slug": "count-number-of-nice-subarrays",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Two Pointers",
      "Sliding Window"
    ],
    "description": "Given an array of integers nums and an integer k. A continuous subarray is called nice if there are k odd numbers on it.\n\nReturn the number of nice sub-arrays.",
    "inputFormat": "nums = [int], k = int",
    "outputFormat": "int (count of nice subarrays)",
    "constraints": [
      "1 <= nums.length <= 50000",
      "1 <= nums[i] <= 10^5",
      "1 <= k <= nums.length"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [1,1,2,1,1], k = 3",
        "output": "2",
        "explanation": "The only sub-arrays with 3 odd numbers are [1,1,2,1] and [1,2,1,1].",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [2,4,6], k = 1",
        "output": "0",
        "explanation": "There are no odd numbers in the array, so 0 subarrays have 1 odd number.",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "nums = [2,2,2,1,2,2,1,2,2,2], k = 2",
        "output": "16",
        "explanation": "There are 16 continuous subarrays containing exactly 2 odd numbers.",
        "type": "official"
      }
    ],
    "approach": "Parity Reduction to Binary Subarrays via atMost(nums, k) - atMost(nums, k - 1): Since each odd number contributes 1 to oddCount (nums[i] % 2 != 0) and each even number contributes 0, this problem maps directly to Binary Subarrays With Sum (LeetCode 930). Because the count of odd numbers in a window is monotonic with respect to expanding and shrinking, we can count all subarrays with at most k odds in O(n) time and O(1) space. The number of subarrays with exactly k odd numbers is exact(k) = atMost(nums, k) - atMost(nums, k - 1).",
    "flowSteps": [
      {
        "step": 1,
        "title": "Formulate Parity Reduction",
        "description": "Express exact(k) as atMost(nums, k) - atMost(nums, k - 1) using inclusion-exclusion.",
        "stateSnapshot": "return atMost(nums, k) - atMost(nums, k - 1);",
        "highlight": "Identity"
      },
      {
        "step": 2,
        "title": "Initialize Pointers & Parity Counters",
        "description": "In atMost(nums, k): initialize left = 0, oddCount = 0, count = 0.",
        "stateSnapshot": "int left = 0, oddCount = 0, count = 0;",
        "highlight": "Init"
      },
      {
        "step": 3,
        "title": "Expand Window & Check Parity",
        "description": "For right from 0 to n-1: if nums[right] % 2 != 0, increment oddCount++.",
        "stateSnapshot": "if (nums[right] % 2 != 0) oddCount++;",
        "highlight": "Expand"
      },
      {
        "step": 4,
        "title": "Shrink from Left when oddCount > k",
        "description": "While oddCount > k: if nums[left] % 2 != 0, decrement oddCount--, then left++.",
        "stateSnapshot": "while (oddCount > k) { if (nums[left++] % 2 != 0) oddCount--; }",
        "highlight": "Shrink"
      },
      {
        "step": 5,
        "title": "Tally Valid Subarrays Ending at Right",
        "description": "All (right - left + 1) subarrays ending at right have at most k odds: count += right - left + 1.",
        "stateSnapshot": "count += right - left + 1;",
        "highlight": "Count"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Two linear sliding-window passes (atMost(k) and atMost(k - 1)), each advancing right and left at most n times, resulting in 2 * 2n = O(n) total operations.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Operates purely in-place with scalar pointers and counters (left, right, oddCount, count) without auxiliary data structures.",
    "visualizerUrl": "/visualizers/count_number_of_nice_subarrays_visualizer.html",
    "addedDate": "2026-11-24",
    "keyObservations": [
      "Binary Parity Equivalence: Every odd number is effectively 1 and every even number is 0, making this identical to LeetCode 930.",
      "Direct sliding window fails for exact k because even numbers can pad both sides of valid subarrays without changing oddCount.",
      "Computing exact(k) = atMost(k) - atMost(k - 1) cleanly handles even padding in O(1) auxiliary space without hashing."
    ],
    "importantPattern": "atMost(K) - atMost(K - 1) Sliding Window Reduction (Binary Parity Mapping)",
    "commonMistakes": [
      "Trying to use a single three-pointer sliding window, which leads to tricky edge cases with even number prefixes.",
      "Using HashMap prefix sums with O(n) extra space when an O(1) space two-pass sliding window is optimal.",
      "Checking nums[i] % 2 == 1 which can fail for negative numbers if present; use nums[i] % 2 != 0 or nums[i] & 1."
    ],
    "optimalApproach": "Two-Pass Sliding Window via atMost(nums, k) - atMost(nums, k - 1) with O(1) Space",
    "relatedProblems": [
      {
        "number": 930,
        "title": "Binary Subarrays With Sum",
        "difficulty": "Medium"
      },
      {
        "number": 560,
        "title": "Subarray Sum Equals K",
        "difficulty": "Medium"
      },
      {
        "number": 1004,
        "title": "Max Consecutive Ones III",
        "difficulty": "Medium"
      },
      {
        "number": 1358,
        "title": "Number of Substrings Containing All Three Characters",
        "difficulty": "Medium"
      },
      {
        "number": 3,
        "title": "Longest Substring Without Repeating Characters",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/count-number-of-nice-subarrays/"
  },
  {
    "id": "evaluate-reverse-polish-notation",
    "number": 150,
    "title": "Evaluate Reverse Polish Notation",
    "slug": "evaluate-reverse-polish-notation",
    "difficulty": "Medium",
    "categories": [
      "Stacks",
      "Arrays",
      "Math"
    ],
    "description": "You are given an array of strings tokens that represents an arithmetic expression in a Reverse Polish Notation. Evaluate the expression and return an integer that represents its value.",
    "inputFormat": "tokens = string[]",
    "outputFormat": "int (evaluated expression value)",
    "constraints": [
      "1 <= tokens.length <= 10^4",
      "tokens[i] is an operator ('+', '-', '*', '/') or an integer in [-200, 200]"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "tokens = [\"2\",\"1\",\"+\",\"3\",\"*\"]",
        "output": "9",
        "explanation": "((2 + 1) * 3) = 9",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "tokens = [\"4\",\"13\",\"5\",\"/\",\"+\"]",
        "output": "6",
        "explanation": "(4 + (13 / 5)) = 6",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "tokens = [\"10\",\"6\",\"9\",\"3\",\"+\",\"-11\",\"*\",\"/\",\"*\",\"17\",\"+\",\"5\",\"+\"]",
        "output": "22",
        "explanation": "((10 * (6 / ((9 + 3) * -11))) + 17) + 5 = 22",
        "type": "official"
      }
    ],
    "approach": "LIFO Operand Stack: Scan tokens left to right. Push integer operands onto Stack<Integer>. When an operator (+, -, *, /) appears, pop first (right-hand operand) then pop second (left-hand operand), evaluate (second op first) with integer division truncating toward zero, and push the result back onto the stack.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Push Number Operands",
        "description": "If token is not +, -, *, or /, parse Integer.parseInt(token) and push onto stack.",
        "stateSnapshot": "stack.push(Integer.parseInt(token))",
        "highlight": "Push"
      },
      {
        "step": 2,
        "title": "Pop Two Operands in LIFO Order",
        "description": "Pop int first = stack.pop() (right operand) and int second = stack.pop() (left operand).",
        "stateSnapshot": "first = stack.pop(); second = stack.pop();",
        "highlight": "Pop Order"
      },
      {
        "step": 3,
        "title": "Evaluate & Push Intermediate Result",
        "description": "Compute result = second [op] first (division truncates toward zero) and push result back onto stack.",
        "stateSnapshot": "stack.push(result)",
        "highlight": "ALU Eval"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single linear pass over n tokens; each token performs O(1) stack push/pop operations.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "The operand stack holds at most ceil(n / 2) integer operands.",
    "visualizerUrl": "/visualizers/evaluate_reverse_polish_notation_visualizer.html",
    "addedDate": "2026-11-25",
    "keyObservations": [
      "The first popped value is the RIGHT operand (first) and the second popped value is the LEFT operand (second), which is critical for subtraction and division.",
      "Postfix notation eliminates parentheses and operator precedence ambiguity because every operator immediately consumes its two most recent operands."
    ],
    "importantPattern": "LIFO Operand Evaluation Stack",
    "commonMistakes": [
      "Reversing subtraction or division operand order (doing first - second instead of second - first).",
      "Using floor division instead of truncation toward zero for negative integers (e.g., -7 / 3 should be -2, not -3)."
    ],
    "optimalApproach": "Single-Pass LIFO Stack<Integer> Postfix Evaluator",
    "relatedProblems": [
      {
        "number": 20,
        "title": "Valid Parentheses (Balanced Stack)",
        "difficulty": "Easy"
      },
      {
        "number": 155,
        "title": "Min Stack (Dual Stack O(1) Minimum)",
        "difficulty": "Medium"
      },
      {
        "number": 232,
        "title": "Implement Queue using Stacks",
        "difficulty": "Easy"
      },
      {
        "number": 496,
        "title": "Next Greater Element I",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/evaluate-reverse-polish-notation/"
  },
  {
    "id": "daily-temperatures",
    "number": 739,
    "title": "Daily Temperatures",
    "slug": "daily-temperatures",
    "difficulty": "Medium",
    "categories": [
      "Stacks",
      "Arrays"
    ],
    "description": "Given an array of integers temperatures represents the daily temperatures, return an array answer such that answer[i] is the number of days you have to wait after the ith day to get a warmer temperature. If there is no future day for which this is possible, keep answer[i] == 0 instead.",
    "inputFormat": "temperatures = int[]",
    "outputFormat": "int[] (days to wait for a warmer temperature)",
    "constraints": [
      "1 <= temperatures.length <= 10^5",
      "30 <= temperatures[i] <= 100"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "temperatures = [73,74,75,71,69,72,76,73]",
        "output": "[1,1,4,2,1,1,0,0]",
        "explanation": "For day 2 (75), day 6 (76) is the next warmer day (6 - 2 = 4 days wait).",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "temperatures = [30,40,50,60]",
        "output": "[1,1,1,0]",
        "explanation": "Strictly increasing temperatures mean each day waits 1 day except the last.",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "temperatures = [30,60,90]",
        "output": "[1,1,0]",
        "explanation": "Day 0 waits 1 day for 60, day 1 waits 1 day for 90.",
        "type": "official"
      }
    ],
    "approach": "Monotonic Decreasing Stack: Maintain a Stack<Integer> of day indices whose temperatures are monotonically decreasing from bottom to top. As each day i arrives, while temperatures[i] > temperatures[stack.peek()], pop prevIndex and record answer[prevIndex] = i - prevIndex, then push i.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Resolve Colder Waiting Days",
        "description": "While !stack.isEmpty() && temperatures[i] > temperatures[stack.peek()], pop prevIndex and set answer[prevIndex] = i - prevIndex.",
        "stateSnapshot": "answer[prevIndex] = i - prevIndex",
        "highlight": "Monotonic Pop"
      },
      {
        "step": 2,
        "title": "Push Current Day Index",
        "description": "Push current day index i onto the stack to await a warmer future day.",
        "stateSnapshot": "stack.push(i)",
        "highlight": "Push"
      },
      {
        "step": 3,
        "title": "Return Answer Array",
        "description": "Any unresolved indices remaining in the stack automatically retain their default value 0.",
        "stateSnapshot": "return answer",
        "highlight": "Complete"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Amortized linear time: each day index is pushed onto the stack at most once and popped at most once (at most 2n stack operations).",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "The monotonic stack holds up to n day indices in the worst case (strictly decreasing temperatures).",
    "visualizerUrl": "/visualizers/daily_temperatures_monotonic_stack_visualizer.html",
    "addedDate": "2026-11-25",
    "keyObservations": [
      "Storing indices rather than temperatures on the stack allows both temperature lookup (temperatures[stack.peek()]) and exact day-distance calculation (i - prevIndex).",
      "Even though there is a while loop inside a for loop, each index is pushed once and popped at most once, guaranteeing O(n) total runtime."
    ],
    "importantPattern": "Monotonic Decreasing Stack (Next Greater Element)",
    "commonMistakes": [
      "Using >= instead of > when comparing temperatures[i] with temperatures[stack.peek()], which wrongly counts equal temperatures as warmer.",
      "Pushing temperature values instead of array indices, losing the ability to compute (i - prevIndex)."
    ],
    "optimalApproach": "Single-Pass Monotonic Decreasing Stack<Integer> of Indices",
    "relatedProblems": [
      {
        "number": 853,
        "title": "Car Fleet",
        "difficulty": "Medium"
      },
      {
        "number": 496,
        "title": "Next Greater Element I",
        "difficulty": "Easy"
      },
      {
        "number": 239,
        "title": "Sliding Window Maximum",
        "difficulty": "Hard"
      },
      {
        "number": 20,
        "title": "Valid Parentheses (Balanced Stack)",
        "difficulty": "Easy"
      },
      {
        "number": 155,
        "title": "Min Stack (Dual Stack O(1) Minimum)",
        "difficulty": "Medium"
      },
      {
        "number": 150,
        "title": "Evaluate Reverse Polish Notation",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/daily-temperatures/"
  },
  {
    "id": "car-fleet",
    "number": 853,
    "title": "Car Fleet",
    "slug": "car-fleet",
    "difficulty": "Medium",
    "categories": [
      "Stacks",
      "Sorting",
      "Arrays"
    ],
    "description": "There are n cars at given miles away from the starting mile 0, traveling to reach the mile target. A car cannot pass another car, but it can catch up and then travel next to it at the speed of the slower car. Return the number of car fleets that will arrive at the destination.",
    "inputFormat": "target = int, position = int[], speed = int[]",
    "outputFormat": "int (number of car fleets)",
    "constraints": [
      "1 <= n <= 10^5",
      "0 < target <= 10^6",
      "0 <= position[i] < target (all unique)",
      "0 < speed[i] <= 10^6"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "target = 12, position = [10,8,0,5,3], speed = [2,4,1,1,3]",
        "output": "3",
        "explanation": "[10,2] & [8,4] meet at mile 12; [0,1] travels alone; [5,1] & [3,3] meet at mile 6.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "target = 10, position = [3], speed = [3]",
        "output": "1",
        "explanation": "Only one car, so there is 1 fleet.",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "target = 100, position = [0,2,4], speed = [4,2,1]",
        "output": "1",
        "explanation": "All three cars catch up and merge into a single fleet.",
        "type": "official"
      }
    ],
    "approach": "Sort by Position Descending + Monotonic Arrival-Time Stack: Pair each car's [position, speed] and sort descending by position (closest to target first). Compute each car's arrival time (double)(target - pos) / speed. If stack.isEmpty() or time > stack.peek(), the car cannot catch the fleet ahead and forms a new fleet (stack.push(time)); otherwise it merges into the fleet ahead.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Pair & Sort Descending",
        "description": "Build int[n][2] of [position, speed] and sort descending by position (closest to target first).",
        "stateSnapshot": "Arrays.sort(cars, (a, b) -> Integer.compare(b[0], a[0]))",
        "highlight": "Sort"
      },
      {
        "step": 2,
        "title": "Compute Arrival Time",
        "description": "Calculate double time = (double)(target - car[0]) / car[1] for each car from front to back.",
        "stateSnapshot": "time = (double)(target - car[0]) / car[1]",
        "highlight": "Time"
      },
      {
        "step": 3,
        "title": "Monotonic Stack Merge Check",
        "description": "If stack.isEmpty() || time > stack.peek(), push time as a new fleet; otherwise it catches up and merges.",
        "stateSnapshot": "return stack.size()",
        "highlight": "Fleet Stack"
      }
    ],
    "timeComplexity": "O(n log n)",
    "timeComplexityExplanation": "Dominated by sorting n [position, speed] pairs, followed by a single O(n) pass.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Stores the n x 2 pairs array and up to n fleet arrival times in the stack.",
    "visualizerUrl": "/visualizers/car_fleet_monotonic_stack_visualizer.html",
    "addedDate": "2026-11-27",
    "keyObservations": [
      "Because cars cannot pass one another, a trailing car's fate depends only on the fleet directly ahead of it.",
      "Using floating-point double division (target - pos) / speed avoids integer truncation bugs when comparing exact arrival times."
    ],
    "importantPattern": "Position Sort + Monotonic Stack",
    "commonMistakes": [
      "Using integer division instead of (double) when computing arrival time, causing false ties.",
      "Sorting ascending by position instead of descending (front-most car must be processed first)."
    ],
    "optimalApproach": "Descending Position Sort + Monotonic Arrival-Time Stack<Double>",
    "relatedProblems": [
      {
        "number": 739,
        "title": "Daily Temperatures",
        "difficulty": "Medium"
      },
      {
        "number": 496,
        "title": "Next Greater Element I",
        "difficulty": "Easy"
      },
      {
        "number": 155,
        "title": "Min Stack (Dual Stack O(1) Minimum)",
        "difficulty": "Medium"
      },
      {
        "number": 20,
        "title": "Valid Parentheses (Balanced Stack)",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/car-fleet/"
  },
  {
    "id": "nth-fibonacci-number",
    "number": 509,
    "title": "Nth Fibonacci Number",
    "slug": "fibonacci-number",
    "difficulty": "Easy",
    "categories": [
      "Math",
      "Dynamic Programming"
    ],
    "description": "Write a recursive Fibonacci function and analyze/dry-run its complexity, along with memoized DP and O(1)-space no-temporary-variable iterative variants. Given n, compute F(n) where F(0) = 0, F(1) = 1, and F(n) = F(n - 1) + F(n - 2) for n > 1 (or print the first n Fibonacci terms).",
    "inputFormat": "n = int (0 <= n <= 30)",
    "outputFormat": "int (F(n), or first n Fibonacci terms for the series variant)",
    "constraints": [
      "0 <= n <= 30",
      "F(0) = 0, F(1) = 1",
      "DSE 2025 variant: compute/print Fibonacci without using a temporary variable"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "type": "official",
        "input": "n = 2",
        "output": "1",
        "explanation": "F(2) = F(1) + F(0) = 1 + 0 = 1."
      },
      {
        "exampleNumber": 2,
        "type": "official",
        "input": "n = 5",
        "output": "5",
        "explanation": "F(5) = F(4) + F(3) = 3 + 2 = 5 (series: 0, 1, 1, 2, 3)."
      }
    ],
    "flowSteps": [
      {
        "step": 1,
        "title": "Base Cases (n <= 1)",
        "description": "Handle F(0) = 0 and F(1) = 1 immediately without further recursion or loop iterations.",
        "stateSnapshot": "if (n <= 1) return n",
        "highlight": "Base Case"
      },
      {
        "step": 2,
        "title": "Memoized / Rolling Transition",
        "description": "Cache F(n) = fib(n-1) + fib(n-2) in dp[n] to avoid O(2^n) recomputation, or update pair without temp: b = a + b; a = b - a.",
        "stateSnapshot": "dp[n] = fib(n-1) + fib(n-2) | b = a + b; a = b - a",
        "highlight": "Recurrence"
      },
      {
        "step": 3,
        "title": "Return F(n) or Print Series",
        "description": "Return dp[n] (memoized), pair[1] (rolling no-temp), or print each term a in the series loop.",
        "stateSnapshot": "return F(n)",
        "highlight": "Result"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Memoization and no-temp iterative variants compute each Fibonacci state once in O(n) time; pure recursion takes O(2^n) due to overlapping subproblems.",
    "spaceComplexity": "O(1) to O(n)",
    "spaceComplexityExplanation": "Iterative no-temp uses O(1) space; recursion + memoization uses O(n) for the dp array and call stack.",
    "visualizerUrl": "/visualizers/fibonacci_memoization_visualizer.html",
    "addedDate": "2026-11-27",
    "keyObservations": [
      "Pure recursion recomputes overlapping subproblems exponentially in O(2^n) time; adding an int[] dp cache collapses it to O(n).",
      "Without a temporary variable, advancing (a, b) -> (b, a + b) is done in-place via b = a + b; a = b - a.",
      "Also reported in Infosys interviews as: Fibonacci Number (Recursive + Complexity), Fibonacci Series (variants), Nth Fibonacci (DP). Also asked at Accenture and TCS."
    ],
    "importantPattern": "Recursion Tree -> Top-Down Memoization -> O(1) Rolling State",
    "commonMistakes": [
      "Forgetting base cases n == 0 or n == 1, causing infinite recursion or negative array indexing.",
      "Updating a = b; b = a + b without a temp variable (clobbers a before computing a + b); must do b = a + b; a = b - a."
    ],
    "optimalApproach": "Rolling State Without Temp Variable (O(n) time, O(1) space) & Top-Down Memoization (O(n) time, O(n) space)",
    "solutions": [
      {
        "id": "memoization",
        "label": "Recursion + Memoization",
        "badge": "Top-Down DP · O(n)",
        "approach": "Top-down recursive Fibonacci with an int[] dp memoization table initialized to -1 so each subproblem F(k) is solved at most once.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/fibonacci_memoization_visualizer.html"
      },
      {
        "id": "recursive",
        "label": "Pure Recursion",
        "badge": "Baseline · O(2^n)",
        "approach": "Direct recursive definition fib(n - 1) + fib(n - 2) illustrating the binary recursion tree, call stack depth, and overlapping subproblems.",
        "timeComplexity": "O(2^n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/fibonacci_recursive_visualizer.html"
      },
      {
        "id": "pair-no-temp",
        "label": "Nth Term (No Temp Var)",
        "badge": "DSE 2025 · O(1) Space",
        "approach": "Computes F(n) using a fixed 2-element rolling array pair = {0, 1} and in-place arithmetic (pair[1] = pair[0] + pair[1]; pair[0] = pair[1] - pair[0]) without a third variable.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/fibonacci_pair_no_temp_visualizer.html"
      },
      {
        "id": "series-no-temp",
        "label": "Fibonacci Series (No Temp)",
        "badge": "Series Variant · O(1)",
        "approach": "Prints the first n Fibonacci terms using only two scalar variables a = 0, b = 1 updated via b = a + b; a = b - a.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/fibonacci_series_no_temp_visualizer.html"
      }
    ],
    "infosys": {
      "roles": [
        "SP",
        "System Engineer",
        "DSE"
      ],
      "frequency": "Very High",
      "frequencyCount": 15,
      "years": [
        2024,
        2025
      ],
      "dayPlan": 1,
      "sourceCount": 14
    },
    "relatedProblems": [
      {
        "number": 53,
        "title": "Maximum Subarray (Max Inventory Increase)",
        "difficulty": "Medium"
      },
      {
        "number": 121,
        "title": "Best Time to Buy and Sell Stock",
        "difficulty": "Easy"
      },
      {
        "number": 322,
        "title": "Greedy Coin Change (Standard Denominations)",
        "difficulty": "Medium"
      },
      {
        "number": 169,
        "title": "Majority Element",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/fibonacci-number/"
  },
  {
    "id": "best-time-to-buy-and-sell-stock-ii",
    "number": 122,
    "title": "Best Time to Buy and Sell Stock II",
    "slug": "best-time-to-buy-and-sell-stock-ii",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Greedy",
      "Dynamic Programming"
    ],
    "description": "You are given an integer array prices where prices[i] is the price of a given stock on the ith day.\n\nOn each day, you may decide to buy and/or sell the stock. You can only hold at most one share of the stock at any time. However, you can buy it then immediately sell it on the same day.\n\nFind and return the maximum profit you can achieve.",
    "constraints": [
      "1 <= prices.length <= 3 * 10^4",
      "0 <= prices[i] <= 10^4"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "type": "official",
        "input": "prices = [7,1,5,3,6,4]",
        "output": "7",
        "explanation": "Buy on day 2 (price = 1) and sell on day 3 (price = 5), profit = 4. Then buy on day 4 (price = 3) and sell on day 5 (price = 6), profit = 3. Total profit = 4 + 3 = 7."
      },
      {
        "exampleNumber": 2,
        "type": "official",
        "input": "prices = [1,2,3,4,5]",
        "output": "4",
        "explanation": "Buy on day 1 (price = 1) and sell on day 5 (price = 5), profit = 5 - 1 = 4 (equivalent to summing every positive daily uptick: 1 + 1 + 1 + 1 = 4)."
      }
    ],
    "approach": "Sum every positive day-over-day increase (prices[i] - prices[i - 1]) greedily in a single pass, or track two rolling DP states (cash and hold).",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Profit / States",
        "description": "For Greedy: set totalProfit = 0. For DP State Machine: set cash = 0 and hold = -prices[0].",
        "stateSnapshot": "profit = 0 | cash = 0, hold = -prices[0]",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Capture Every Positive Delta",
        "description": "Scan i from 1 to n - 1. Whenever prices[i] > prices[i - 1], add (prices[i] - prices[i - 1]) to totalProfit; or transition cash and hold.",
        "stateSnapshot": "if (prices[i] > prices[i-1]) profit += prices[i] - prices[i-1]",
        "highlight": "Uptick"
      },
      {
        "step": 3,
        "title": "Return Accumulated Profit",
        "description": "After scanning all days, totalProfit (or final cash state) equals the maximum achievable profit.",
        "stateSnapshot": "return totalProfit",
        "highlight": "Result"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single linear scan across the prices array with O(1) work per day.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Uses only scalar accumulators (totalProfit, or cash and hold) without any auxiliary array.",
    "visualizerUrl": "/visualizers/best_time_stock_ii_greedy_visualizer.html",
    "addedDate": "2026-11-28",
    "keyObservations": [
      "Every multi-day rise [a, b, c] where a < b < c telescopes: (c - a) == (b - a) + (c - b), so summing every positive adjacent difference captures the exact peak-minus-valley total.",
      "The 2-state DP (cash = max(cash, hold + prices[i]), hold = max(hold, prevCash - prices[i])) generalizes cleanly to Stock problems with cooldowns or transaction fees."
    ],
    "importantPattern": "Greedy Adjacent Upticks / 2-State DP Machine",
    "commonMistakes": [
      "Trying to explicitly track local valleys and peaks with complex nested while loops when simple positive delta summation gives the exact same result.",
      "Forgetting to save prevCash before updating cash when computing hold in the DP state machine."
    ],
    "optimalApproach": "Greedy Adjacent Uptick Summation",
    "solutions": [
      {
        "id": "greedy-multiple-transactions",
        "label": "Greedy Multiple Transactions",
        "badge": "Optimal · O(n)",
        "approach": "Sum every positive day-over-day increase (prices[i] - prices[i - 1]) in a single linear pass.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/best_time_stock_ii_greedy_visualizer.html"
      },
      {
        "id": "dp-state-machine",
        "label": "DP State Machine (Cash / Hold)",
        "badge": "DP · O(n) / O(1)",
        "approach": "Maintain two states per day — cash (not holding stock) and hold (holding 1 share) — with O(1) rolling transitions.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/best_time_stock_ii_dp_visualizer.html"
      }
    ],
    "infosys": {
      "roles": [
        "SP",
        "DSE"
      ],
      "frequency": "Medium",
      "frequencyCount": 3,
      "years": [
        2024,
        2025
      ],
      "sourceCount": 3
    },
    "relatedProblems": [
      {
        "number": 121,
        "title": "Best Time to Buy and Sell Stock",
        "difficulty": "Easy"
      },
      {
        "number": 53,
        "title": "Maximum Subarray (Max Inventory Increase)",
        "difficulty": "Medium"
      },
      {
        "number": 189,
        "title": "Rotate Array",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/"
  },
  {
    "id": "remove-duplicates-from-sorted-array",
    "number": 26,
    "title": "Remove Duplicates from Sorted Array",
    "slug": "remove-duplicates-from-sorted-array",
    "difficulty": "Easy",
    "categories": [
      "Arrays",
      "Two Pointers"
    ],
    "description": "Given an integer array nums sorted in non-decreasing order, remove the duplicates in-place such that each unique element appears only once. The relative order of the elements should be kept the same.\n\nReturn k, the number of unique elements in nums, after modifying the first k elements of nums in-place.",
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [1, 1, 2]",
        "output": "2, nums = [1, 2, _]",
        "explanation": "Your function should return k = 2, with the first two elements of nums being 1 and 2 respectively.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4]",
        "output": "5, nums = [0, 1, 2, 3, 4, _, _, _, _, _]",
        "explanation": "The 5 unique elements are shifted to the front in sorted order.",
        "type": "official"
      }
    ],
    "constraints": [
      "1 <= nums.length <= 3 * 10^4",
      "-100 <= nums[i] <= 100",
      "nums is sorted in non-decreasing order"
    ],
    "approach": "Optimal Two Pointers (Slow i / Fast j): Keep slow pointer i at the last unique element written (starting at 0). Scan fast pointer j from 1 to n - 1; whenever arr[j] != arr[i], increment i and overwrite arr[i] = arr[j]. Return i + 1 as the new length.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Handle Empty Array Guard",
        "description": "If n == 0, immediately return 0 so i + 1 is never evaluated on an empty array.",
        "stateSnapshot": "if (n == 0) return 0;",
        "highlight": "Guard"
      },
      {
        "step": 2,
        "title": "Initialize Slow & Fast Pointers",
        "description": "Set slow write pointer i = 0 (arr[0] is always unique) and start fast scout pointer j = 1.",
        "stateSnapshot": "i = 0, j = 1",
        "highlight": "Init"
      },
      {
        "step": 3,
        "title": "Copy New Unique Values",
        "description": "When arr[j] != arr[i], increment i++ and copy arr[i] = arr[j] directly in O(1), skipping all duplicates.",
        "stateSnapshot": "if (arr[j] != arr[i]) arr[++i] = arr[j]",
        "highlight": "Write"
      },
      {
        "step": 4,
        "title": "Return Unique Count",
        "description": "After j reaches n, the unique prefix is arr[0 .. i] with length i + 1.",
        "stateSnapshot": "return i + 1",
        "highlight": "Result"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Fast pointer j visits each element once in a single linear pass, and slow pointer i advances at most n - 1 times.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "All writes happen in-place on the input array using only two integer pointers.",
    "visualizerUrl": "/visualizers/remove_duplicates_two_pointers_visualizer.html",
    "addedDate": "2026-11-29",
    "keyObservations": [
      "Because nums is already sorted, any new unique value is guaranteed to differ from arr[i] (the last unique value written).",
      "Using a slow write pointer i avoids all O(n²) left-shifts, writing each unique element directly to its final slot."
    ],
    "importantPattern": "Slow / Fast Two Pointers (In-Place Compaction)",
    "commonMistakes": [
      "Forgetting the n == 0 guard before returning i + 1.",
      "Comparing arr[j] != arr[j - 1] works too, but comparing against arr[i] directly maintains the invariant on the compacted prefix."
    ],
    "optimalApproach": "Two Pointers (Slow i / Fast j) in O(n) Time",
    "solutions": [
      {
        "id": "two-pointers-optimal",
        "label": "Optimized Two Pointers (Slow i / Fast j)",
        "badge": "Optimal · O(n)",
        "approach": "Maintain slow write pointer i = 0 and scan j = 1..n-1; whenever arr[j] != arr[i], advance i++ and write arr[i] = arr[j].",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/remove_duplicates_two_pointers_visualizer.html"
      },
      {
        "id": "brute-force-left-shift",
        "label": "Brute Force (In-Place Left-Shift)",
        "badge": "Brute Force · O(n²)",
        "approach": "Scan from left to right; whenever nums[i] == nums[i - 1], shift the suffix one index left and decrement effective length n.",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/remove_duplicates_bruteforce_visualizer.html"
      }
    ],
    "infosys": {
      "roles": [
        "SP",
        "DSE",
        "System Engineer"
      ],
      "frequency": "High",
      "frequencyCount": 6,
      "years": [
        2024,
        2025
      ],
      "sourceCount": 5
    },
    "relatedProblems": [
      {
        "number": 83,
        "title": "Remove Duplicates from Sorted List",
        "difficulty": "Easy"
      },
      {
        "number": 88,
        "title": "Merge Sorted Array",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/remove-duplicates-from-sorted-array/"
  },
  {
    "id": "string-permutations",
    "number": 2352,
    "title": "String Permutations",
    "slug": "string-permutations",
    "difficulty": "Medium",
    "categories": [
      "Backtracking",
      "Strings",
      "Recursion"
    ],
    "description": "Given a string s (which may contain duplicate characters), generate and print all unique permutations of its characters in lexicographical order.\n\nImplement both a recursive backtracking solution with duplicate pruning and an iterative nextPermutation(char[]) approach.",
    "examples": [
      {
        "exampleNumber": 1,
        "input": "s = \"ABC\"",
        "output": "[\"ABC\", \"ACB\", \"BAC\", \"BCA\", \"CAB\", \"CBA\"]",
        "explanation": "All 3! = 6 permutations in lexicographical order.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "s = \"AAB\"",
        "output": "[\"AAB\", \"ABA\", \"BAA\"]",
        "explanation": "Duplicate permutations are pruned, yielding 3! / 2! = 3 unique permutations.",
        "type": "illustrative"
      }
    ],
    "constraints": [
      "1 <= s.length <= 8",
      "s may contain duplicate characters",
      "Output should be in lexicographical order without duplicates"
    ],
    "approach": "Sort the characters first. In Backtracking, track used[] and skip duplicate siblings via (i > 0 && chars[i] == chars[i - 1] && !used[i - 1]). Alternatively, in nextPermutation(char[]), start from the sorted array and repeatedly advance to the next lexicographical permutation until none remains.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Sort Input Characters",
        "description": "Convert the string to char[] and sort ascending so identical characters sit adjacent and output starts at the smallest permutation.",
        "stateSnapshot": "Arrays.sort(chars)",
        "highlight": "Sort"
      },
      {
        "step": 2,
        "title": "Choose or Advance State",
        "description": "Backtracking picks each unused character while pruning duplicate branches; nextPermutation finds the rightmost ascent pivot i.",
        "stateSnapshot": "used[i] || nextPermutation(chars)",
        "highlight": "Branch"
      },
      {
        "step": 3,
        "title": "Emit Complete Permutation",
        "description": "Record the permutation once current length == n (backtracking) or on each do-while iteration (nextPermutation).",
        "stateSnapshot": "result.add(new String(...))",
        "highlight": "Emit"
      },
      {
        "step": 4,
        "title": "Backtrack or Reverse Suffix",
        "description": "Undo used[i] and pop StringBuilder in recursion, or swap pivot with successor and reverse suffix in nextPermutation.",
        "stateSnapshot": "undo / reverse(i+1..n-1)",
        "highlight": "Restore"
      }
    ],
    "timeComplexity": "O(n · n!)",
    "timeComplexityExplanation": "There are up to n! unique permutations and constructing or outputting each takes O(n) time.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Backtracking uses O(n) call stack, used[], and StringBuilder; iterative nextPermutation uses O(1) extra space beyond the char[] buffer.",
    "visualizerUrl": "/visualizers/string_permutations_backtracking_visualizer.html",
    "addedDate": "2026-11-29",
    "keyObservations": [
      "Sorting the char[] upfront enables both O(1)-check duplicate pruning in backtracking and guarantees lexicographical order in both approaches.",
      "The condition (i > 0 && chars[i] == chars[i - 1] && !used[i - 1]) ensures identical characters at the same recursion level are only used left-to-right."
    ],
    "importantPattern": "Backtracking with Duplicate Pruning & Lexicographic Next Permutation",
    "commonMistakes": [
      "Forgetting to sort chars before applying duplicate pruning or nextPermutation.",
      "Using used[i - 1] instead of !used[i - 1] in duplicate pruning, which still works in some orders but breaks intuitive sibling-pruning."
    ],
    "optimalApproach": "Iterative nextPermutation (O(1) Extra Space) / Backtracking (O(n) Stack)",
    "solutions": [
      {
        "id": "backtracking-recursion",
        "label": "Backtracking Recursion (Sort + Used[])",
        "badge": "Backtracking · O(n · n!)",
        "approach": "Sort characters, build permutations with a StringBuilder and boolean used[] array, and prune duplicate branches using !used[i - 1].",
        "timeComplexity": "O(n · n!)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/string_permutations_backtracking_visualizer.html"
      },
      {
        "id": "next-permutation",
        "label": "Iterative nextPermutation(char[])",
        "badge": "O(1) Space · O(n · n!)",
        "approach": "Sort the char[] ascending and loop with do-while nextPermutation(chars) — pivot scan, successor swap, and suffix reversal.",
        "timeComplexity": "O(n · n!)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/string_permutations_next_perm_visualizer.html"
      }
    ],
    "infosys": {
      "roles": [
        "Power Programmer"
      ],
      "frequency": "Low",
      "frequencyCount": 1,
      "years": [
        2019
      ],
      "sourceCount": 1
    },
    "relatedProblems": [
      {
        "number": 31,
        "title": "Next Permutation",
        "difficulty": "Medium"
      },
      {
        "number": 567,
        "title": "Permutation in String",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": ""
  },
  {
    "id": "rotate-image",
    "number": 48,
    "title": "Rotate Image",
    "slug": "rotate-image",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Matrix",
      "Two Pointers"
    ],
    "description": "You are given an n x n 2D matrix representing an image. Rotate the image by 90 degrees clockwise.\n\nYou have to rotate the image in-place, which means you have to modify the input 2D matrix directly without allocating another 2D matrix (though an O(n²) extra-matrix approach is also shown for comparison).",
    "examples": [
      {
        "exampleNumber": 1,
        "input": "matrix = [[1,2,3],[4,5,6],[7,8,9]]",
        "output": "[[7,4,1],[8,5,2],[9,6,3]]",
        "explanation": "Row 0 [1,2,3] becomes the rightmost column, row 1 becomes the middle column, and row 2 becomes the leftmost column.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "matrix = [[5,1,9,11],[2,4,8,10],[13,3,6,7],[15,14,12,16]]",
        "output": "[[15,13,2,5],[14,3,4,1],[12,6,8,9],[16,7,10,11]]",
        "explanation": "Rotating 90 degrees clockwise maps every (i, j) to (j, n - 1 - i).",
        "type": "official"
      }
    ],
    "constraints": [
      "n == matrix.length == matrix[i].length",
      "1 <= n <= 20",
      "-1000 <= matrix[i][j] <= 1000"
    ],
    "approach": "In-Place Optimal (Transpose + Reverse Rows): First transpose the matrix across its main diagonal by swapping matrix[i][j] with matrix[j][i] for all j > i. Then reverse each row in-place with two pointers (left = 0, right = n - 1).",
    "flowSteps": [
      {
        "step": 1,
        "title": "Transpose Across Main Diagonal",
        "description": "For i = 0..n-1 and j = i+1..n-1, swap matrix[i][j] with matrix[j][i] so (i, j) moves to (j, i).",
        "stateSnapshot": "swap(matrix[i][j], matrix[j][i])",
        "highlight": "Transpose"
      },
      {
        "step": 2,
        "title": "Initialize Row Two-Pointers",
        "description": "For each row i, set left = 0 and right = n - 1.",
        "stateSnapshot": "left = 0, right = n - 1",
        "highlight": "Init"
      },
      {
        "step": 3,
        "title": "Reverse Each Row In-Place",
        "description": "While left < right, swap matrix[i][left] with matrix[i][right] and move inward, mapping (j, i) to (j, n - 1 - i).",
        "stateSnapshot": "swap(matrix[i][left++], matrix[i][right--])",
        "highlight": "Reverse"
      },
      {
        "step": 4,
        "title": "90° Clockwise Complete",
        "description": "All n x n elements now sit at their 90° clockwise rotated positions with O(1) extra space.",
        "stateSnapshot": "matrix rotated 90° CW",
        "highlight": "Result"
      }
    ],
    "timeComplexity": "O(n²)",
    "timeComplexityExplanation": "Transpose performs n(n - 1) / 2 swaps and row reversal performs n * floor(n / 2) swaps, visiting each cell O(1) times.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "In-place Transpose + Reverse uses only scalar loop variables and temp; the extra-matrix approach uses O(n²) auxiliary space.",
    "visualizerUrl": "/visualizers/rotate_matrix_in_place_visualizer.html",
    "addedDate": "2026-11-29",
    "keyObservations": [
      "A 90° clockwise rotation maps (i, j) -> (j, n - 1 - i), which decomposes cleanly into Transpose (i, j) -> (j, i) followed by Row Reversal (j, i) -> (j, n - 1 - i).",
      "In the transpose loop, j must start at i + 1 (upper triangle only); starting at j = 0 would swap every pair twice and leave the matrix unchanged."
    ],
    "importantPattern": "Matrix Transpose + Row Reversal (In-Place 2D Rotation)",
    "commonMistakes": [
      "Looping j from 0 to n - 1 during transpose, which swaps elements twice and undoes the transpose.",
      "Reversing columns instead of rows after transpose (which produces a 90° counter-clockwise rotation instead of clockwise)."
    ],
    "optimalApproach": "In-Place Transpose + Reverse Each Row (O(n²) Time, O(1) Space)",
    "solutions": [
      {
        "id": "in-place-transpose-reverse",
        "label": "In-Place (Transpose + Reverse Rows)",
        "badge": "Optimal · O(n²) / O(1)",
        "approach": "Reflect across the main diagonal (j = i + 1..n - 1) and then reverse each row using left/right two pointers.",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/rotate_matrix_in_place_visualizer.html"
      },
      {
        "id": "extra-matrix",
        "label": "Extra Matrix Coordinate Mapping",
        "badge": "Brute Force · O(n²) / O(n²)",
        "approach": "Allocate a separate rotated[n][n] matrix and copy each cell directly via rotated[j][n - 1 - i] = matrix[i][j].",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(n²)",
        "visualizerUrl": "/visualizers/rotate_matrix_extra_matrix_visualizer.html"
      }
    ],
    "infosys": {
      "roles": [
        "DSE"
      ],
      "frequency": "High",
      "frequencyCount": 6,
      "years": [
        2024,
        2025
      ],
      "sourceCount": 5
    },
    "relatedProblems": [
      {
        "number": 189,
        "title": "Rotate Array",
        "difficulty": "Medium"
      },
      {
        "number": 31,
        "title": "Next Permutation",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/rotate-image/"
  },
  {
    "id": "3sum-closest",
    "number": 16,
    "title": "3Sum Closest",
    "slug": "3sum-closest",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Two Pointers",
      "Sorting"
    ],
    "description": "Given an integer array nums of length n and an integer target, find three integers in nums such that the sum is closest to target.\n\nReturn the sum of the three integers. You may assume that each input would have exactly one solution.",
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [-1, 2, 1, -4], target = 1",
        "output": "2",
        "explanation": "The sum that is closest to the target is 2. (-1 + 2 + 1 = 2).",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [0, 0, 0], target = 1",
        "output": "0",
        "explanation": "The sum that is closest to the target is 0. (0 + 0 + 0 = 0).",
        "type": "official"
      }
    ],
    "constraints": [
      "3 <= nums.length <= 500",
      "-1000 <= nums[i] <= 1000",
      "-10^4 <= target <= 10^4"
    ],
    "approach": "Optimal Sorting + Two Pointers: Sort nums ascending in O(n log n). Initialize closest = nums[0] + nums[1] + nums[2]. For each i from 0 to n - 3, set left = i + 1 and right = n - 1, compute sum = nums[i] + nums[left] + nums[right], update closest when |sum - target| < |closest - target|, return immediately on sum == target, and steer left++ if sum < target or right-- if sum > target.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Sort Array Ascending",
        "description": "Sort nums so moving left++ monotonically increases the triplet sum and moving right-- decreases it.",
        "stateSnapshot": "Arrays.sort(nums)",
        "highlight": "Sort"
      },
      {
        "step": 2,
        "title": "Fix First Element & Two Pointers",
        "description": "For each i in 0..n-3, initialize left = i + 1 and right = n - 1.",
        "stateSnapshot": "left = i + 1, right = n - 1",
        "highlight": "Pointers"
      },
      {
        "step": 3,
        "title": "Update Closest & Steer",
        "description": "Compare |(long)sum - target| against |(long)closest - target|, return early if sum == target, otherwise advance left++ or right--.",
        "stateSnapshot": "sum < target ? left++ : right--",
        "highlight": "Steer"
      },
      {
        "step": 4,
        "title": "Return Closest Sum",
        "description": "After all windows finish, closest holds the triplet sum with minimum distance to target.",
        "stateSnapshot": "return closest",
        "highlight": "Result"
      }
    ],
    "timeComplexity": "O(n²)",
    "timeComplexityExplanation": "Sorting takes O(n log n); for each of the n - 2 outer indices, left and right scan the remaining subarray in O(n).",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Uses only scalar variables (i, left, right, sum, closest) beyond the input array.",
    "visualizerUrl": "/visualizers/3sum_closest_two_pointers_visualizer.html",
    "addedDate": "2026-11-29",
    "keyObservations": [
      "Sorting turns the 3-sum search into n - 2 linear two-pointer squeezes, reducing O(n³) down to O(n²).",
      "Cast (long) sum - target before Math.abs() to prevent 32-bit integer overflow when sum and target have large opposite signs."
    ],
    "importantPattern": "Sort + Fixed Anchor + Converging Two Pointers",
    "commonMistakes": [
      "Initializing closest with Integer.MAX_VALUE instead of nums[0] + nums[1] + nums[2], which can overflow when subtracting a negative target.",
      "Forgetting to return immediately when sum == target (distance 0)."
    ],
    "optimalApproach": "Sorting + Two Pointers in O(n²) Time",
    "solutions": [
      {
        "id": "two-pointers-optimal",
        "label": "Optimal Sorting + Two Pointers",
        "badge": "Optimal · O(n²)",
        "approach": "Sort nums ascending, fix i, and steer left++/right-- toward target while tracking the minimum |sum - target|.",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/3sum_closest_two_pointers_visualizer.html"
      },
      {
        "id": "brute-force-triplets",
        "label": "Brute Force Triplet Scanner",
        "badge": "Brute Force · O(n³)",
        "approach": "Evaluate every distinct triplet (i < j < k) with three nested loops and track the sum minimizing |(long)sum - target|.",
        "timeComplexity": "O(n³)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/3sum_closest_bruteforce_visualizer.html"
      }
    ],
    "infosys": {
      "roles": [
        "Power Programmer"
      ],
      "frequency": "Low",
      "frequencyCount": 1,
      "years": [
        2024
      ],
      "sourceCount": 1
    },
    "relatedProblems": [
      {
        "number": 15,
        "title": "3Sum",
        "difficulty": "Medium"
      },
      {
        "number": 1,
        "title": "Two Sum",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/3sum-closest/"
  },
  {
    "id": "minimum-removals-mountain-array",
    "number": 1671,
    "title": "Minimum Number of Removals to Make Mountain Array",
    "slug": "minimum-removals-mountain-array",
    "difficulty": "Hard",
    "categories": [
      "Arrays",
      "Dynamic Programming",
      "Binary Search"
    ],
    "description": "You may recall that an array arr is a mountain array if and only if:\n- arr.length >= 3\n- There exists some index i (0-indexed) with 0 < i < arr.length - 1 such that:\n  - arr[0] < arr[1] < ... < arr[i - 1] < arr[i]\n  - arr[i] > arr[i + 1] > ... > arr[arr.length - 1]\n\nGiven an integer array nums, return the minimum number of elements to remove to make nums a mountain array.",
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [1, 3, 1]",
        "output": "0",
        "explanation": "The array itself is already a mountain array so we do not need to remove any elements.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [2, 1, 1, 5, 6, 2, 3, 1]",
        "output": "3",
        "explanation": "One solution is to remove the elements at indices 0, 1, and 5, making the array nums = [1, 5, 6, 3, 1].",
        "type": "official"
      }
    ],
    "constraints": [
      "3 <= nums.length <= 1000",
      "1 <= nums[i] <= 10^9",
      "It is guaranteed that you can make a mountain array out of nums."
    ],
    "approach": "A mountain array has a single peak index i where elements strictly increase up to i and strictly decrease after i. Finding the minimum removals is equivalent to finding the longest bitonic subsequence (mountain) and subtracting its length from n. Compute LIS[i] (longest strictly increasing subsequence ending at i from the left) and LDS[i] (longest strictly decreasing subsequence starting at i, i.e., LIS from the right). For every valid peak i with LIS[i] > 1 and LDS[i] > 1, the mountain length is LIS[i] + LDS[i] - 1. Using patience sorting with binary search computes LIS and LDS in O(n log n) time, whereas nested-loop DP computes them in O(n^2) time.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Compute Left LIS",
        "description": "Find LIS[i] = length of longest strictly increasing subsequence ending at index i using binary search on tails (or O(n^2) DP)."
      },
      {
        "step": 2,
        "title": "Compute Right LDS",
        "description": "Traverse from right to left to find LDS[i] = length of longest strictly decreasing subsequence starting at index i."
      },
      {
        "step": 3,
        "title": "Evaluate Valid Peaks",
        "description": "For each index i where LIS[i] > 1 and LDS[i] > 1, track maxMountain = max(maxMountain, LIS[i] + LDS[i] - 1)."
      },
      {
        "step": 4,
        "title": "Return Minimum Removals",
        "description": "Return n - maxMountain as the minimum number of elements to remove."
      }
    ],
    "timeComplexity": "O(n log n)",
    "timeComplexityExplanation": "Computing LIS from the left and LDS from the right using patience sorting with binary search takes O(n log n) time each, followed by an O(n) peak scan.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Arrays for LIS, LDS, and the binary-search tails buffer each use O(n) space.",
    "visualizerUrl": "/visualizers/mountain_array_binary_search_visualizer.html",
    "solutions": [
      {
        "id": "binary-search-lis",
        "label": "Binary Search + LIS/LDS (Patience Sorting)",
        "badge": "Optimal",
        "timeComplexity": "O(n log n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/mountain_array_binary_search_visualizer.html",
        "approach": "Uses patience sorting with binary search to compute LIS[i] from left and LDS[i] from right in O(n log n) time, then maximizes LIS[i] + LDS[i] - 1 over valid peaks."
      },
      {
        "id": "dp-lis-lds",
        "label": "Dynamic Programming (LIS + LDS)",
        "badge": "DP O(n²)",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/mountain_array_dp_visualizer.html",
        "approach": "Classic bottom-up DP computing LIS[i] and LDS[i] via nested loops in O(n²) time, then finding the longest valid mountain peak."
      }
    ],
    "infosys": {
      "roles": [
        "SP"
      ],
      "years": [
        2024,
        2025,
        2026
      ],
      "frequency": "High",
      "sourceCount": 3
    },
    "addedDate": "2026-11-30",
    "keyObservations": [
      "Minimizing removals is equivalent to maximizing the length of a valid mountain subsequence.",
      "A peak index i is only valid if BOTH LIS[i] > 1 and LDS[i] > 1 (monotonic arrays are not mountains)."
    ],
    "importantPattern": "Bidirectional LIS (Bitonic Subsequence): combine prefix LIS and suffix LDS at every candidate peak.",
    "commonMistakes": [
      "Allowing peaks where LIS[i] == 1 or LDS[i] == 1, which produces a strictly increasing or strictly decreasing array instead of a mountain.",
      "Forgetting to subtract 1 from LIS[i] + LDS[i] because the peak element i is counted in both subsequences."
    ],
    "optimalApproach": "Compute LIS[i] and LDS[i] with binary-search patience sorting in O(n log n) time and O(n) space, then return n - max(LIS[i] + LDS[i] - 1) over all i with LIS[i] > 1 and LDS[i] > 1.",
    "relatedProblems": [
      {
        "number": 53,
        "title": "Maximum Subarray",
        "difficulty": "Medium"
      },
      {
        "number": 189,
        "title": "Rotate Array",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/minimum-number-of-removals-to-make-mountain-array/"
  },
  {
    "id": "minimum-adjacent-swaps-separate-evens-odds",
    "number": 9001,
    "title": "Minimum Adjacent Swaps to Separate Evens and Odds",
    "slug": "minimum-adjacent-swaps-separate-evens-odds",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Two Pointers",
      "Greedy"
    ],
    "description": "Given an integer array arr of length n, find the minimum number of adjacent swaps required to group all even numbers together and all odd numbers together. Either final grouping is valid: Evens First ([EVEN ... EVEN | ODD ... ODD]) or Odds First ([ODD ... ODD | EVEN ... EVEN]).",
    "examples": [
      {
        "exampleNumber": 1,
        "input": "arr = [1, 2, 3, 4, 5, 6]",
        "output": "3",
        "explanation": "Evens-First requires 6 adjacent swaps, while Odds-First requires 3 adjacent swaps. Minimum is min(6, 3) = 3.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "arr = [2, 4, 1, 6, 3]",
        "output": "1",
        "explanation": "Evens-First requires 1 adjacent swap (move 6 past 1), while Odds-First requires 5. Minimum is min(1, 5) = 1.",
        "type": "official"
      }
    ],
    "constraints": [
      "1 <= n <= 10^5",
      "-10^9 <= arr[i] <= 10^9"
    ],
    "approach": "With adjacent swaps only, every swap changes the relative order of exactly one adjacent pair, and elements of the same parity never need to cross. Thus, the minimum adjacent swaps for Evens-First equals the number of (ODD before EVEN) pairs, and for Odds-First equals the number of (EVEN before ODD) pairs. In this brute-force approach, iterate i from 0 to n - 1 and scan all earlier indices j < i to count wrong-order parity pairs for both arrangements, then return Math.min(evensFirst, oddsFirst).",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Two Counters",
        "description": "Set long evensFirst = 0 and long oddsFirst = 0."
      },
      {
        "step": 2,
        "title": "Count Crossings for Evens-First",
        "description": "When arr[i] % 2 == 0, scan j = 0 .. i - 1 and increment evensFirst for every earlier odd (arr[j] % 2 != 0)."
      },
      {
        "step": 3,
        "title": "Count Crossings for Odds-First",
        "description": "When arr[i] is odd, scan j = 0 .. i - 1 and increment oddsFirst for every earlier even (arr[j] % 2 == 0)."
      },
      {
        "step": 4,
        "title": "Return Minimum",
        "description": "Output Math.min(evensFirst, oddsFirst) as the minimum adjacent swaps."
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single linear pass computing displacement i - targetIndex in O(1) per element without nested loops.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Uses only 5 scalar variables (evensFirst, oddsFirst, evenIndex, oddIndex, value) without even allocating an array.",
    "visualizerUrl": "/visualizers/minimum_adjacent_swaps_separate_evens_odds_optimized_visualizer.html",
    "solutions": [
      {
        "id": "optimized-single-pass",
        "label": "Optimized Single-Pass (Misplaced Positions O(n))",
        "badge": "Optimal",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/minimum_adjacent_swaps_separate_evens_odds_optimized_visualizer.html",
        "approach": "Stream elements in one pass while tracking next open evenIndex and oddIndex. Add i - evenIndex for evens and i - oddIndex for odds, then return Math.min(evensFirst, oddsFirst)."
      },
      {
        "id": "brute-force-crossings",
        "label": "Brute Force (Count Crossings O(n²))",
        "badge": "Brute Force",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/minimum_adjacent_swaps_separate_evens_odds_brute_force_visualizer.html",
        "approach": "For each element arr[i], scan all earlier indices j < i to count (ODD before EVEN) pairs for Evens-First and (EVEN before ODD) pairs for Odds-First, then take Math.min(evensFirst, oddsFirst)."
      },
      {
        "id": "evens-first-single-pass",
        "label": "Evens First, Odds Second (O(n))",
        "badge": "Variation 1",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/minimum_adjacent_swaps_evens_first_visualizer.html",
        "approach": "Fixed [EVENS | ODDS] order: stream elements in O(1) space and add i - nextEvenPosition whenever an even number is read."
      },
      {
        "id": "odds-first-single-pass",
        "label": "Odds First, Evens Second (O(n))",
        "badge": "Variation 2",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/minimum_adjacent_swaps_odds_first_visualizer.html",
        "approach": "Fixed [ODDS | EVENS] order: stream elements in O(1) space and add i - nextOddPosition whenever an odd number is read."
      }
    ],
    "infosys": {
      "years": [
        2023,
        2024,
        2025
      ],
      "frequency": "High",
      "sourceCount": 3
    },
    "addedDate": "2026-11-30",
    "keyObservations": [
      "Elements of the same parity never need to cross each other in an optimal sequence of adjacent swaps.",
      "Using arr[j] % 2 != 0 instead of == 1 handles negative odd integers properly in Java."
    ],
    "importantPattern": "Inversion / Crossing Counting by Parity: minimum adjacent swaps to partition equals the count of out-of-order parity pairs.",
    "commonMistakes": [
      "Checking only one target arrangement (e.g., Evens-First) instead of taking min(evensFirst, oddsFirst).",
      "Using arr[j] % 2 == 1 which fails for negative odd numbers in Java."
    ],
    "optimalApproach": "Track running counts of oddsSeen and evensSeen in a single O(n) pass instead of scanning j < i in an inner loop.",
    "relatedProblems": [
      {
        "number": 189,
        "title": "Rotate Array",
        "difficulty": "Medium"
      },
      {
        "number": 53,
        "title": "Maximum Subarray",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://github.com/srohan-0912/InfosysDSE-SP-Coding/blob/main/adjacentSwap.java"
  },
  {
    "id": "maximum-sum-subarray-at-most-k-distinct-elements",
    "number": 9002,
    "title": "Maximum Sum Subarray with At Most K Distinct Elements",
    "slug": "maximum-sum-subarray-at-most-k-distinct-elements",
    "difficulty": "Medium",
    "categories": [
      "Sliding Window",
      "Hashing",
      "Arrays"
    ],
    "description": "Given an integer array nums of length n (which may include negative values) and an integer k, find the maximum sum of a contiguous subarray containing at most k distinct values. The empty subarray is allowed, so the answer can never be less than 0.",
    "inputFormat": "nums = int[], k = int",
    "outputFormat": "long (maximum valid subarray sum >= 0)",
    "constraints": [
      "1 <= nums.length <= 10^5",
      "0 <= k <= nums.length",
      "nums[i] may be negative, zero, or positive"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [4, -1, 4, 2, -3, 2], k = 2",
        "output": "7",
        "explanation": "Subarray [4, -1, 4] has 2 distinct values ({4, -1}) and sum 7.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [-3, -1, -4, -2], k = 2",
        "output": "0",
        "explanation": "All elements are negative and empty subarray is allowed, so maximum sum is 0.",
        "type": "illustrative"
      }
    ],
    "approach": "Brute Force + HashMap Frequency Tracking: Initialize long best = 0 (representing the empty subarray). For each starting index start from 0 to n - 1, create a fresh HashMap<Integer, Integer> freq and set long sum = 0. Expand end from start to n - 1: increment freq[nums[end]], add nums[end] to sum, and whenever freq.size() <= k, update best = Math.max(best, sum).",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Empty-Subarray Floor",
        "description": "Set long best = 0 so arrays with all negative values cleanly return 0.",
        "stateSnapshot": "long best = 0;",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Fix Start & Reset Map/Sum",
        "description": "For each start in 0..n-1, allocate a fresh HashMap freq and reset running sum = 0.",
        "stateSnapshot": "freq = new HashMap<>(); sum = 0;",
        "highlight": "Reset"
      },
      {
        "step": 3,
        "title": "Expand End & Track Distincts",
        "description": "For end in start..n-1, update freq[nums[end]] and sum += nums[end]; if freq.size() <= k, update best = Math.max(best, sum).",
        "stateSnapshot": "if (freq.size() <= k) best = Math.max(best, sum);",
        "highlight": "Evaluate"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Amortized O(n): right and left each advance at most n times, and each prefix index enters and leaves the monotonic deque at most once.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Stores prefixSum[n + 1], minPrefixIndices deque, and HashMap<Integer, Integer> freq.",
    "visualizerUrl": "/visualizers/maximum_sum_subarray_at_most_k_distinct_sliding_window_deque_visualizer.html",
    "addedDate": "2026-11-30",
    "solutions": [
      {
        "id": "sliding-window-prefix-deque",
        "label": "Sliding Window + Prefix-Sum Deque",
        "badge": "Optimal · O(n)",
        "approach": "Maintain a sliding window [left..right] with freq.size() <= k and a monotonic increasing deque of valid prefixSum start indices so P[right+1] - P[peekFirst()] finds the best subarray ending at right in O(1) amortized time.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/maximum_sum_subarray_at_most_k_distinct_sliding_window_deque_visualizer.html"
      },
      {
        "id": "sliding-window-non-negative",
        "label": "Sliding Window (Non-Negative Arrays)",
        "badge": "O(n) / O(k) Space",
        "approach": "When all elements are >= 0, maintain a running windowSum and HashMap freq, shrinking left while freq.size() > k and updating best = Math.max(best, windowSum).",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(k)",
        "visualizerUrl": "/visualizers/maximum_sum_subarray_at_most_k_distinct_non_negative_visualizer.html"
      },
      {
        "id": "sliding-window-prefix-min-deque-q13",
        "label": "Sliding Window + Prefix-Min Deque (Q13 3D Edition)",
        "badge": "Optimal · O(n)",
        "approach": "Track distinct counts inside [left..right] with a HashMap while maintaining a monotonic increasing deque of valid prefix indices so best = Math.max(best, pref[right + 1] - pref[dq.peekFirst()]) handles negative numbers in O(n) total time.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/max_sum_at_most_k_distinct_prefix_deque_visualizer.html"
      },
      {
        "id": "brute-force-hashmap",
        "label": "Brute Force + HashMap (Handles Negatives)",
        "badge": "Brute Force · O(n²)",
        "approach": "Fix every start index, scan end = start..n-1 with a HashMap<Integer, Integer> freq and running sum, and update best = Math.max(best, sum) whenever freq.size() <= k.",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/maximum_sum_subarray_at_most_k_distinct_bruteforce_visualizer.html"
      }
    ],
    "infosys": {
      "frequency": "High",
      "frequencyCount": 5,
      "years": [
        2025,
        2026
      ],
      "sourceCount": 4
    },
    "keyObservations": [
      "Because negative values can appear inside a valid subarray (e.g. [4, -1, 4] = 7), a naive sliding window that only checks positive sums cannot be applied without prefix-minimum tracking.",
      "Initializing best = 0 handles the empty-subarray rule automatically."
    ],
    "importantPattern": "Distinct-Constrained Subarray Sum with Negative Values",
    "commonMistakes": [
      "Using int instead of long for running sum and best, risking 32-bit overflow.",
      "Returning negative sums when the empty subarray (sum = 0) is allowed."
    ],
    "optimalApproach": "Sliding Window + Prefix Minimum / Monotonic Deque (O(n)) or Brute Force + HashMap (O(n²))",
    "relatedProblems": [
      {
        "number": 3,
        "title": "Longest Substring Without Repeating Characters",
        "difficulty": "Medium"
      },
      {
        "number": 340,
        "title": "Longest Substring with At Most K Distinct Characters",
        "difficulty": "Medium"
      },
      {
        "number": 53,
        "title": "Maximum Subarray (Max Inventory Increase)",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://github.com/srohan-0912/InfosysDSE-SP-Coding/blob/main/maxGoodSubarray.java"
  },
  {
    "id": "max-length-subarray-equal-zeros-ones-k-flips",
    "number": 9003,
    "title": "Max Length Subarray with Equal Zeros and Ones after K Flips",
    "slug": "max-length-subarray-equal-zeros-ones-k-flips",
    "difficulty": "Medium",
    "categories": [
      "Sliding Window",
      "Prefix Sum",
      "Segment Tree",
      "Arrays"
    ],
    "description": "Given a binary array nums of length n and an integer k, find the maximum length of a contiguous subarray that can be made to contain equal numbers of 0s and 1s after performing at most k flips (where a single flip changes 0 -> 1 or 1 -> 0).",
    "inputFormat": "nums = int[] (binary), k = int",
    "outputFormat": "int (maximum balanced subarray length)",
    "constraints": [
      "1 <= nums.length <= 10^5",
      "nums[i] is either 0 or 1",
      "0 <= k <= nums.length"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [0, 0, 1, 1, 1, 0], k = 1",
        "output": "6",
        "explanation": "The entire array already has three 0s and three 1s (balance = 0), so length 6 is achieved with 0 flips.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [1, 1, 1, 0, 1], k = 1",
        "output": "4",
        "explanation": "Subarray [1, 1, 0, 1] (indices 1..4) has 3 ones and 1 zero (balance = +2). Flipping one 1 -> 0 yields 2 ones and 2 zeros.",
        "type": "illustrative"
      }
    ],
    "approach": "Convert 1 -> +1 and 0 -> -1 to form prefix[0..n]. A subarray [j..i-1] can be equalized in <= k flips iff its length (i - j) is even (same parity for i and j) and |prefix[i] - prefix[j]| <= 2k. Maintain two SegmentTrees (evenTree and oddTree) storing the earliest index j for each compressed prefix value (prefix[j] + n) and query [prefix[i] - 2k + n, prefix[i] + 2k + n] in O(log n) per step.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Build Prefix Balance Array",
        "description": "Map 1 -> +1 and 0 -> -1 into prefix[0..n] with offset = n.",
        "stateSnapshot": "prefix[i + 1] = prefix[i] + (nums[i] == 1 ? 1 : -1);",
        "highlight": "Prefix"
      },
      {
        "step": 2,
        "title": "Query Same-Parity Segment Tree",
        "description": "Select evenTree or oddTree matching i % 2 and query compressed range [prefix[i] - 2k + offset, prefix[i] + 2k + offset] for earliest index j.",
        "stateSnapshot": "int earliest = tree.query(left, right);",
        "highlight": "Query"
      },
      {
        "step": 3,
        "title": "Update Longest & Insert Index",
        "description": "If earliest != INF, update longest = Math.max(longest, i - earliest), then update tree with (prefix[i] + offset, i).",
        "stateSnapshot": "tree.update(prefix[i] + offset, i);",
        "highlight": "Update"
      }
    ],
    "timeComplexity": "O(n log n)",
    "timeComplexityExplanation": "Builds prefix sums in O(n) and runs n iterations, each doing one O(log n) SegmentTree range query and one O(log n) point update.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Stores prefix[n + 1] and two SegmentTrees over 2n + 1 compressed prefix values.",
    "visualizerUrl": "/visualizers/equal_0s_1s_subarray_segment_tree_visualizer.html",
    "addedDate": "2026-11-30",
    "solutions": [
      {
        "id": "prefix-parity-segment-tree",
        "label": "Prefix Sums + Parity Segment Trees",
        "badge": "Optimal · O(n log n)",
        "approach": "Use evenTree and oddTree segment trees over compressed prefix sums to find the earliest same-parity index j with |prefix[i] - prefix[j]| <= 2k in O(log n) time.",
        "timeComplexity": "O(n log n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/equal_0s_1s_subarray_segment_tree_visualizer.html"
      },
      {
        "id": "brute-force-balance",
        "label": "Brute Force Balance Search",
        "badge": "Brute Force · O(n²)",
        "approach": "For each start, scan end = start..n-1 tracking balance = ones - zeros; whenever length % 2 == 0 and |balance| <= 2k, update longest.",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/equal_0s_1s_subarray_bruteforce_visualizer.html"
      }
    ],
    "infosys": {
      "roles": [
        "SP"
      ],
      "frequency": "Low",
      "frequencyCount": 1,
      "years": [
        2026
      ],
      "sourceCount": 1
    },
    "keyObservations": [
      "Flipping one 0 <-> 1 changes balance = ones - zeros by ±2, so at most k flips can equalize a subarray iff length is even and |balance| <= 2k.",
      "Splitting into evenTree and oddTree guarantees i and j have the same parity so (i - j) is always even."
    ],
    "importantPattern": "Parity-Split Segment Tree over Prefix Sums",
    "commonMistakes": [
      "Forgetting the even-length requirement (odd-length subarrays can never have equal 0s and 1s).",
      "Forgetting to clamp [prefix[i] - 2k, prefix[i] + 2k] to [-n, n] before offsetting into the segment tree."
    ],
    "optimalApproach": "Parity Segment Trees (evenTree / oddTree) over Prefix Sums in O(n log n)",
    "relatedProblems": [
      {
        "number": 1004,
        "title": "Max Consecutive Ones III",
        "difficulty": "Medium"
      },
      {
        "number": 930,
        "title": "Binary Subarrays With Sum",
        "difficulty": "Medium"
      },
      {
        "number": 560,
        "title": "Subarray Sum Equals K",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/max-consecutive-ones-iii/"
  },
  {
    "id": "longest-uniform-subarray-k-flips",
    "number": 9004,
    "title": "Longest Uniform Subarray (All 0s or All 1s With ≤ K Flips)",
    "slug": "longest-uniform-subarray-k-flips",
    "difficulty": "Medium",
    "categories": [
      "Sliding Window",
      "Two Pointers",
      "Arrays"
    ],
    "description": "Given a binary array nums of length n and an integer k, you may flip at most k bits (0 -> 1 or 1 -> 0). Return the length of the longest contiguous subarray that can be made uniform (either all 1s or all 0s).",
    "inputFormat": "nums = [int], k = int",
    "outputFormat": "int (maximum uniform subarray length)",
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [0, 0, 1, 1, 1, 0], k = 1",
        "output": "4",
        "explanation": "Make all 1s: [0, 1, 1, 1] has length 4 by flipping one 0. Make all 0s: [0, 0, 1] has length 3. Max = 4.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [0, 0, 1, 0, 0, 1, 1], k = 1",
        "output": "5",
        "explanation": "Make all 0s: [0, 0, 1, 0, 0] has length 5 by flipping the 1 at index 2.",
        "type": "illustrative"
      }
    ],
    "constraints": [
      "1 <= nums.length <= 10^5",
      "nums[i] is either 0 or 1",
      "0 <= k <= nums.length"
    ],
    "approach": "Run a reusable longestWithAtMostK(nums, k, valueToCount) sliding window twice—once counting 0s to make all 1s, once counting 1s to make all 0s—and return Math.max(makeAllOnes, makeAllZeros).",
    "flowSteps": [
      {
        "step": 1,
        "title": "Run Pass 1 (Make All 1s)",
        "description": "Call longestWithAtMostK(nums, k, 0) to find the longest window with at most k zeros.",
        "stateSnapshot": "int makeAllOnes = longestWithAtMostK(nums, k, 0);",
        "highlight": "Pass 1"
      },
      {
        "step": 2,
        "title": "Run Pass 2 (Make All 0s)",
        "description": "Call longestWithAtMostK(nums, k, 1) to find the longest window with at most k ones.",
        "stateSnapshot": "int makeAllZeros = longestWithAtMostK(nums, k, 1);",
        "highlight": "Pass 2"
      },
      {
        "step": 3,
        "title": "Return Maximum Uniform Length",
        "description": "Take Math.max(makeAllOnes, makeAllZeros) across both sliding window passes.",
        "stateSnapshot": "return Math.max(makeAllOnes, makeAllZeros);",
        "highlight": "Max"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Two linear sliding-window passes; left and right each advance at most n steps per pass.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Uses only constant scalar variables (left, right, count, longest).",
    "visualizerUrl": "/visualizers/longest_uniform_subarray_k_flips_visualizer.html",
    "addedDate": "2026-11-30",
    "solutions": [
      {
        "id": "dual-pass-sliding-window",
        "label": "Dual-Pass Sliding Window (0s & 1s)",
        "badge": "Optimal · O(n)",
        "approach": "Run a reusable longestWithAtMostK(nums, k, valueToCount) sliding window twice—once counting 0s to make all 1s, once counting 1s to make all 0s—and return the maximum.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/longest_uniform_subarray_k_flips_visualizer.html"
      }
    ],
    "keyObservations": [
      "A uniform subarray is either all 1s (at most k zeros) or all 0s (at most k ones).",
      "Parameterizing valueToCount lets one O(n) sliding window helper solve both cases cleanly."
    ],
    "importantPattern": "Dual-Pass Sliding Window",
    "commonMistakes": [
      "Only checking all 1s (like standard Max Consecutive Ones III) and missing cases where flipping 1s to 0s yields a longer uniform subarray."
    ],
    "optimalApproach": "Dual-Pass Sliding Window over valueToCount in {0, 1} in O(n) time and O(1) space",
    "relatedProblems": [
      {
        "number": 1004,
        "title": "Max Consecutive Ones III",
        "difficulty": "Medium"
      },
      {
        "number": 9003,
        "title": "Max Length Subarray with Equal Zeros and Ones after K Flips",
        "difficulty": "Medium"
      },
      {
        "number": 424,
        "title": "Longest Repeating Character Replacement",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/maximize-the-confusion-of-an-exam/"
  },
  {
    "id": "maximum-sum-subarray-of-size-k",
    "number": 9005,
    "title": "Maximum Sum Subarray of Size K",
    "slug": "maximum-sum-subarray-of-size-k",
    "difficulty": "Easy",
    "categories": [
      "Sliding Window",
      "Arrays"
    ],
    "description": "Given an integer array nums of length n and an integer k, find the maximum sum of any contiguous subarray of exact size k.",
    "inputFormat": "nums = [int], k = int",
    "outputFormat": "long (maximum sum of a k-sized subarray)",
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [2, 1, 5, 1, 3, 2], k = 3",
        "output": "9",
        "explanation": "Subarray [5, 1, 3] has the maximum sum of 9.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [-5, -2, -8, -1, -4], k = 2",
        "output": "-5",
        "explanation": "Subarray [-1, -4] has the maximum sum of -5.",
        "type": "illustrative"
      }
    ],
    "constraints": [
      "1 <= nums.length <= 10^5",
      "-10^9 <= nums[i] <= 10^9",
      "1 <= k <= nums.length"
    ],
    "approach": "Compute the sum of the first k elements [0..k-1], then slide the window right from k to n - 1, adding nums[right] and subtracting nums[right - k] in O(1) time per step.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Compute First Window Sum",
        "description": "Sum the first k elements [0..k-1] into windowSum and initialize maxSum = windowSum.",
        "stateSnapshot": "for (int i = 0; i < k; i++) windowSum += nums[i];",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Slide Window in O(1)",
        "description": "For right = k..n-1, add entering element nums[right] and subtract leaving element nums[right - k].",
        "stateSnapshot": "windowSum += nums[right]; windowSum -= nums[right - k];",
        "highlight": "Slide"
      },
      {
        "step": 3,
        "title": "Track Maximum Window Sum",
        "description": "Update maxSum = Math.max(maxSum, windowSum) at each window position.",
        "stateSnapshot": "maxSum = Math.max(maxSum, windowSum);",
        "highlight": "Max"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Builds the initial window in O(k) and slides across the remaining n - k elements in O(1) per step.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Uses only constant scalar variables (windowSum, maxSum, right).",
    "visualizerUrl": "/visualizers/max_sum_subarray_size_k_sliding_window_visualizer.html",
    "addedDate": "2026-11-30",
    "solutions": [
      {
        "id": "fixed-sliding-window",
        "label": "Fixed-Size Sliding Window",
        "badge": "Optimal · O(n)",
        "approach": "Compute the sum of the first k elements, then slide right from k to n-1 updating windowSum += nums[right] - nums[right - k] in O(1) time.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/max_sum_subarray_size_k_sliding_window_visualizer.html"
      },
      {
        "id": "brute-force-window",
        "label": "Brute Force Window Scan",
        "badge": "Brute Force · O(nk)",
        "approach": "For each start from 0 to n - k, sum all k elements from start to start + k - 1 and update maxSum.",
        "timeComplexity": "O(nk)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/max_sum_subarray_size_k_bruteforce_visualizer.html"
      }
    ],
    "infosys": {
      "roles": [
        "DSE"
      ],
      "frequency": "Low",
      "frequencyCount": 1,
      "years": [],
      "sourceCount": 1
    },
    "keyObservations": [
      "Adjacent windows of size k share k - 1 elements, so only the entering and leaving elements change the sum.",
      "Use 64-bit long for windowSum and maxSum (and Long.MIN_VALUE in brute force) to handle large values and all-negative arrays."
    ],
    "importantPattern": "Fixed-Size Sliding Window",
    "commonMistakes": [
      "Initializing maxSum to 0 instead of the first windowSum or Long.MIN_VALUE, which fails when all elements are negative.",
      "Forgetting to guard against invalid k <= 0 or k > n."
    ],
    "optimalApproach": "Fixed-Size Sliding Window (+nums[right] - nums[right - k]) in O(n) time and O(1) space",
    "relatedProblems": [
      {
        "number": 239,
        "title": "Sliding Window Maximum",
        "difficulty": "Hard"
      },
      {
        "number": 9002,
        "title": "Maximum Sum Subarray with At Most K Distinct Elements",
        "difficulty": "Medium"
      },
      {
        "number": 560,
        "title": "Subarray Sum Equals K",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/maximum-average-subarray-i/"
  },
  {
    "id": "find-one-subarray-sum-equals-k",
    "number": 9006,
    "title": "Find One Subarray with Given Sum (Nonnegative)",
    "slug": "find-one-subarray-sum-equals-k",
    "difficulty": "Medium",
    "categories": [
      "Sliding Window",
      "Two Pointers",
      "Arrays"
    ],
    "description": "Given an integer array arr of size n where every element is nonnegative (arr[i] >= 0) and a target sum K, find one contiguous subarray arr[left..right] whose sum equals K. Print the 0-based indices of the first match encountered or 'No subarray found'.",
    "inputFormat": "arr = [int] (arr[i] >= 0), k = long",
    "outputFormat": "String ('Found from index left to right' or 'No subarray found')",
    "examples": [
      {
        "exampleNumber": 1,
        "input": "arr = [1, 4, 20, 3, 10, 5], k = 33",
        "output": "Found from index 2 to 4",
        "explanation": "Subarray [20, 3, 10] sums to 33.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "arr = [2, 6, 3, 8], k = 10",
        "output": "No subarray found",
        "explanation": "No contiguous subarray has sum equal to 10.",
        "type": "illustrative"
      }
    ],
    "constraints": [
      "1 <= n <= 10^6",
      "0 <= arr[i] <= 10^9",
      "0 <= k <= 10^15"
    ],
    "approach": "Maintain a variable-size two-pointer sliding window [left..right]. Expand right adding arr[right] to sum; while left <= right and sum > k, subtract arr[left] and advance left. If sum == k, print the indices and break.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Expand Right Pointer",
        "description": "Add arr[right] to running window sum.",
        "stateSnapshot": "sum += arr[right];",
        "highlight": "Expand"
      },
      {
        "step": 2,
        "title": "Shrink While Sum Exceeds K",
        "description": "While left <= right and sum > k, subtract arr[left] and increment left.",
        "stateSnapshot": "while (left <= right && sum > k) { sum -= arr[left]; left++; }",
        "highlight": "Shrink"
      },
      {
        "step": 3,
        "title": "Check Exact Target Match",
        "description": "If sum == k, print indices [left..right] and terminate early.",
        "stateSnapshot": "if (sum == k) { found = true; break; }",
        "highlight": "Match"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Both left and right pointers move monotonically from 0 to n - 1, visiting each element at most twice.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Uses only constant scalar variables (left, right, sum, found).",
    "visualizerUrl": "/visualizers/find_one_subarray_sum_k_sliding_window_visualizer.html",
    "addedDate": "2026-11-30",
    "solutions": [
      {
        "id": "two-pointer-sliding-window",
        "label": "Sliding Window (Nonnegative Only)",
        "badge": "Optimal · O(n)",
        "approach": "Expand right to add arr[right] and shrink left while sum > k. Monotonicity holds because arr[i] >= 0.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/find_one_subarray_sum_k_sliding_window_visualizer.html"
      }
    ],
    "keyObservations": [
      "Because all elements are nonnegative, expanding right never decreases sum and advancing left never increases sum.",
      "This sliding window breaks if negative numbers are allowed; use Prefix Sum + HashMap for general integer arrays."
    ],
    "importantPattern": "Variable-Size Sliding Window (Monotonic Nonnegative Sum)",
    "commonMistakes": [
      "Applying this two-pointer sliding window to arrays with negative numbers.",
      "Forgetting to guard against empty-window matches when K = 0."
    ],
    "optimalApproach": "Variable-Size Two-Pointer Sliding Window in O(n) time and O(1) space",
    "relatedProblems": [
      {
        "number": 560,
        "title": "Subarray Sum Equals K",
        "difficulty": "Medium"
      },
      {
        "number": 325,
        "title": "Maximum Size Subarray Sum Equals K",
        "difficulty": "Medium"
      },
      {
        "number": 9005,
        "title": "Maximum Sum Subarray of Size K",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/subarray-sum-equals-k/"
  },
  {
    "id": "swap-two-arrays",
    "number": 9007,
    "title": "Swap Contents / References of Two Arrays",
    "slug": "swap-two-arrays",
    "difficulty": "Easy",
    "categories": [
      "Arrays",
      "Fundamentals"
    ],
    "description": "Swap two integer arrays either by exchanging their Stack references in O(1) time (supporting unequal lengths n != m without copying elements) or by swapping their Heap contents element-by-element in O(n) time and O(1) auxiliary space.",
    "inputFormat": "a = [int], b = [int]",
    "outputFormat": "Printed swapped arrays a and b",
    "examples": [
      {
        "exampleNumber": 1,
        "input": "a = [1, 2, 3], b = [4, 5]",
        "output": "Array A: [4, 5], Array B: [1, 2, 3]",
        "explanation": "Reference swap re-binds a and b in O(1) time even when lengths differ.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "a = [1, 2, 3], b = [4, 5, 6]",
        "output": "[4, 5, 6], [1, 2, 3]",
        "explanation": "Element-by-element swap exchanges each a[i] and b[i] in-place via int temp.",
        "type": "illustrative"
      }
    ],
    "constraints": [
      "0 <= n, m <= 10^5",
      "-10^9 <= a[i], b[i] <= 10^9"
    ],
    "approach": "Use O(1) reference re-binding (int[] temp = a; a = b; b = temp;) when only local references need swapping (works for n != m), or an O(n) in-place loop (int temp = a[i]; a[i] = b[i]; b[i] = temp;) when the underlying Heap array contents must be exchanged.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Save First Reference / Element",
        "description": "Store a (or a[i]) in temp so the original value/address is not overwritten.",
        "stateSnapshot": "int[] temp = a; // or int temp = a[i];",
        "highlight": "Save"
      },
      {
        "step": 2,
        "title": "Re-bind / Overwrite A",
        "description": "Assign b (or b[i]) into a (or a[i]).",
        "stateSnapshot": "a = b; // or a[i] = b[i];",
        "highlight": "Assign"
      },
      {
        "step": 3,
        "title": "Restore from Temp into B",
        "description": "Assign temp into b (or b[i]) to complete the swap.",
        "stateSnapshot": "b = temp; // or b[i] = temp;",
        "highlight": "Complete"
      }
    ],
    "timeComplexity": "O(1) / O(n)",
    "timeComplexityExplanation": "O(1) for reference re-binding (0 elements copied); O(n) for element-by-element content swap.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Uses a single temporary variable (temp) beyond the input arrays.",
    "visualizerUrl": "/visualizers/swap_two_array_references_visualizer.html",
    "addedDate": "2026-11-30",
    "solutions": [
      {
        "id": "swap-references",
        "label": "Swap Array References (O(1))",
        "badge": "Optimal · O(1)",
        "approach": "Re-bind Stack references int[] temp = a; a = b; b = temp; in O(1) time with 0 elements copied (supports unequal lengths n != m).",
        "timeComplexity": "O(1)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/swap_two_array_references_visualizer.html"
      },
      {
        "id": "swap-contents",
        "label": "Swap Array Contents In-Place (O(n))",
        "badge": "In-Place · O(n)",
        "approach": "Loop i = 0..n-1 and exchange each pair a[i] <-> b[i] via int temp so the underlying Heap arrays themselves are updated.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/swap_two_arrays_contents_visualizer.html"
      }
    ],
    "keyObservations": [
      "In Java, array variables hold references to Heap objects; swapping references takes O(1) and works for different lengths, while swapping contents mutates Heap memory in O(n).",
      "Because Java passes references by value, swapping references inside a helper method will not affect the caller's variables."
    ],
    "importantPattern": "Reference Re-Binding vs. In-Place Element Swap",
    "commonMistakes": [
      "Expecting a helper method swap(int[] a, int[] b) to swap the caller's references in Java.",
      "Overwriting a[i] = b[i] before saving a[i] in temp."
    ],
    "optimalApproach": "O(1) Reference Swap for local re-binding, or O(n) In-Place Swap when Heap contents must change",
    "relatedProblems": [
      {
        "number": 189,
        "title": "Rotate Array",
        "difficulty": "Medium"
      },
      {
        "number": 31,
        "title": "Next Permutation",
        "difficulty": "Medium"
      },
      {
        "number": 88,
        "title": "Merge Sorted Array",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/reverse-string/"
  },
  {
    "id": "move-zeroes",
    "number": 283,
    "title": "Move Zeroes",
    "slug": "move-zeroes",
    "difficulty": "Easy",
    "categories": [
      "Arrays",
      "Two Pointers"
    ],
    "description": "Given an integer array nums, move all 0's to the end of it while maintaining the relative order of the non-zero elements.",
    "examples": [
      {
        "exampleNumber": 1,
        "type": "official",
        "input": "nums = [0,1,0,3,12]",
        "output": "[1,3,12,0,0]",
        "explanation": "Non-zero elements 1, 3, 12 stay in their original relative order, and all 0s are placed at the end."
      },
      {
        "exampleNumber": 2,
        "type": "illustrative",
        "input": "nums = [0]",
        "output": "[0]",
        "explanation": "Single zero element remains [0]."
      }
    ],
    "flowSteps": [
      {
        "step": 1,
        "title": "Allocate result[n] & Write Pointer",
        "description": "Create an extra array result of length n (auto-filled with 0s in Java) and set index = 0.",
        "stateSnapshot": "int[] result = new int[n]; int index = 0;",
        "highlight": "Initialize"
      },
      {
        "step": 2,
        "title": "Copy Non-Zero Elements",
        "description": "Scan arr[] left-to-right; whenever value != 0, write result[index++] = value.",
        "stateSnapshot": "if (value != 0) result[index++] = value;",
        "highlight": "Copy != 0"
      },
      {
        "step": 3,
        "title": "Trailing Zeroes Preserved",
        "description": "All remaining slots [index..n-1] already hold Java default 0s; print Arrays.toString(result).",
        "stateSnapshot": "result = [1, 3, 12, 0, 0]",
        "highlight": "Complete"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single linear pass over the array performing O(1) swap/copy work per element.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Optimal Two Pointers modifies arr[] in-place using O(1) extra space; Brute Force uses O(n) extra space for result[].",
    "visualizerUrl": "/visualizers/move_zeroes_two_pointers_visualizer.html",
    "addedDate": "2026-11-30",
    "solutions": [
      {
        "id": "two-pointers",
        "label": "Two Pointers In-Place (Optimal)",
        "badge": "Optimal · O(1) Space",
        "approach": "Keep slow pointer position at the next non-zero slot and scan with i; whenever arr[i] != 0, swap arr[position] and arr[i] in-place and increment position.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/move_zeroes_two_pointers_visualizer.html"
      },
      {
        "id": "extra-array",
        "label": "Brute Force (Extra Array)",
        "badge": "Extra Array · O(n) Space",
        "approach": "Allocate int[] result = new int[n] (Java pre-fills with 0s) and copy every value != 0 into result[index++] in a single pass.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/move_zeroes_extra_array_visualizer.html"
      }
    ],
    "keyObservations": [
      "In-place two-pointer partitioning keeps [0..position-1] as confirmed non-zeroes and [position..i-1] as zeroes, preserving relative order.",
      "Check arr[i] != 0 rather than arr[i] > 0 so negative integers are preserved as non-zero elements."
    ],
    "importantPattern": "Two-Pointer In-Place Array Partitioning",
    "commonMistakes": [
      "Checking arr[i] > 0 instead of arr[i] != 0, which incorrectly treats negative numbers as zeroes.",
      "Forgetting to increment position after swapping a non-zero element into arr[position]."
    ],
    "optimalApproach": "Two Pointers In-Place Swap (O(n) Time, O(1) Space)",
    "relatedProblems": [
      {
        "number": 88,
        "title": "Merge Sorted Array",
        "difficulty": "Easy"
      },
      {
        "number": 189,
        "title": "Rotate Array",
        "difficulty": "Medium"
      },
      {
        "number": 31,
        "title": "Next Permutation",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/move-zeroes/"
  },
  {
    "id": "reverse-string",
    "number": 344,
    "title": "Reverse String",
    "slug": "reverse-string",
    "difficulty": "Easy",
    "categories": [
      "Strings",
      "Two Pointers"
    ],
    "description": "Write a function that reverses a string. Given a string s, reverse its characters and return/print the reversed string.",
    "examples": [
      {
        "exampleNumber": 1,
        "type": "official",
        "input": "s = \"hello\"",
        "output": "\"olleh\"",
        "explanation": "Reading \"hello\" right-to-left yields \"olleh\"."
      },
      {
        "exampleNumber": 2,
        "type": "illustrative",
        "input": "s = \"madam\"",
        "output": "\"madam\"",
        "explanation": "A palindrome reads the same backward and forward."
      }
    ],
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Empty String",
        "description": "Start with reversed = \"\" and loop i from s.length() - 1 down to 0.",
        "stateSnapshot": "String reversed = \"\";",
        "highlight": "Initialize"
      },
      {
        "step": 2,
        "title": "Append Right-to-Left (+=)",
        "description": "On each step, reversed += s.charAt(i) allocates a new immutable String and copies all previous chars + 1.",
        "stateSnapshot": "reversed += s.charAt(i);",
        "highlight": "Concatenate"
      },
      {
        "step": 3,
        "title": "Print Reversed String",
        "description": "When i < 0, print the final reversed String.",
        "stateSnapshot": "reversed = \"olleh\"",
        "highlight": "Complete"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Two Pointers swaps ⌊n/2⌋ pairs in-place on char[] in O(n) time (vs. O(n²) for immutable String +=).",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "char[] buffer uses O(n) space because Java Strings are immutable; the reversal loop itself uses O(1) extra space.",
    "visualizerUrl": "/visualizers/reverse_string_two_pointers_visualizer.html",
    "addedDate": "2026-12-01",
    "solutions": [
      {
        "id": "two-pointers",
        "label": "Two Pointers In-Place (Optimal)",
        "badge": "Optimal · O(n) Time",
        "approach": "Convert to char[] chars, place left=0 and right=n-1, and swap chars[left] <-> chars[right] while converging inward (O(n) time, O(1) reversal space).",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/reverse_string_two_pointers_visualizer.html"
      },
      {
        "id": "brute-force-concat",
        "label": "Brute Force (String +=)",
        "badge": "Brute Force · O(n²)",
        "approach": "Scan s from right to left (i = n-1 down to 0) and append s.charAt(i) with +=, demonstrating Java String immutability and O(n²) copy churn.",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/reverse_string_bruteforce_visualizer.html"
      }
    ],
    "keyObservations": [
      "Because Java String objects are immutable, reversed += ch allocates a brand-new String on every iteration and leaves the old String for Garbage Collection.",
      "Using StringBuilder or an in-place char[] two-pointer swap improves time complexity from O(n²) to O(n)."
    ],
    "importantPattern": "Right-to-Left Scan & String Immutability",
    "commonMistakes": [
      "Assuming String += inside a loop is O(n) in Java—it actually copies O(n²) characters total.",
      "Starting the loop at s.length() instead of s.length() - 1, causing StringIndexOutOfBoundsException."
    ],
    "optimalApproach": "StringBuilder or Two-Pointer char[] Swap (O(n) Time)",
    "relatedProblems": [
      {
        "number": 125,
        "title": "Valid Palindrome",
        "difficulty": "Easy"
      },
      {
        "number": 242,
        "title": "Valid Anagram",
        "difficulty": "Easy"
      },
      {
        "number": 283,
        "title": "Move Zeroes",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/reverse-string/"
  },
  {
    "id": "sum-and-count-primes-in-range",
    "number": 9008,
    "title": "Sum and Count of Primes in a Range [L, R]",
    "slug": "sum-and-count-primes-in-range",
    "difficulty": "Easy",
    "categories": [
      "Math & Number Theory",
      "Loops"
    ],
    "description": "Given two integers L and R, find both the total count and the sum of all prime numbers in the inclusive range [L, R].\n\nFor each integer x from L to R, test primality in O(sqrt(x)) time by rejecting values < 2, handling 2, rejecting even numbers, and checking odd divisors d from 3 up to sqrt(x).",
    "examples": [
      {
        "exampleNumber": 1,
        "type": "illustrative",
        "input": "L = 10, R = 25",
        "output": "Count = 5, Sum = 83",
        "explanation": "Primes in [10, 25] are 11, 13, 17, 19, and 23. Their count is 5 and their sum is 11 + 13 + 17 + 19 + 23 = 83."
      },
      {
        "exampleNumber": 2,
        "type": "illustrative",
        "input": "L = 1, R = 10",
        "output": "Count = 4, Sum = 17",
        "explanation": "Primes in [1, 10] are 2, 3, 5, and 7. 1 is not prime, and 2 + 3 + 5 + 7 = 17."
      }
    ],
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Accumulators",
        "description": "Set count = 0 and sum = 0 before scanning the range.",
        "stateSnapshot": "L = 10, R = 25, count = 0, sum = 0",
        "highlight": "Initialize count = 0, sum = 0"
      },
      {
        "step": 2,
        "title": "Scan Each x in [L, R]",
        "description": "Iterate x from L through R inclusive and invoke isPrime(x).",
        "stateSnapshot": "x = 11 -> isPrime(11) = true",
        "highlight": "Check primality up to sqrt(x)"
      },
      {
        "step": 3,
        "title": "Accumulate Count & Sum",
        "description": "Whenever isPrime(x) returns true, increment count and add x to sum.",
        "stateSnapshot": "Primes: 11, 13, 17, 19, 23 -> count = 5, sum = 83",
        "highlight": "count++, sum += x"
      }
    ],
    "timeComplexity": "O((R - L + 1) * sqrt(R))",
    "timeComplexityExplanation": "Each of the (R - L + 1) integers in the range is tested for primality using trial division up to sqrt(R).",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Only constant-space loop variables and accumulators (count, sum) are used.",
    "visualizerUrl": "/visualizers/sum_and_count_primes_in_range_visualizer.html",
    "addedDate": "2026-12-01",
    "solutions": [
      {
        "id": "trial-division",
        "label": "Optimal Trial Division",
        "badge": "O(1) Space",
        "approach": "Scan [L, R] and test each candidate with odd trial division up to sqrt(x)",
        "timeComplexity": "O((R - L + 1) * sqrt(R))",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/sum_and_count_primes_in_range_visualizer.html"
      }
    ],
    "keyObservations": [
      "1 and any integer <= 1 are not prime.",
      "2 is the only even prime; all other even numbers can be rejected in O(1).",
      "Only odd divisors d with d * d <= x need to be checked."
    ],
    "importantPattern": "Range Scan + sqrt(n) Trial Division",
    "commonMistakes": [
      "Treating 1 as a prime number when L <= 1.",
      "Using sum of int instead of long when R is large.",
      "Checking divisors up to x instead of d * d <= x."
    ],
    "optimalApproach": "Loop x from max(L, 2) to R, run O(sqrt(x)) odd trial division, and accumulate count and sum in O(1) extra space.",
    "relatedProblems": [
      {
        "number": 9012,
        "title": "Print All Primes Up to N (Sieve of Eratosthenes)",
        "difficulty": "Easy"
      },
      {
        "number": 9013,
        "title": "Print the First N Primes",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": ""
  },
  {
    "id": "replace-array-nearest-prime",
    "number": 9009,
    "title": "Replace Each Array Value with Its Nearest Prime",
    "slug": "replace-array-nearest-prime",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Math & Number Theory"
    ],
    "description": "Given an integer array nums, replace every element in-place (or in the result array) with its nearest prime number.\n\nIf an element is <= 2, its nearest prime is 2. If an element is already prime, it stays unchanged. Otherwise, search outward at distance d = 1, 2, ... checking (val - d) before (val + d) so ties resolve to the smaller prime.",
    "examples": [
      {
        "exampleNumber": 1,
        "type": "illustrative",
        "input": "nums = [9, 10, 13, 1, 25]",
        "output": "[7, 11, 13, 2, 23]",
        "explanation": "9 is equidistant from 7 and 11 (tie -> 7); 10 is closer to 11; 13 is already prime; 1 <= 2 -> 2; 25 is closer to 23 than 29."
      }
    ],
    "flowSteps": [
      {
        "step": 1,
        "title": "Handle Base Cases",
        "description": "If val <= 2, return 2. If isPrime(val) is true, keep val as is.",
        "stateSnapshot": "1 -> 2, 13 -> 13",
        "highlight": "val <= 2 or isPrime(val)"
      },
      {
        "step": 2,
        "title": "Expand Outward by Distance d",
        "description": "For d = 1, 2, ..., test val - d first, then val + d.",
        "stateSnapshot": "val = 9, d = 2 -> 7 is prime -> return 7",
        "highlight": "Check smaller candidate first on ties"
      },
      {
        "step": 3,
        "title": "Replace Array Element",
        "description": "Assign the discovered nearest prime back to nums[i] and advance to i + 1.",
        "stateSnapshot": "[9, 10, 13, 1, 25] -> [7, 11, 13, 2, 23]",
        "highlight": "In-place array update"
      }
    ],
    "timeComplexity": "O(n * g * sqrt(M))",
    "timeComplexityExplanation": "For each of the n elements (with max value M), we test at most g = O(log M) prime-gap steps outward, each taking O(sqrt(M)).",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Updates are performed in-place using only constant auxiliary variables.",
    "visualizerUrl": "/visualizers/replace_array_nearest_prime_visualizer.html",
    "addedDate": "2026-12-01",
    "solutions": [
      {
        "id": "outward-prime-search",
        "label": "Outward Prime Search",
        "badge": "In-Place",
        "approach": "For each element, expand outward checking val - d before val + d",
        "timeComplexity": "O(n * g * sqrt(M))",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/replace_array_nearest_prime_visualizer.html"
      }
    ],
    "keyObservations": [
      "Checking (val - d) before (val + d) automatically breaks equal-distance ties in favor of the smaller prime.",
      "Values <= 2 (including negatives, 0, 1, 2) always map to 2.",
      "If val is already prime, return it immediately at distance 0."
    ],
    "importantPattern": "Array Traversal + Symmetric Outward Search",
    "commonMistakes": [
      "Checking val + d before val - d and breaking ties toward the larger prime.",
      "Forgetting to guard val <= 2, causing negative candidates when subtracting d."
    ],
    "optimalApproach": "Iterate through nums and replace each element using an outward-expanding nearestPrime(val) helper in O(1) extra space.",
    "relatedProblems": [
      {
        "number": 9016,
        "title": "Nearest Prime to N",
        "difficulty": "Easy"
      },
      {
        "number": 9014,
        "title": "Previous Prime Strictly Less Than N",
        "difficulty": "Easy"
      },
      {
        "number": 9015,
        "title": "Next Prime Strictly Greater Than N",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": ""
  },
  {
    "id": "prime-numbers-at-even-positions",
    "number": 9010,
    "title": "Prime Numbers at Even Positions",
    "slug": "prime-numbers-at-even-positions",
    "difficulty": "Easy",
    "categories": [
      "Math & Number Theory",
      "Loops"
    ],
    "description": "Given a positive integer N, generate the first N prime numbers (indexed 1 through N) and print only the primes that appear at even positions (2nd, 4th, 6th, ...).",
    "examples": [
      {
        "exampleNumber": 1,
        "type": "illustrative",
        "input": "N = 6",
        "output": "3 7 13",
        "explanation": "The first 6 primes are #1: 2, #2: 3, #3: 5, #4: 7, #5: 11, #6: 13. The primes at even positions (#2, #4, #6) are 3, 7, 13."
      }
    ],
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Candidate & Counter",
        "description": "Start candidate num = 2 and primeCount = 0.",
        "stateSnapshot": "N = 6, num = 2, primeCount = 0",
        "highlight": "Track 1-based prime position"
      },
      {
        "step": 2,
        "title": "Test Candidates Sequentially",
        "description": "When isPrime(num) is true, increment primeCount.",
        "stateSnapshot": "num = 3 -> primeCount = 2 (even)",
        "highlight": "primeCount % 2 == 0"
      },
      {
        "step": 3,
        "title": "Print Even-Position Primes",
        "description": "If primeCount is even, output num; continue until primeCount == N.",
        "stateSnapshot": "Output: 3 7 13",
        "highlight": "Stop when primeCount == N"
      }
    ],
    "timeComplexity": "O(p_n * sqrt(p_n))",
    "timeComplexityExplanation": "Tests integers up to the Nth prime p_n, performing O(sqrt(num)) trial division per candidate.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Uses only scalar counters without storing the prime sequence.",
    "visualizerUrl": "/visualizers/prime_numbers_at_even_positions_visualizer.html",
    "addedDate": "2026-12-01",
    "solutions": [
      {
        "id": "streaming-prime-filter",
        "label": "Streaming Position Filter",
        "badge": "O(1) Space",
        "approach": "Generate primes sequentially and print whenever primeCount % 2 == 0",
        "timeComplexity": "O(p_n * sqrt(p_n))",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/prime_numbers_at_even_positions_visualizer.html"
      }
    ],
    "keyObservations": [
      "Positions are 1-based (#1 = 2, #2 = 3, #3 = 5, #4 = 7, ...).",
      "No array is needed to collect all N primes first; filtering happens on the fly."
    ],
    "importantPattern": "Streaming Prime Generation + Modulo Filter",
    "commonMistakes": [
      "Using 0-based indexing and printing 2, 5, 11 instead of 3, 7, 13.",
      "Stopping when candidate num reaches N instead of when primeCount reaches N."
    ],
    "optimalApproach": "Increment candidate num from 2 until primeCount reaches N, printing num whenever primeCount is even.",
    "relatedProblems": [
      {
        "number": 9011,
        "title": "Find the Nth Prime",
        "difficulty": "Easy"
      },
      {
        "number": 9013,
        "title": "Print the First N Primes",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": ""
  },
  {
    "id": "find-nth-prime",
    "number": 9011,
    "title": "Find the Nth Prime",
    "slug": "find-nth-prime",
    "difficulty": "Easy",
    "categories": [
      "Math & Number Theory",
      "Loops"
    ],
    "description": "Given a positive integer N, find and return the Nth prime number (where the 1st prime is 2, 2nd is 3, 3rd is 5, and so on).",
    "examples": [
      {
        "exampleNumber": 1,
        "type": "illustrative",
        "input": "N = 5",
        "output": "11",
        "explanation": "The first 5 primes are 2, 3, 5, 7, 11, so the 5th prime is 11."
      },
      {
        "exampleNumber": 2,
        "type": "illustrative",
        "input": "N = 1",
        "output": "2",
        "explanation": "2 is the 1st and smallest prime number."
      }
    ],
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Counter",
        "description": "Start with count = 0 and candidate = 1 (or 2).",
        "stateSnapshot": "N = 5, count = 0, num = 2",
        "highlight": "Initialize count = 0"
      },
      {
        "step": 2,
        "title": "Test & Count Primes",
        "description": "For each candidate num, if isPrime(num) is true, increment count.",
        "stateSnapshot": "2 (#1), 3 (#2), 5 (#3), 7 (#4), 11 (#5)",
        "highlight": "isPrime(num) -> count++"
      },
      {
        "step": 3,
        "title": "Return on Nth Match",
        "description": "As soon as count == N, return the current candidate.",
        "stateSnapshot": "count == 5 -> return 11",
        "highlight": "Exit loop immediately"
      }
    ],
    "timeComplexity": "O(p_n * sqrt(p_n))",
    "timeComplexityExplanation": "Tests integers up to the Nth prime p_n (~ N ln N), with O(sqrt(num)) per prime check.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Uses only constant scalar variables.",
    "visualizerUrl": "/visualizers/find_nth_prime_visualizer.html",
    "addedDate": "2026-12-01",
    "solutions": [
      {
        "id": "sequential-trial-division",
        "label": "Sequential Trial Division",
        "badge": "O(1) Space",
        "approach": "Increment candidate until N primes have been found",
        "timeComplexity": "O(p_n * sqrt(p_n))",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/find_nth_prime_visualizer.html"
      }
    ],
    "keyObservations": [
      "The loop terminates immediately when count reaches N.",
      "By the Prime Number Theorem, the Nth prime p_n is approximately N * ln(N)."
    ],
    "importantPattern": "Count-Bounded Prime Search",
    "commonMistakes": [
      "Returning num + 1 after incrementing num at the end of the while loop.",
      "Counting 1 as the first prime."
    ],
    "optimalApproach": "Loop while count < N, increment candidate, and test primality with odd trial division up to sqrt(candidate).",
    "relatedProblems": [
      {
        "number": 9013,
        "title": "Print the First N Primes",
        "difficulty": "Easy"
      },
      {
        "number": 9010,
        "title": "Prime Numbers at Even Positions",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": ""
  },
  {
    "id": "sieve-of-eratosthenes-primes-up-to-n",
    "number": 9012,
    "title": "Print All Primes Up to N (Sieve of Eratosthenes)",
    "slug": "sieve-of-eratosthenes-primes-up-to-n",
    "difficulty": "Easy",
    "categories": [
      "Math & Number Theory",
      "Arrays"
    ],
    "description": "Given an integer N, print all prime numbers less than or equal to N using the Sieve of Eratosthenes.\n\nCreate a boolean array isPrime[0..N] initialized to true for indices >= 2. For each p from 2 while p * p <= N, if isPrime[p] is still true, mark all multiples p*p, p*p + p, ... <= N as false.",
    "examples": [
      {
        "exampleNumber": 1,
        "type": "illustrative",
        "input": "N = 30",
        "output": "2 3 5 7 11 13 17 19 23 29",
        "explanation": "Sieving multiples of 2 (from 4), 3 (from 9), and 5 (from 25) eliminates all composites <= 30."
      }
    ],
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Boolean Sieve",
        "description": "Allocate isPrime[0..N], set indices 2..N to true and 0, 1 to false.",
        "stateSnapshot": "isPrime[0..1] = false, isPrime[2..30] = true",
        "highlight": "Initialize sieve array"
      },
      {
        "step": 2,
        "title": "Mark Multiples from p * p",
        "description": "For each unmarked p with p * p <= N, mark m = p*p, p*p + p, ... <= N as false.",
        "stateSnapshot": "p = 2 -> 4,6,8...; p = 3 -> 9,15,21,27; p = 5 -> 25",
        "highlight": "Start marking at p * p"
      },
      {
        "step": 3,
        "title": "Collect Remaining Primes",
        "description": "Scan i from 2 to N and collect every index where isPrime[i] remains true.",
        "stateSnapshot": "2, 3, 5, 7, 11, 13, 17, 19, 23, 29",
        "highlight": "Scan isPrime[2..N]"
      }
    ],
    "timeComplexity": "O(N log log N)",
    "timeComplexityExplanation": "The harmonic sum over primes N/2 + N/3 + N/5 + ... up to sqrt(N) evaluates to O(N log log N).",
    "spaceComplexity": "O(N)",
    "spaceComplexityExplanation": "Requires a boolean array of size N + 1.",
    "visualizerUrl": "/visualizers/sieve_of_eratosthenes_primes_up_to_n_visualizer.html",
    "addedDate": "2026-12-01",
    "solutions": [
      {
        "id": "sieve-of-eratosthenes",
        "label": "Sieve of Eratosthenes",
        "badge": "Optimal",
        "approach": "Mark composite multiples starting from p * p up to N",
        "timeComplexity": "O(N log log N)",
        "spaceComplexity": "O(N)",
        "visualizerUrl": "/visualizers/sieve_of_eratosthenes_primes_up_to_n_visualizer.html"
      }
    ],
    "keyObservations": [
      "Multiples smaller than p * p have already been crossed out by smaller prime factors.",
      "The outer loop only needs to run while p * p <= N."
    ],
    "importantPattern": "Sieve of Eratosthenes",
    "commonMistakes": [
      "Starting the inner loop at 2 * p instead of p * p (redundant work).",
      "Forgetting to mark 0 and 1 as non-prime."
    ],
    "optimalApproach": "Use a boolean sieve of size N + 1, cross out multiples starting at p * p for p <= sqrt(N), then read off unmarked indices.",
    "relatedProblems": [
      {
        "number": 9008,
        "title": "Sum and Count of Primes in a Range [L, R]",
        "difficulty": "Easy"
      },
      {
        "number": 9013,
        "title": "Print the First N Primes",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/count-primes/"
  },
  {
    "id": "print-first-n-primes",
    "number": 9013,
    "title": "Print the First N Primes",
    "slug": "print-first-n-primes",
    "difficulty": "Easy",
    "categories": [
      "Math & Number Theory",
      "Loops"
    ],
    "description": "Given a positive integer N, generate and print the first N prime numbers in ascending order starting from 2.",
    "examples": [
      {
        "exampleNumber": 1,
        "type": "illustrative",
        "input": "N = 5",
        "output": "2 3 5 7 11",
        "explanation": "The first 5 prime numbers are 2, 3, 5, 7, and 11."
      }
    ],
    "flowSteps": [
      {
        "step": 1,
        "title": "Start at Candidate 2",
        "description": "Initialize count = 0 and candidate num = 2.",
        "stateSnapshot": "N = 5, count = 0, num = 2",
        "highlight": "Initialize count = 0, num = 2"
      },
      {
        "step": 2,
        "title": "Check & Collect Primes",
        "description": "If isPrime(num) is true, print num and increment count.",
        "stateSnapshot": "Collected: 2, 3, 5, 7, 11 (count = 5)",
        "highlight": "isPrime(num) -> print & count++"
      },
      {
        "step": 3,
        "title": "Terminate at N Primes",
        "description": "Stop the loop as soon as count equals N.",
        "stateSnapshot": "Output: 2 3 5 7 11",
        "highlight": "while (count < N)"
      }
    ],
    "timeComplexity": "O(p_n * sqrt(p_n))",
    "timeComplexityExplanation": "Tests candidates up to the Nth prime p_n using O(sqrt(num)) trial division.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Prints each prime directly using constant auxiliary memory.",
    "visualizerUrl": "/visualizers/print_first_n_primes_visualizer.html",
    "addedDate": "2026-12-01",
    "solutions": [
      {
        "id": "trial-division-stream",
        "label": "Sequential Trial Division",
        "badge": "O(1) Space",
        "approach": "Test candidates from 2 upward until N primes are printed",
        "timeComplexity": "O(p_n * sqrt(p_n))",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/print_first_n_primes_visualizer.html"
      }
    ],
    "keyObservations": [
      "Unlike printing primes up to N, here N is the desired count of primes, not an upper value bound.",
      "Even candidates > 2 can be skipped immediately."
    ],
    "importantPattern": "Count-Bounded Prime Generation",
    "commonMistakes": [
      "Confusing 'first N primes' with 'primes up to N'.",
      "Handling N = 0 improperly without an early guard."
    ],
    "optimalApproach": "Loop candidate num from 2 while count < N, check isPrime(num) in O(sqrt(num)), and print on match.",
    "relatedProblems": [
      {
        "number": 9011,
        "title": "Find the Nth Prime",
        "difficulty": "Easy"
      },
      {
        "number": 9012,
        "title": "Print All Primes Up to N (Sieve of Eratosthenes)",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": ""
  },
  {
    "id": "previous-prime-less-than-n",
    "number": 9014,
    "title": "Previous Prime Strictly Less Than N",
    "slug": "previous-prime-less-than-n",
    "difficulty": "Easy",
    "categories": [
      "Math & Number Theory",
      "Loops"
    ],
    "description": "Given an integer N, find the largest prime number strictly less than N (i.e., p < N). If N <= 2, no smaller prime exists.",
    "examples": [
      {
        "exampleNumber": 1,
        "type": "illustrative",
        "input": "N = 29",
        "output": "23",
        "explanation": "29 itself is excluded because the prime must be strictly less than N. Checking 28, 27, 26, 25, 24 fails; 23 is prime."
      },
      {
        "exampleNumber": 2,
        "type": "illustrative",
        "input": "N = 2",
        "output": "-1 (None)",
        "explanation": "2 is the smallest prime, so no prime strictly less than 2 exists."
      }
    ],
    "flowSteps": [
      {
        "step": 1,
        "title": "Guard N <= 2",
        "description": "If N <= 2, return -1 immediately since 2 is the smallest prime.",
        "stateSnapshot": "N = 29 > 2 -> start at 28",
        "highlight": "if (N <= 2) return -1"
      },
      {
        "step": 2,
        "title": "Step Downward from N - 1",
        "description": "Test candidates N - 1, N - 2, ... down to 2 using isPrime(candidate).",
        "stateSnapshot": "28(no), 27(no), 26(no), 25(no), 24(no), 23(yes)",
        "highlight": "Start at N - 1 (strictly less)"
      },
      {
        "step": 3,
        "title": "Return First Prime Found",
        "description": "The first prime encountered while decrementing is guaranteed to be the largest prime < N.",
        "stateSnapshot": "Return 23",
        "highlight": "Early exit on first match"
      }
    ],
    "timeComplexity": "O(g * sqrt(N))",
    "timeComplexityExplanation": "Tests g candidates below N (where g is the prime gap, typically O(log N)), each in O(sqrt(N)) time.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Uses only constant auxiliary variables.",
    "visualizerUrl": "/visualizers/previous_prime_less_than_n_visualizer.html",
    "addedDate": "2026-12-01",
    "solutions": [
      {
        "id": "downward-prime-search",
        "label": "Downward Prime Scan",
        "badge": "O(1) Space",
        "approach": "Scan downward from N - 1 and return the first prime",
        "timeComplexity": "O(g * sqrt(N))",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/previous_prime_less_than_n_visualizer.html"
      }
    ],
    "keyObservations": [
      "Always start at N - 1, never N, because the requirement is strictly less than N.",
      "If N <= 2, no smaller prime exists."
    ],
    "importantPattern": "Bounded Downward Prime Search",
    "commonMistakes": [
      "Starting at N instead of N - 1 when N itself is prime.",
      "Forgetting the N <= 2 edge case."
    ],
    "optimalApproach": "Guard N <= 2, then iterate candidate from N - 1 down to 2 and return the first integer passing O(sqrt(candidate)) primality.",
    "relatedProblems": [
      {
        "number": 9015,
        "title": "Next Prime Strictly Greater Than N",
        "difficulty": "Easy"
      },
      {
        "number": 9016,
        "title": "Nearest Prime to N",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": ""
  },
  {
    "id": "next-prime-greater-than-n",
    "number": 9015,
    "title": "Next Prime Strictly Greater Than N",
    "slug": "next-prime-greater-than-n",
    "difficulty": "Easy",
    "categories": [
      "Math & Number Theory",
      "Loops"
    ],
    "description": "Given an integer N, find the smallest prime number strictly greater than N (i.e., p > N).",
    "examples": [
      {
        "exampleNumber": 1,
        "type": "illustrative",
        "input": "N = 23",
        "output": "29",
        "explanation": "23 is excluded because the prime must be strictly greater than N. Candidates 24..28 are composite; 29 is the next prime."
      },
      {
        "exampleNumber": 2,
        "type": "illustrative",
        "input": "N = 1",
        "output": "2",
        "explanation": "For any N < 2, the smallest prime strictly greater than N is 2."
      }
    ],
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Candidate",
        "description": "If N < 2 return 2; otherwise start at candidate = N + 1.",
        "stateSnapshot": "N = 23 -> candidate = 24",
        "highlight": "Start at max(2, N + 1)"
      },
      {
        "step": 2,
        "title": "Step Upward Until Prime",
        "description": "Check isPrime(candidate); if false, increment candidate and continue.",
        "stateSnapshot": "24(no), 25(no), 26(no), 27(no), 28(no), 29(yes)",
        "highlight": "Trial division up to sqrt(candidate)"
      },
      {
        "step": 3,
        "title": "Return First Prime",
        "description": "Return candidate as soon as isPrime(candidate) is true.",
        "stateSnapshot": "Return 29",
        "highlight": "Early exit on first match"
      }
    ],
    "timeComplexity": "O(g * sqrt(N))",
    "timeComplexityExplanation": "Tests g candidates above N (prime gap g), each taking O(sqrt(N)) trial division.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Uses only constant auxiliary variables.",
    "visualizerUrl": "/visualizers/next_prime_greater_than_n_visualizer.html",
    "addedDate": "2026-12-01",
    "solutions": [
      {
        "id": "upward-prime-search",
        "label": "Upward Prime Scan",
        "badge": "O(1) Space",
        "approach": "Scan upward from N + 1 and return the first prime",
        "timeComplexity": "O(g * sqrt(N))",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/next_prime_greater_than_n_visualizer.html"
      }
    ],
    "keyObservations": [
      "Start at N + 1 so N itself is excluded when N is prime.",
      "For N < 2 (including negatives), the answer is immediately 2."
    ],
    "importantPattern": "Unbounded Upward Prime Search",
    "commonMistakes": [
      "Starting at N instead of N + 1 when N is prime.",
      "Failing to handle negative N or N = 0, 1."
    ],
    "optimalApproach": "If N < 2 return 2; otherwise increment from N + 1 until isPrime(candidate) returns true.",
    "relatedProblems": [
      {
        "number": 9014,
        "title": "Previous Prime Strictly Less Than N",
        "difficulty": "Easy"
      },
      {
        "number": 9016,
        "title": "Nearest Prime to N",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": ""
  },
  {
    "id": "nearest-prime-to-n",
    "number": 9016,
    "title": "Nearest Prime to N",
    "slug": "nearest-prime-to-n",
    "difficulty": "Easy",
    "categories": [
      "Math & Number Theory",
      "Loops"
    ],
    "description": "Given an integer N, find the prime number closest to N. If N is already prime, return N. If two primes are equidistant from N, return the smaller prime.",
    "examples": [
      {
        "exampleNumber": 1,
        "type": "illustrative",
        "input": "N = 9",
        "output": "7",
        "explanation": "Both 7 and 11 are at distance 2 from 9. Tie-breaking selects the smaller prime, 7."
      },
      {
        "exampleNumber": 2,
        "type": "illustrative",
        "input": "N = 10",
        "output": "11",
        "explanation": "At distance 1, 9 is composite while 11 is prime, so 11 is returned."
      }
    ],
    "flowSteps": [
      {
        "step": 1,
        "title": "Check Base Cases",
        "description": "If N <= 2 return 2. If isPrime(N) is true, return N.",
        "stateSnapshot": "N = 9 -> not prime",
        "highlight": "N <= 2 or isPrime(N)"
      },
      {
        "step": 2,
        "title": "Expand Outward by Distance d",
        "description": "For d = 1, 2, ..., check (N - d) first and then (N + d).",
        "stateSnapshot": "d = 1: 8(no), 10(no); d = 2: 7(yes) -> return 7",
        "highlight": "Check N - d before N + d"
      }
    ],
    "timeComplexity": "O(g * sqrt(N))",
    "timeComplexityExplanation": "Tests at most 2 * g candidates around N at increasing distances d, each in O(sqrt(N)).",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Uses only constant auxiliary variables.",
    "visualizerUrl": "/visualizers/nearest_prime_to_n_visualizer.html",
    "addedDate": "2026-12-01",
    "solutions": [
      {
        "id": "symmetric-outward-search",
        "label": "Symmetric Outward Search",
        "badge": "O(1) Space",
        "approach": "Check N - d before N + d for d = 1, 2, ... until a prime is found",
        "timeComplexity": "O(g * sqrt(N))",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/nearest_prime_to_n_visualizer.html"
      }
    ],
    "keyObservations": [
      "Testing N - d before N + d enforces smaller-prime tie breaking naturally.",
      "Values <= 2 always map to 2."
    ],
    "importantPattern": "Symmetric Outward Prime Search",
    "commonMistakes": [
      "Checking N + d before N - d and returning the larger prime on ties.",
      "Returning N - d even when N is already prime."
    ],
    "optimalApproach": "Handle N <= 2 and isPrime(N), then expand distance d = 1, 2, ... checking N - d before N + d.",
    "relatedProblems": [
      {
        "number": 9009,
        "title": "Replace Each Array Value with Its Nearest Prime",
        "difficulty": "Medium"
      },
      {
        "number": 9014,
        "title": "Previous Prime Strictly Less Than N",
        "difficulty": "Easy"
      },
      {
        "number": 9015,
        "title": "Next Prime Strictly Greater Than N",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": ""
  },
  {
    "id": "largest-number-deleting-digit",
    "number": 2259,
    "title": "Largest Number by Deleting Given Digit",
    "slug": "largest-number-deleting-digit",
    "difficulty": "Easy",
    "categories": [
      "Strings",
      "Greedy"
    ],
    "description": "Given a string number representing a positive integer and a character digit, remove exactly one occurrence of digit from number so that the resulting string represents the largest possible number.\n\nIf digit does not occur in number, return \"No occurrence\".",
    "examples": [
      {
        "exampleNumber": 1,
        "type": "official",
        "input": "number = \"1231\", digit = '1'",
        "output": "\"231\"",
        "explanation": "Deleting index 0 gives \"231\", while deleting index 3 gives \"123\". \"231\" is larger."
      },
      {
        "exampleNumber": 2,
        "type": "illustrative",
        "input": "number = \"5452\", digit = '5'",
        "output": "\"542\"",
        "explanation": "Deleting index 0 gives \"452\", while deleting the last occurrence at index 2 gives \"542\", which is larger."
      }
    ],
    "flowSteps": [
      {
        "step": 1,
        "title": "Scan Left to Right",
        "description": "Initialize deleteIndex = -1 and iterate i from 0 to number.length() - 1.",
        "stateSnapshot": "number = \"1231\", digit = '1', deleteIndex = -1",
        "highlight": "Track last seen occurrence"
      },
      {
        "step": 2,
        "title": "Greedy Lookahead at Match",
        "description": "When number.charAt(i) == digit, set deleteIndex = i. If i + 1 < n and number.charAt(i + 1) > digit, break immediately.",
        "stateSnapshot": "i = 0 ('1'): next '2' > '1' -> break!",
        "highlight": "Early exit on larger right neighbor"
      },
      {
        "step": 3,
        "title": "Single Substring Splice",
        "description": "If deleteIndex == -1 return \"No occurrence\"; otherwise splice number.substring(0, deleteIndex) + number.substring(deleteIndex + 1) once.",
        "stateSnapshot": "\"\" + \"231\" = \"231\"",
        "highlight": "O(n) single splice"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Optimal Greedy scans the string at most once in O(n) time and builds the result string once in O(n). (Brute Force takes O(n^2) by building and comparing every candidate.)",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "O(n) for the final resulting string (with O(1) auxiliary variables inside the greedy loop).",
    "visualizerUrl": "/visualizers/largest_number_deleting_digit_greedy_visualizer.html",
    "addedDate": "2026-12-01",
    "solutions": [
      {
        "id": "greedy-optimal",
        "label": "Optimal Greedy O(n)",
        "badge": "Optimal",
        "approach": "Delete the first occurrence whose next digit is larger, or fall back to the last occurrence",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/largest_number_deleting_digit_greedy_visualizer.html"
      },
      {
        "id": "brute-force",
        "label": "Brute Force (Try Every Match)",
        "badge": "Brute Force",
        "approach": "Build a candidate substring for every matching index and keep the max via compareTo()",
        "timeComplexity": "O(n^2)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/largest_number_deleting_digit_bruteforce_visualizer.html"
      }
    ],
    "keyObservations": [
      "All candidate strings have the exact same length (n - 1), so lexicographical comparison matches numeric comparison.",
      "Deleting a digit followed by a strictly larger digit immediately increases the leftmost differing position.",
      "If no match is followed by a larger digit, deleting the last occurrence preserves larger digits as far left as possible."
    ],
    "importantPattern": "Greedy Left-to-Right Lookahead",
    "commonMistakes": [
      "Breaking when number.charAt(i + 1) >= digit instead of strictly > digit.",
      "Always deleting the first occurrence instead of falling back to the last occurrence."
    ],
    "optimalApproach": "Scan left-to-right, update deleteIndex = i on every match, break immediately when number.charAt(i + 1) > digit, and splice out deleteIndex once.",
    "relatedProblems": [
      {
        "number": 344,
        "title": "Reverse String",
        "difficulty": "Easy"
      },
      {
        "number": 283,
        "title": "Move Zeroes",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/remove-digit-from-number-to-maximize-result/"
  },
  {
    "id": "oil-tank-minimum-disturbances",
    "number": 9017,
    "title": "Oil Tank Minimum Disturbances",
    "slug": "oil-tank-minimum-disturbances",
    "difficulty": "Medium",
    "categories": [
      "Simulation",
      "Arrays"
    ],
    "description": "Given an oil tank of capacity C and n customer transactions (-1 = buy 1 liter, +1 = sell 1 liter), choose an initial oil level X in [0 .. C] that minimizes the number of disturbed customers (transactions that would push oil < 0 or > C). Ties choose the smallest X.\n\nIncludes both interpretations: Variation 1 (a disturbed transaction leaves the tank unchanged) and Variation 2 (a disturbed transaction still updates oil = nextOil).",
    "examples": [
      {
        "exampleNumber": 1,
        "type": "illustrative",
        "input": "C = 3, transactions = [-1, -1, 1, 1, 1] (Variation 1)",
        "output": "bestInitial = 2, minDisturbances = 0",
        "explanation": "Starting at X = 2L handles -1 -> 1, -1 -> 0, +1 -> 1, +1 -> 2, +1 -> 3 with 0 disturbances."
      },
      {
        "exampleNumber": 2,
        "type": "illustrative",
        "input": "C = 2, transactions = [-1, -1, 1, 1, 1] (Variation 2)",
        "output": "bestInitial = 1, minDisturbances = 1",
        "explanation": "At X = 1L, oil reaches -1L once (1 disturbance) and recovers; X = 2L also has 1 disturbance, so tie-breaking picks X = 1."
      }
    ],
    "flowSteps": [
      {
        "step": 1,
        "title": "Try Each Initial Level X",
        "description": "Iterate initial from 0 to capacity in ascending order so ties naturally preserve the smallest X.",
        "stateSnapshot": "initial = 0 .. capacity, minDisturbances = Integer.MAX_VALUE",
        "highlight": "Exhaustive search over [0..C]"
      },
      {
        "step": 2,
        "title": "Simulate Transactions",
        "description": "For each transaction, compute nextOil = oil + transaction. If nextOil < 0 or nextOil > capacity, increment disturbances; in Variation 1 oil stays unchanged, while in Variation 2 oil = nextOil always.",
        "stateSnapshot": "nextOil < 0 || nextOil > capacity -> disturbances++",
        "highlight": "Check tank bounds [0..C]"
      },
      {
        "step": 3,
        "title": "Update Best Initial Level",
        "description": "Update minDisturbances and bestInitial strictly when disturbances < minDisturbances.",
        "stateSnapshot": "bestInitial = 2, minDisturbances = 0",
        "highlight": "Strict < breaks ties for smallest X"
      }
    ],
    "timeComplexity": "O((C + 1) * n)",
    "timeComplexityExplanation": "Simulates all C + 1 possible initial oil levels across n transactions in O(1) per transaction.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Simulation uses only constant scalar integer variables beyond the O(n) input transactions array.",
    "visualizerUrl": "/visualizers/oil_tank_minimum_disturbances_variation1_visualizer.html",
    "addedDate": "2026-12-01",
    "solutions": [
      {
        "id": "variation-1",
        "label": "Variation 1 (Unchanged on Disturbance)",
        "badge": "Clamped",
        "approach": "Failed transaction counts 1 disturbance and leaves oil unchanged",
        "timeComplexity": "O((C + 1) * n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/oil_tank_minimum_disturbances_variation1_visualizer.html"
      },
      {
        "id": "variation-2",
        "label": "Variation 2 (Applied on Disturbance)",
        "badge": "Unbounded",
        "approach": "Counts 1 disturbance if out of [0..C], but still sets oil = nextOil",
        "timeComplexity": "O((C + 1) * n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/oil_tank_minimum_disturbances_variation2_visualizer.html"
      }
    ],
    "keyObservations": [
      "Iterating initial from 0 to C with strict < automatically selects the smallest X on ties.",
      "In Variation 1, clamped walls make the trajectory non-linear; in Variation 2, oil(t) = X + prefixSum(t)."
    ],
    "importantPattern": "Bounded State Simulation + Exhaustive Parameter Search",
    "commonMistakes": [
      "Using <= instead of < when updating bestInitial, which breaks ties toward the larger X.",
      "Applying oil = nextOil when the problem intends failed transactions to leave the tank unchanged (or vice versa)."
    ],
    "optimalApproach": "Simulate each initial level X in [0 .. C] in ascending order and track the minimum disturbances with strict <.",
    "relatedProblems": [
      {
        "number": 283,
        "title": "Move Zeroes",
        "difficulty": "Easy"
      },
      {
        "number": 9009,
        "title": "Replace Each Array Value with Its Nearest Prime",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": ""
  },
  {
    "id": "assign-cookies",
    "number": 455,
    "title": "Assign Cookies",
    "slug": "assign-cookies",
    "difficulty": "Easy",
    "categories": [
      "Greedy",
      "Sorting",
      "Two Pointers"
    ],
    "description": "Assume you are an awesome parent and want to give your children some cookies. Each child i has a greed factor g[i], which is the minimum size of a cookie that the child will be content with; each cookie j has a size s[j].\n\nIf s[j] >= g[i], we can assign cookie j to child i, and child i will be content. Each child can receive at most one cookie. Return the maximum number of content children.",
    "examples": [
      {
        "exampleNumber": 1,
        "type": "official",
        "input": "g = [1, 2, 3], s = [1, 1]",
        "output": "1",
        "explanation": "You have 3 children and 2 cookies. Even though you have 2 cookies of size 1, only the child with greed factor 1 can be satisfied."
      },
      {
        "exampleNumber": 2,
        "type": "official",
        "input": "g = [1, 2], s = [1, 2, 3]",
        "output": "2",
        "explanation": "You have 2 children and 3 cookies. Cookies of size 1 and 2 satisfy both children."
      }
    ],
    "flowSteps": [
      {
        "step": 1,
        "title": "Sort Both Arrays Ascending",
        "description": "Sort greed[] and cookies[] from smallest to largest using Arrays.sort().",
        "stateSnapshot": "g = [1, 2, 3, 4], s = [1, 1, 2, 5]",
        "highlight": "Ascending order"
      },
      {
        "step": 2,
        "title": "Two-Pointer Greedy Match",
        "description": "If cookies[cookie] >= greed[child], assign it (content++, child++, cookie++); otherwise discard the too-small cookie (cookie++).",
        "stateSnapshot": "Match (1<-1), skip 1, match (2<-2), match (3<-5)",
        "highlight": "Smallest suitable cookie first"
      },
      {
        "step": 3,
        "title": "Return Content Count",
        "description": "Stop when either pointer reaches the end of its array and output content.",
        "stateSnapshot": "content = 3",
        "highlight": "O(n log n + m log m) total"
      }
    ],
    "timeComplexity": "O(n log n + m log m)",
    "timeComplexityExplanation": "Sorting greed[] and cookies[] takes O(n log n + m log m), and the two-pointer scan takes O(n + m).",
    "spaceComplexity": "O(log n + log m)",
    "spaceComplexityExplanation": "Dual-Pivot Quicksort stack space for Arrays.sort(int[]); the two-pointer loop itself uses O(1) extra space.",
    "visualizerUrl": "/visualizers/assign_cookies_greedy_visualizer.html",
    "addedDate": "2026-12-01",
    "solutions": [
      {
        "id": "greedy-two-pointers",
        "label": "Optimal Greedy + Sorting",
        "badge": "Optimal",
        "approach": "Sort both arrays ascending and match the smallest sufficient cookie to each child",
        "timeComplexity": "O(n log n + m log m)",
        "spaceComplexity": "O(log n + log m)",
        "visualizerUrl": "/visualizers/assign_cookies_greedy_visualizer.html"
      },
      {
        "id": "brute-force-backtracking",
        "label": "Brute Force Backtracking",
        "badge": "Brute Force",
        "approach": "Recursively try skipping each child or assigning every unused valid cookie",
        "timeComplexity": "O((m + 1)^n)",
        "spaceComplexity": "O(n + m)",
        "visualizerUrl": "/visualizers/assign_cookies_bruteforce_visualizer.html"
      }
    ],
    "keyObservations": [
      "Giving the smallest suitable cookie to the least-greedy child preserves larger cookies for greedier children.",
      "If a cookie is too small for greed[child], it is also too small for every remaining child."
    ],
    "importantPattern": "Sorting + Greedy Two Pointers",
    "commonMistakes": [
      "Advancing child++ when a cookie is too small instead of advancing cookie++.",
      "Using brute-force backtracking on large inputs (exponential TLE)."
    ],
    "optimalApproach": "Sort both arrays ascending and advance child & cookie together on match, or only cookie when too small.",
    "relatedProblems": [
      {
        "number": 9018,
        "title": "Maximum Non-Adjacent Picks of One Dish Type",
        "difficulty": "Easy"
      },
      {
        "number": 2259,
        "title": "Largest Number by Deleting Given Digit",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/assign-cookies/"
  },
  {
    "id": "maximum-non-adjacent-picks-dish-type",
    "number": 9018,
    "title": "Maximum Non-Adjacent Picks of One Dish Type",
    "slug": "maximum-non-adjacent-picks-dish-type",
    "difficulty": "Easy",
    "categories": [
      "Greedy",
      "Arrays",
      "Hashing & Sets"
    ],
    "description": "Given an array of dish types, choose dishes such that every chosen dish has the same type and no two chosen dishes are adjacent in the original array. Maximize the number of dishes chosen, and report the dish type and maximum count (ties break in favor of the smallest dish type).",
    "examples": [
      {
        "exampleNumber": 1,
        "type": "illustrative",
        "input": "dishes = [2, 1, 2, 2, 1, 2, 1]",
        "output": "1 3",
        "explanation": "Type 1 can pick non-adjacent indices [1, 4, 6] (count 3). Type 2 can pick [0, 2, 5] (count 3). Tie-breaking chooses the smaller type, 1."
      }
    ],
    "flowSteps": [
      {
        "step": 1,
        "title": "Collect Sorted Distinct Types",
        "description": "Insert all dish values into a TreeSet<Integer> so distinct types are visited in ascending order.",
        "stateSnapshot": "types = [1, 2]",
        "highlight": "Sorted TreeSet"
      },
      {
        "step": 2,
        "title": "Greedy Non-Adjacent Scan",
        "description": "For each type, scan left-to-right with selectedPrevious: pick if dishes[i] == type && !selectedPrevious, else reset selectedPrevious = false.",
        "stateSnapshot": "type = 1 -> picks [1, 4, 6] (count = 3)",
        "highlight": "Cooldown flag prevents adjacency"
      },
      {
        "step": 3,
        "title": "Update Best Type Strictly",
        "description": "Update bestCount and bestType only when count > bestCount so ties keep the smallest dish type.",
        "stateSnapshot": "bestType = 1, bestCount = 3",
        "highlight": "Strict > tie-break"
      }
    ],
    "timeComplexity": "O(n * d)",
    "timeComplexityExplanation": "For each of the d distinct dish types in TreeSet, scans the n-element array in O(n) time.",
    "spaceComplexity": "O(d)",
    "spaceComplexityExplanation": "Stores d distinct dish types in the TreeSet beyond the O(n) input array.",
    "visualizerUrl": "/visualizers/maximum_non_adjacent_picks_dish_type_visualizer.html",
    "addedDate": "2026-12-01",
    "solutions": [
      {
        "id": "treeset-greedy",
        "label": "Sorted TreeSet + Greedy Scan",
        "badge": "Greedy",
        "approach": "Iterate distinct types in ascending order and greedily pick earliest non-adjacent occurrences",
        "timeComplexity": "O(n * d)",
        "spaceComplexity": "O(d)",
        "visualizerUrl": "/visualizers/maximum_non_adjacent_picks_dish_type_visualizer.html"
      }
    ],
    "keyObservations": [
      "Picking the earliest eligible occurrence of a fixed type is always optimal by the greedy exchange argument.",
      "Iterating a TreeSet in ascending order with strict count > bestCount automatically breaks ties by smallest type."
    ],
    "importantPattern": "Greedy Cooldown Flag + Sorted Distinct Keys",
    "commonMistakes": [
      "Using >= instead of > when updating bestType, breaking ties toward larger dish IDs.",
      "Forgetting to reset selectedPrevious = false when skipping a blocked or non-matching dish."
    ],
    "optimalApproach": "Collect distinct types in a TreeSet, run a left-to-right greedy scan with selectedPrevious per type, and keep the strict maximum.",
    "relatedProblems": [
      {
        "number": 455,
        "title": "Assign Cookies",
        "difficulty": "Easy"
      },
      {
        "number": 9017,
        "title": "Oil Tank Minimum Disturbances",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": ""
  },
  {
    "id": "buy-two-chocolates",
    "number": 2706,
    "title": "Buy Two Chocolates",
    "slug": "buy-two-chocolates",
    "difficulty": "Easy",
    "categories": [
      "Arrays",
      "Greedy"
    ],
    "description": "Given an integer array prices representing the prices of chocolates and an integer money representing your initial budget, buy exactly two different chocolates so that the total cost is minimized and you end up with non-negative leftover money. Return the leftover money, or return money unchanged if you cannot afford two chocolates (or fewer than 2 chocolates exist).",
    "examples": [
      {
        "exampleNumber": 1,
        "type": "illustrative",
        "input": "prices = [1, 2, 2], money = 3",
        "output": "0",
        "explanation": "The two cheapest chocolates cost 1 + 2 = 3, leaving 3 - 3 = 0."
      },
      {
        "exampleNumber": 2,
        "type": "illustrative",
        "input": "prices = [3, 2, 3], money = 3",
        "output": "3",
        "explanation": "The two cheapest chocolates cost 2 + 3 = 5 > 3, so you cannot afford two chocolates and keep 3."
      }
    ],
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Two Minimums",
        "description": "Set smallest = Integer.MAX_VALUE and secondSmallest = Integer.MAX_VALUE before streaming prices.",
        "stateSnapshot": "smallest = MAX_VALUE, secondSmallest = MAX_VALUE",
        "highlight": "O(1) space state"
      },
      {
        "step": 2,
        "title": "Single-Pass Demotion & Update",
        "description": "For each price: if price < smallest, demote smallest to secondSmallest first and set smallest = price; else if price < secondSmallest, update secondSmallest = price.",
        "stateSnapshot": "prices=[6,4,1,5,2] -> smallest=1, secondSmallest=2",
        "highlight": "Demote #1 before overwriting"
      },
      {
        "step": 3,
        "title": "Budget Checkout",
        "description": "If n < 2 return money; otherwise compute total = smallest + secondSmallest and return total <= money ? money - total : money.",
        "stateSnapshot": "total = 3 <= 10 -> return 7",
        "highlight": "Exact <= boundary"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Streams each of the n prices once with at most two integer comparisons per element (Brute Force checks all n(n-1)/2 pairs in O(n^2)).",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Maintains only two scalar minimum variables without allocating an input array.",
    "visualizerUrl": "/visualizers/buy_two_chocolates_one_pass_visualizer.html",
    "addedDate": "2026-12-01",
    "solutions": [
      {
        "id": "one-pass-optimal",
        "label": "Optimal One Pass (Two Minimums)",
        "badge": "Optimal",
        "approach": "Stream prices once while tracking smallest and secondSmallest without allocating an array",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/buy_two_chocolates_one_pass_visualizer.html"
      },
      {
        "id": "brute-force-pairs",
        "label": "Brute Force (Nested Pairs)",
        "badge": "Brute Force",
        "approach": "Check all distinct pairs (i < j) with nested loops to find minCost",
        "timeComplexity": "O(n^2)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/buy_two_chocolates_bruteforce_visualizer.html"
      }
    ],
    "keyObservations": [
      "Only the two smallest prices matter; sorting all n elements is unnecessary.",
      "Assigning secondSmallest = smallest before smallest = price preserves the old minimum and naturally handles duplicate minimums."
    ],
    "importantPattern": "Single-Pass Top-2 Minimums",
    "commonMistakes": [
      "Overwriting smallest before saving it into secondSmallest.",
      "Using < instead of <= when checking total <= money (exact budget match leaves 0 leftover)."
    ],
    "optimalApproach": "Track smallest and secondSmallest in a single O(n) pass with O(1) space, then return money - total if n >= 2 and total <= money.",
    "relatedProblems": [
      {
        "number": 455,
        "title": "Assign Cookies",
        "difficulty": "Easy"
      },
      {
        "number": 121,
        "title": "Best Time to Buy and Sell Stock",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/buy-two-chocolates/"
  },
  {
    "id": "maximum-sum-of-products",
    "number": 9019,
    "title": "Maximum Sum of Products",
    "slug": "maximum-sum-of-products",
    "difficulty": "Easy",
    "categories": [
      "Greedy",
      "Sorting",
      "Arrays"
    ],
    "description": "Given two integer arrays A and B of equal length n, you may rearrange the elements of both arrays to maximize the sum of products a[0]*b[0] + a[1]*b[1] + ... + a[n-1]*b[n-1]. Return the maximum possible sum (using 64-bit long arithmetic).",
    "examples": [
      {
        "exampleNumber": 1,
        "type": "illustrative",
        "input": "A = [1, 4, 2], B = [5, 2, 3]",
        "output": "28",
        "explanation": "Sorting both ascending gives A = [1, 2, 4] and B = [2, 3, 5]. The maximum dot product is 1*2 + 2*3 + 4*5 = 28."
      },
      {
        "exampleNumber": 2,
        "type": "illustrative",
        "input": "A = [-3, 2, -1], B = [-4, 1, 5]",
        "output": "21",
        "explanation": "Sorting both ascending gives [-3, -1, 2] and [-4, 1, 5], yielding (-3)*(-4) + (-1)*1 + 2*5 = 21."
      }
    ],
    "flowSteps": [
      {
        "step": 1,
        "title": "Sort Both Arrays Ascending",
        "description": "Call Arrays.sort(a) and Arrays.sort(b) so elements align in matching order.",
        "stateSnapshot": "a = [1, 2, 4], b = [2, 3, 5]",
        "highlight": "Rearrangement Inequality"
      },
      {
        "step": 2,
        "title": "Accumulate 64-bit Dot Product",
        "description": "Loop i = 0..n-1 and accumulate sum += (long) a[i] * b[i].",
        "stateSnapshot": "2 + 6 + 20 = 28",
        "highlight": "(long) cast prevents overflow"
      },
      {
        "step": 3,
        "title": "Return Maximum Sum",
        "description": "Print sum (automatically 0 when n == 0).",
        "stateSnapshot": "sum = 28",
        "highlight": "O(n log n) total"
      }
    ],
    "timeComplexity": "O(n log n)",
    "timeComplexityExplanation": "Sorting both arrays takes O(n log n) time and the dot-product pass takes O(n) (Brute Force permutation backtracking takes O(n! * n)).",
    "spaceComplexity": "O(log n)",
    "spaceComplexityExplanation": "Java's Dual-Pivot Quicksort on int[] uses O(log n) stack space, while the dot-product loop uses O(1) extra space.",
    "visualizerUrl": "/visualizers/maximum_sum_of_products_greedy_visualizer.html",
    "addedDate": "2026-12-02",
    "solutions": [
      {
        "id": "greedy-sort-both",
        "label": "Optimal Greedy (Sort Both Arrays)",
        "badge": "Optimal",
        "approach": "Sort both A and B ascending and sum corresponding products a[i] * b[i]",
        "timeComplexity": "O(n log n)",
        "spaceComplexity": "O(log n)",
        "visualizerUrl": "/visualizers/maximum_sum_of_products_greedy_visualizer.html"
      },
      {
        "id": "brute-force-backtracking",
        "label": "Brute Force (Backtracking Permutations)",
        "badge": "Brute Force",
        "approach": "Fix A and recursively try all n! permutations of B using boolean[] used",
        "timeComplexity": "O(n! * n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/maximum_sum_of_products_bruteforce_visualizer.html"
      }
    ],
    "keyObservations": [
      "By the Rearrangement Inequality, sorting both arrays in the same order (both ascending or both descending) maximizes the sum of products even when negative numbers are present.",
      "Casting (long) a[i] * b[i] avoids 32-bit int overflow, and initializing best = Long.MIN_VALUE in backtracking handles negative maximum sums."
    ],
    "importantPattern": "Rearrangement Inequality (Same-Order Greedy Sort)",
    "commonMistakes": [
      "Sorting one array ascending and the other descending (which minimizes rather than maximizes the sum of products).",
      "Initializing best = 0 in brute-force backtracking, which fails when all achievable sums are negative."
    ],
    "optimalApproach": "Sort both arrays ascending with Arrays.sort() and accumulate sum += (long) a[i] * b[i] in a single pass.",
    "relatedProblems": [
      {
        "number": 455,
        "title": "Assign Cookies",
        "difficulty": "Easy"
      },
      {
        "number": 2706,
        "title": "Buy Two Chocolates",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": ""
  },
  {
    "id": "maximum-sum-of-triplet-middles",
    "number": 9020,
    "title": "Maximum Sum of Triplet Middles",
    "slug": "maximum-sum-of-triplet-middles",
    "difficulty": "Medium",
    "categories": [
      "Greedy",
      "Sorting",
      "Arrays"
    ],
    "description": "Given an integer array a of length n where n is divisible by 3, partition all n numbers into n / 3 triplets. For each triplet (x <= y <= z), add its middle value y to your score. Maximize the total sum of triplet middles.",
    "examples": [
      {
        "exampleNumber": 1,
        "type": "illustrative",
        "input": "a = [2, 4, 1, 5, 3, 6]",
        "output": "8",
        "explanation": "Sorting gives [1, 2, 3, 4, 5, 6]. Forming triplets (1, 5, 6) -> 5 and (2, 3, 4) -> 3 yields 5 + 3 = 8."
      },
      {
        "exampleNumber": 2,
        "type": "illustrative",
        "input": "a = [9, 8, 7, 6, 5, 1, 2, 3, 4]",
        "output": "18",
        "explanation": "Sorted [1..9], pick indices n-2=7 (8), n-4=5 (6), n-6=3 (4) -> 8 + 6 + 4 = 18."
      }
    ],
    "flowSteps": [
      {
        "step": 1,
        "title": "Validate Divisibility by 3",
        "description": "Check if n % 3 != 0; if so, print an error message and exit early.",
        "stateSnapshot": "n = 6 -> 6 % 3 == 0 (2 triplets)",
        "highlight": "Input guard"
      },
      {
        "step": 2,
        "title": "Sort Array Ascending",
        "description": "Call Arrays.sort(a) so the smallest n/3 elements can be sacrificed as triplet minimums.",
        "stateSnapshot": "a = [1, 2, 3, 4, 5, 6]",
        "highlight": "O(n log n) sort"
      },
      {
        "step": 3,
        "title": "Select n/3 Middles Backward",
        "description": "Start index = n - 2 and loop n / 3 times: sum += a[index]; index -= 2.",
        "stateSnapshot": "a[4]=5 + a[2]=3 = 8",
        "highlight": "Upper-bound optimal"
      }
    ],
    "timeComplexity": "O(n log n)",
    "timeComplexityExplanation": "Sorting a[] takes O(n log n) time and selecting n/3 middles takes O(n) (Brute Force triplet backtracking takes super-exponential time).",
    "spaceComplexity": "O(log n)",
    "spaceComplexityExplanation": "Java's Dual-Pivot Quicksort on int[] uses O(log n) stack space, while the selection loop uses O(1) extra space.",
    "visualizerUrl": "/visualizers/maximum_sum_of_triplet_middles_greedy_visualizer.html",
    "addedDate": "2026-12-02",
    "solutions": [
      {
        "id": "greedy-sort-select",
        "label": "Optimal Greedy (Sort & Select)",
        "badge": "Optimal",
        "approach": "Sort a[] ascending and sum n/3 elements at indices n-2, n-4, ...",
        "timeComplexity": "O(n log n)",
        "spaceComplexity": "O(log n)",
        "visualizerUrl": "/visualizers/maximum_sum_of_triplet_middles_greedy_visualizer.html"
      },
      {
        "id": "brute-force-triplets",
        "label": "Brute Force (Triplet Backtracking)",
        "badge": "Brute Force",
        "approach": "Try all unused triplets (i < j < k), sort each triplet to extract triplet[1], and recurse",
        "timeComplexity": "O(3^n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/maximum_sum_of_triplet_middles_bruteforce_visualizer.html"
      }
    ],
    "keyObservations": [
      "Sacrifice the smallest n/3 elements as the minimums of each triplet and pair the upper 2n/3 elements as (b, c) from largest to smallest.",
      "The middles are always at indices n - 2, n - 4, ..., n - 2*(n/3) after sorting ascending (same core idea as LC 1561)."
    ],
    "importantPattern": "Greedy Triplet Pairing (Sort & Step by 2)",
    "commonMistakes": [
      "Partitioning the sorted array into contiguous chunks [0..2], [3..5] instead of sacrificing the smallest n/3 elements.",
      "Initializing best = 0 in recursive brute force, which clamps all-negative inputs to 0."
    ],
    "optimalApproach": "Sort the array ascending and sum the n/3 elements at indices n - 2, n - 4, ... into a 64-bit long.",
    "relatedProblems": [
      {
        "number": 9019,
        "title": "Maximum Sum of Products",
        "difficulty": "Easy"
      },
      {
        "number": 455,
        "title": "Assign Cookies",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/maximum-number-of-coins-you-can-get/"
  },
  {
    "id": "minimum-cost-make-array-zero",
    "number": 9021,
    "title": "Minimum Cost to Make Array Zero",
    "slug": "minimum-cost-make-array-zero",
    "difficulty": "Medium",
    "categories": [
      "Greedy",
      "Divide and Conquer",
      "Arrays"
    ],
    "description": "Given an array of n non-negative integers and two operation costs X and Y, find the minimum total cost to make all elements zero.\n\nOperation 1 (cost X): Choose a contiguous subarray and subtract 1 from every element in it (no element may become negative).\nOperation 2 (cost Y): Choose one element and set it to 0.",
    "inputFormat": "n = int, X = long, Y = long, a = [int]",
    "outputFormat": "long (minimum total cost)",
    "constraints": [
      "0 <= n <= 5000",
      "0 <= a[i], X, Y <= 10^9"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "type": "illustrative",
        "input": "n = 3, X = 2, Y = 5, a = [1, 2, 1]",
        "output": "4",
        "explanation": "Decrement the entire array [1, 2, 1] once (cost 2) to [0, 1, 0], then decrement [1] once (cost 2) to [0, 0, 0]. Total cost = 4."
      },
      {
        "exampleNumber": 2,
        "type": "illustrative",
        "input": "n = 5, X = 2, Y = 3, a = [2, 5, 2, 6, 2]",
        "output": "10",
        "explanation": "Slice base layer 2 across [0..4] (cost 2 * 2 = 4), then individually zero the two remaining spires 5 and 6 (cost 3 + 3 = 6). Total = 10."
      }
    ],
    "approach": "For subarray a[l..r] with inherited horizontal baseline `base`, compare two choices: (1) zero all elements individually for (r - l + 1) * Y, or (2) subtract horizontal layers down to minValue for (minValue - base) * X, split at indices where a[i] == minValue, and recursively solve each positive island with new baseline minValue.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Option 1 Baseline",
        "description": "Compute individual zeroing cost best = (r - l + 1) * Y.",
        "stateSnapshot": "best = len * Y",
        "highlight": "Opt 1"
      },
      {
        "step": 2,
        "title": "Find Section Minimum",
        "description": "Scan a[l..r] to find minValue and slice (minValue - base) * X.",
        "stateSnapshot": "decCost = (minValue - base) * X",
        "highlight": "Slice"
      },
      {
        "step": 3,
        "title": "Split & Recurse",
        "description": "Split around a[i] == minValue and add solve(start, i - 1, minValue).",
        "stateSnapshot": "return Math.min(best, decCost)",
        "highlight": "Divide & Conquer"
      }
    ],
    "timeComplexity": "O(n²)",
    "timeComplexityExplanation": "Each recursive call eliminates at least one element (a[i] == minValue), so recursion depth is at most n and each level scans at most O(n) elements.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Recursion call stack depth is at most n; no auxiliary arrays are allocated.",
    "visualizerUrl": "/visualizers/minimum_cost_make_array_zero_recursive_greedy_visualizer.html",
    "addedDate": "2026-12-02",
    "solutions": [
      {
        "id": "recursive-greedy",
        "label": "Recursive Greedy / Divide & Conquer",
        "badge": "Optimal",
        "approach": "Compare individual zeroing (len * Y) vs horizontal layer slicing ((minValue - base) * X) + recursive subproblems on positive islands",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(n) Stack",
        "visualizerUrl": "/visualizers/minimum_cost_make_array_zero_recursive_greedy_visualizer.html"
      }
    ],
    "keyObservations": [
      "Passing `base` avoids mutating the input array or allocating subarray copies.",
      "Once any element hits 0, no future horizontal subarray decrement can cross it, splitting the problem into independent islands."
    ],
    "importantPattern": "Horizontal Layer Slicing (Divide & Conquer on Minimum)",
    "commonMistakes": [
      "Using partial horizontal decrements (< minValue - base) which is never optimal compared to either 0 decrements or full slicing to minValue.",
      "Integer overflow when multiplying (r - l + 1) * Y or (minValue - base) * X without casting to long."
    ],
    "optimalApproach": "Recursive divide-and-conquer comparing (r - l + 1) * Y against (minValue - base) * X plus recursive subproblems.",
    "relatedProblems": [
      {
        "number": 9020,
        "title": "Maximum Sum of Triplet Middles",
        "difficulty": "Easy"
      },
      {
        "number": 9019,
        "title": "Maximum Sum of Products",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://codeforces.com/problemset/problem/448/C"
  },
  {
    "id": "minimum-work-transport-wine-between-houses",
    "number": 9022,
    "title": "Minimum Work to Transport Wine Between Houses",
    "slug": "minimum-work-transport-wine-between-houses",
    "difficulty": "Medium",
    "categories": [
      "Greedy",
      "Prefix Sum",
      "Arrays"
    ],
    "description": "There are N houses arranged in a line, each with a net wine balance (positive = surplus bottles to sell, negative = bottles needed, zero = neutral). The total sum of balances is 0.\n\nMoving one bottle of wine across one adjacent house edge costs 1 unit of work. Find the minimum total work required to satisfy all houses.",
    "inputFormat": "n = int, balance = [long]",
    "outputFormat": "long (minimum total work)",
    "constraints": [
      "0 <= n <= 10^5",
      "-1000 <= balance[i] <= 1000",
      "sum(balance) == 0"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "type": "official",
        "input": "n = 5, balance = [5, -4, 1, -3, 1]",
        "output": "9",
        "explanation": "Running prefix sums across the 4 edges are 5, 1, 2, -1. Total work = |5| + |1| + |2| + |-1| = 9."
      },
      {
        "exampleNumber": 2,
        "type": "illustrative",
        "input": "n = 3, balance = [5, -4, 1]",
        "output": "6",
        "explanation": "Edge 0 carries |5| = 5 bottles right, edge 1 carries |1| = 1 bottle right; final house has no right edge. Total = 6."
      }
    ],
    "approach": "Maintain a running prefix sum `prefix` while scanning houses from left to right. At each house i < n - 1, `|prefix|` bottles must cross the edge between house i and house i + 1, so accumulate `work += Math.abs(prefix)`.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Stream House Balance",
        "description": "Add each house's signed balance directly into `prefix`.",
        "stateSnapshot": "prefix += sc.nextLong()",
        "highlight": "Prefix Sum"
      },
      {
        "step": 2,
        "title": "Guard Final House",
        "description": "Check `i < n - 1` since the last house has no right edge.",
        "stateSnapshot": "if (i < n - 1)",
        "highlight": "Edge Guard"
      },
      {
        "step": 3,
        "title": "Accumulate Edge Flow",
        "description": "Add `Math.abs(prefix)` bottles crossing edge i to `work`.",
        "stateSnapshot": "work += Math.abs(prefix)",
        "highlight": "Work"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single pass reads each of the n balances once with O(1) arithmetic per house.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Streams balances directly from input into scalar variables `prefix` and `work` without allocating any arrays.",
    "visualizerUrl": "/visualizers/wine_transport_optimized_visualizer.html",
    "addedDate": "2026-12-02",
    "solutions": [
      {
        "id": "optimized-prefix-sum",
        "label": "Optimized (Running Prefix Sum)",
        "badge": "Optimal",
        "approach": "Stream each house balance directly into a running `prefix` and accumulate `|prefix|` for every edge i < n - 1 in O(n) time and O(1) space",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/wine_transport_optimized_visualizer.html"
      },
      {
        "id": "brute-force-prefix",
        "label": "Brute Force (Recompute Prefix per Edge)",
        "badge": "Brute Force",
        "approach": "Store all balances in `long[n]` and recompute `balance[0] + ... + balance[edge]` from scratch for each edge",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(1) Aux",
        "visualizerUrl": "/visualizers/wine_transport_bruteforce_visualizer.html"
      }
    ],
    "keyObservations": [
      "The net flow across the edge between house i and house i + 1 must equal `prefixSum[i]`, so at least `|prefixSum[i]|` bottles must cross it.",
      "Shipping strictly in one direction per edge achieves the lower bound `sum(|prefixSum[i]|)`."
    ],
    "importantPattern": "Edge Cut Flow / Running Prefix Sum",
    "commonMistakes": [
      "Using 32-bit `int` instead of 64-bit `long` for `prefix` and `work` (can overflow when n = 10^5).",
      "Forgetting to guard `i < n - 1` or recomputing prefix sums in O(n²)."
    ],
    "optimalApproach": "Single-pass streaming running prefix sum accumulating `Math.abs(prefix)` for `0 <= i < n - 1`.",
    "relatedProblems": [
      {
        "number": 9021,
        "title": "Minimum Cost to Make Array Zero",
        "difficulty": "Medium"
      },
      {
        "number": 9019,
        "title": "Maximum Sum of Products",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://www.spoj.com/problems/GERGOVIA/"
  },
  {
    "id": "valid-parenthesis-string",
    "number": 678,
    "title": "Valid Parenthesis String",
    "slug": "valid-parenthesis-string",
    "difficulty": "Medium",
    "categories": [
      "Strings",
      "Greedy",
      "Recursion"
    ],
    "description": "Given a string s containing only three types of characters: '(', ')' and '*', return true if s is valid.\n\nThe following rules define a valid string:\n• Any left parenthesis '(' must have a corresponding right parenthesis ')'.\n• Any right parenthesis ')' must have a corresponding left parenthesis '('.\n• Left parenthesis '(' must go before the corresponding right parenthesis ')'.\n• '*' could be treated as a single right parenthesis ')', a single left parenthesis '(', or an empty string \"\".",
    "inputFormat": "s = string",
    "outputFormat": "boolean",
    "constraints": [
      "1 <= s.length <= 100",
      "s[i] is '(', ')' or '*'"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "type": "official",
        "input": "s = \"()\"",
        "output": "true",
        "explanation": "Standard balanced parentheses with no wildcards."
      },
      {
        "exampleNumber": 2,
        "type": "official",
        "input": "s = \"(*)\"",
        "output": "true",
        "explanation": "Treat '*' as empty string \"\" to form \"()\"."
      },
      {
        "exampleNumber": 3,
        "type": "official",
        "input": "s = \"(*))\"",
        "output": "true",
        "explanation": "Treat '*' as '(' to form \"(())\"."
      }
    ],
    "approach": "Recursively scan the string with an unmatched open-parenthesis counter `balance`. Prune immediately if `balance < 0`. On '*', branch 3 ways (`balance + 1`, `balance - 1`, `balance`) and short-circuit if any branch returns true.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Prune Negative Balance",
        "description": "If `balance < 0`, return false immediately.",
        "stateSnapshot": "if (balance < 0) return false",
        "highlight": "Prune"
      },
      {
        "step": 2,
        "title": "Base Case at End",
        "description": "When `index == s.length()`, return `balance == 0`.",
        "stateSnapshot": "return balance == 0",
        "highlight": "Base"
      },
      {
        "step": 3,
        "title": "3-Way Wildcard Branch",
        "description": "On '*', try '(' (+1), ')' (-1), and \"\" (0) with short-circuiting.",
        "stateSnapshot": "isValid(idx+1, bal+1) || bal-1 || bal",
        "highlight": "Backtrack"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single pass over the string tracking [low, high] bounds in O(1) per character (DP: O(n²), Brute Force: O(3^k * n)).",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Greedy uses only two scalar bounds `low` and `high` (DP: O(n²), Brute Force: O(n) stack).",
    "visualizerUrl": "/visualizers/valid_parenthesis_string_greedy_visualizer.html",
    "addedDate": "2026-12-02",
    "solutions": [
      {
        "id": "greedy-balance-range",
        "label": "Optimal Greedy ([low, high] Range)",
        "badge": "Optimal",
        "approach": "Track the contiguous interval [low, high] of possible open-parenthesis counts in one left-to-right pass, clamping low >= 0",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/valid_parenthesis_string_greedy_visualizer.html"
      },
      {
        "id": "dp-reachability-matrix",
        "label": "Dynamic Programming (2D Matrix)",
        "badge": "DP",
        "approach": "Fill boolean dp[n + 1][n + 1] where dp[i][b] means balance b is reachable after prefix s[0..i-1]",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(n²)",
        "visualizerUrl": "/visualizers/valid_parenthesis_string_dp_visualizer.html"
      },
      {
        "id": "brute-force-backtracking",
        "label": "Brute Force (3-Way Backtracking)",
        "badge": "Brute Force",
        "approach": "Recursively try '(', ')', and \"\" for each '*' wildcard while pruning balance < 0",
        "timeComplexity": "O(3^k * n)",
        "spaceComplexity": "O(n) Stack",
        "visualizerUrl": "/visualizers/valid_parenthesis_string_bruteforce_visualizer.html"
      }
    ],
    "keyObservations": [
      "A prefix with `balance < 0` can never recover regardless of future characters, enabling immediate pruning.",
      "Passing `String s` and `(index, balance)` avoids allocating new strings on every branch."
    ],
    "importantPattern": "Wildcard 3-Way Backtracking / Balance Range",
    "commonMistakes": [
      "Forgetting to prune `balance < 0`, which allows invalid strings like \")(\" to be compensated later.",
      "Only checking `balance == 0` at the end without tracking whether `balance` dipped negative mid-string."
    ],
    "optimalApproach": "Track the [minOpen, maxOpen] range of possible unmatched '(' in a single O(n) time, O(1) space greedy pass.",
    "relatedProblems": [
      {
        "number": 20,
        "title": "Valid Parentheses (Balanced Stack)",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/valid-parenthesis-string/"
  },
  {
    "id": "reshape-the-matrix",
    "number": 566,
    "title": "Reshape the Matrix",
    "slug": "reshape-the-matrix",
    "difficulty": "Easy",
    "categories": [
      "Arrays",
      "Matrix",
      "Simulation"
    ],
    "description": "In MATLAB, there is a handy function called `reshape` which can reshape an `m × n` matrix into a new one with a different size `r × c` keeping its original data.\n\nYou are given an `m × n` matrix `mat` and two integers `r` and `c` representing the number of rows and the number of columns of the wanted reshaped matrix.\n\nThe reshaped matrix should be filled with all the elements of the original matrix in the same row-traversing order as they were.\n\nIf the `reshape` operation with given parameters is possible and legal, output the new reshaped matrix; otherwise, output the original matrix.",
    "inputFormat": "mat: m × n integer matrix, r: integer target rows, c: integer target columns",
    "outputFormat": "r × c reshaped matrix, or original mat if m * n != r * c",
    "constraints": [
      "m == mat.length, n == mat[i].length",
      "1 <= m, n <= 100",
      "-1000 <= mat[i][j] <= 1000",
      "1 <= r, c <= 300"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "type": "illustrative",
        "input": "mat = [[1,2],[3,4]], r = 1, c = 4",
        "output": "[[1,2,3,4]]",
        "explanation": "Total elements m*n = 2*2 = 4 matches r*c = 1*4 = 4, so elements are placed row-by-row into a 1×4 matrix."
      },
      {
        "exampleNumber": 2,
        "type": "illustrative",
        "input": "mat = [[1,2],[3,4]], r = 2, c = 4",
        "output": "[[1,2],[3,4]]",
        "explanation": "m*n = 4 != r*c = 8, so reshaping is impossible and the original matrix is returned."
      }
    ],
    "approach": "First check whether `m * n == r * c`; if not, return `mat` immediately. Otherwise allocate an `r × c` matrix and maintain output write pointers `(row, col)` starting at `(0, 0)`. Iterate through `mat` in row-major order, write `mat[i][j]` into `res[row][col]`, increment `col`, and whenever `col == c`, reset `col = 0` and increment `row`.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Check Dimension Compatibility",
        "description": "Verify if m * n == r * c. If not, return mat immediately."
      },
      {
        "step": 2,
        "title": "Allocate Output & Counters",
        "description": "Create result[r][c] and initialize write counters row = 0, col = 0."
      },
      {
        "step": 3,
        "title": "Traverse Source Row-Major",
        "description": "Iterate i from 0 to m - 1 and j from 0 to n - 1 over mat[i][j]."
      },
      {
        "step": 4,
        "title": "Write & Advance Column",
        "description": "Assign result[row][col] = mat[i][j] and increment col += 1."
      },
      {
        "step": 5,
        "title": "Wrap Row Pointer",
        "description": "If col == c, reset col = 0 and increment row += 1."
      },
      {
        "step": 6,
        "title": "Return Reshaped Matrix",
        "description": "Return result after all m * n elements are placed."
      }
    ],
    "timeComplexity": "O(mn)",
    "timeComplexityExplanation": "Every cell in the m × n matrix is visited exactly once in row-major order, with O(1) work per element.",
    "spaceComplexity": "O(rc)",
    "spaceComplexityExplanation": "Allocates the r × c output matrix (matching m × n elements) and uses only O(1) extra space for row and col write counters.",
    "visualizerUrl": "/visualizers/reshape_the_matrix_visualizer.html",
    "addedDate": "2026-12-02",
    "solutions": [
      {
        "id": "traversal-counters",
        "label": "Traversal Counters",
        "badge": "Optimal",
        "approach": "Check m * n == r * c, then stream elements in row-major order using (row, col) write counters that wrap when col == c.",
        "timeComplexity": "O(mn)",
        "spaceComplexity": "O(rc)",
        "visualizerUrl": "/visualizers/reshape_the_matrix_visualizer.html"
      },
      {
        "id": "linear-index-mapping",
        "label": "Linear Index Mapping",
        "badge": "Stateless",
        "approach": "Treat both matrices as a 1D sequence: map each (i, j) to linear index k = i * n + j, then decode directly into result[k / c][k % c].",
        "timeComplexity": "O(mn)",
        "spaceComplexity": "O(rc)",
        "visualizerUrl": "/visualizers/reshape_the_matrix_linear_index_visualizer.html"
      }
    ],
    "keyObservations": [
      "Reshaping is valid if and only if m * n == r * c.",
      "Using incremental (row, col) counters avoids integer division and modulo operations per element.",
      "Row-major traversal preserves the exact linear order of elements across both matrices."
    ],
    "importantPattern": "2D Matrix Row-Major Flattening & Write-Pointer Wrapping",
    "commonMistakes": [
      "Forgetting to return the original matrix when m * n != r * c.",
      "Wrapping on n (source columns) instead of c (target columns).",
      "Checking mat[0].length without ensuring mat.length > 0."
    ],
    "optimalApproach": "Validate m * n == r * c in O(1), then copy elements in a single row-major pass using (row, col) write counters.",
    "relatedProblems": [
      {
        "number": 36,
        "title": "Valid Sudoku",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/reshape-the-matrix/"
  },
  {
    "id": "first-matching-character-from-both-ends",
    "number": 3884,
    "title": "First Matching Character From Both Ends",
    "slug": "first-matching-character-from-both-ends",
    "difficulty": "Easy",
    "categories": [
      "Strings",
      "Two Pointers"
    ],
    "addedDate": "2026-12-05",
    "visualizerUrl": "/visualizers/first_matching_character_two_pointers_visualizer.html",
    "description": "Given a string s of length n, find the smallest index i such that s[i] == s[n - i - 1]. Return that smallest index i if such a mirror pair exists, or -1 if no index satisfies the condition.",
    "examples": [
      {
        "exampleNumber": 1,
        "input": "s = \"abcacbd\"",
        "output": "1",
        "explanation": "At i = 0, s[0] = 'a' != s[6] = 'd'. At i = 1, s[1] = 'b' == s[5] = 'b', so 1 is the smallest matching index.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "s = \"abc\"",
        "output": "1",
        "explanation": "At i = 1, s[1] == s[3 - 1 - 1] == s[1] ('b'), so the middle index of an odd-length string always matches itself.",
        "type": "official"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Both approaches inspect at most n / 2 mirror pairs (or up to n indices in the brute-force loop) with O(1) work per comparison.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Only constant index variables (i, or left and right pointers) are maintained without auxiliary data structures.",
    "solutions": [
      {
        "id": "brute-force",
        "label": "Brute Force",
        "badge": "Approach 1 · Linear Scan",
        "approach": "Iterate i from 0 to n - 1 and directly check whether s.charAt(i) == s.charAt(n - i - 1); return the first matching i or -1.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/first_matching_character_brute_force_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Compute Length",
            "description": "Store n = s.length() and prepare to scan indices from left to right."
          },
          {
            "step": 2,
            "title": "Check Mirror Pair",
            "description": "For each i from 0 to n - 1, compare s.charAt(i) against s.charAt(n - i - 1)."
          },
          {
            "step": 3,
            "title": "Return First Match",
            "description": "Return i immediately on the first match, or -1 after the loop if no mirror pair matches."
          }
        ]
      },
      {
        "id": "two-pointers",
        "label": "Two Pointers",
        "badge": "Approach 2 · Optimal",
        "approach": "Initialize left = 0 and right = n - 1, advance both inward while left <= right, and return left as soon as s.charAt(left) == s.charAt(right).",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/first_matching_character_two_pointers_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Initialize Pointers",
            "description": "Set left = 0 and right = s.length() - 1 at opposite ends of the string."
          },
          {
            "step": 2,
            "title": "Compare & Converge",
            "description": "While left <= right, if s.charAt(left) == s.charAt(right), return left; otherwise increment left and decrement right."
          },
          {
            "step": 3,
            "title": "Handle No Match",
            "description": "If the pointers cross without finding a match, return -1."
          }
        ]
      }
    ],
    "keyObservations": [
      "Checking i against n - i - 1 is equivalent to moving two pointers inward from 0 and n - 1.",
      "Returning on the first match guarantees the smallest valid index i.",
      "For any odd-length string, the middle index i = n / 2 always satisfies s[i] == s[n - i - 1]."
    ],
    "importantPattern": "Symmetric Mirror Index & Two-Pointer Convergence",
    "commonMistakes": [
      "Using left < right instead of left <= right and missing the middle index on odd-length strings.",
      "Computing n - i instead of n - i - 1, causing an out-of-bounds access at i = 0."
    ],
    "optimalApproach": "Converge two pointers left = 0 and right = n - 1 while left <= right, returning left on the first character match in O(n) time and O(1) space.",
    "relatedProblems": [
      {
        "number": 125,
        "title": "Valid Palindrome",
        "difficulty": "Easy"
      },
      {
        "number": 344,
        "title": "Reverse String",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/first-matching-character-from-both-ends/"
  },
  {
    "id": "reverse-linked-list",
    "number": 206,
    "title": "Reverse Linked List",
    "slug": "reverse-linked-list",
    "difficulty": "Easy",
    "categories": [
      "Linked List",
      "Recursion"
    ],
    "addedDate": "2026-12-05",
    "visualizerUrl": "/visualizers/reverse_linked_list_iterative_visualizer.html",
    "description": "Given the head of a singly linked list, reverse the list in-place by flipping all next pointers and return the new head of the reversed list.",
    "examples": [
      {
        "exampleNumber": 1,
        "input": "head = [1, 2, 3, 4, 5]",
        "output": "[5, 4, 3, 2, 1]",
        "explanation": "Reversing every next pointer turns 1 -> 2 -> 3 -> 4 -> 5 into 5 -> 4 -> 3 -> 2 -> 1.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "head = [1, 2]",
        "output": "[2, 1]",
        "explanation": "Node 2 points to node 1, and node 1 points to null.",
        "type": "official"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Each node in the n-node singly linked list is visited and re-linked exactly once.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "The iterative three-pointer approach reverses links in place using O(1) extra space (while the recursive approach uses O(n) call-stack frames).",
    "solutions": [
      {
        "id": "iterative-three-pointers",
        "label": "Iterative (Three Pointers)",
        "badge": "Approach 1 · O(1) Space",
        "approach": "Maintain prev = null and curr = head. At each step save nextTemp = curr.next, point curr.next = prev, and advance prev = curr, curr = nextTemp.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/reverse_linked_list_iterative_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Initialize Pointers",
            "description": "Set prev = null and curr = head."
          },
          {
            "step": 2,
            "title": "Save Next & Flip Link",
            "description": "Store nextTemp = curr.next so the remaining list is not lost, then set curr.next = prev."
          },
          {
            "step": 3,
            "title": "Advance & Return Head",
            "description": "Move prev = curr and curr = nextTemp until curr is null; return prev as the new head."
          }
        ]
      },
      {
        "id": "recursive",
        "label": "Recursive",
        "badge": "Approach 2 · Call Stack",
        "approach": "Recursively reverse head.next to obtain newHead, then attach head.next.next = head and set head.next = null while unwinding.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/reverse_linked_list_recursive_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Base Case",
            "description": "If head == null or head.next == null, return head as the new head of the reversed list."
          },
          {
            "step": 2,
            "title": "Recurse on Tail",
            "description": "Call newHead = reverseList(head.next) to reverse everything after head."
          },
          {
            "step": 3,
            "title": "Rewire During Unwind",
            "description": "Set head.next.next = head and head.next = null to place head at the end and break the old forward link."
          }
        ]
      }
    ],
    "keyObservations": [
      "Saving curr.next before overwriting curr.next = prev prevents losing access to the rest of the list.",
      "In the recursive solution, head.next.next = head reverses the edge between head and its successor without needing a prev parameter.",
      "Setting head.next = null on the original head is essential to avoid creating a 2-node cycle."
    ],
    "importantPattern": "In-Place Pointer Reversal (Three Pointers / Recursive Unwind)",
    "commonMistakes": [
      "Overwriting curr.next = prev before saving curr.next, losing the rest of the list.",
      "Forgetting head.next = null in the recursive version, creating a cycle between the first two nodes."
    ],
    "optimalApproach": "Use the iterative three-pointer loop (prev, curr, nextTemp) to reverse every link in O(n) time and O(1) space.",
    "relatedProblems": [
      {
        "number": 141,
        "title": "Linked List Cycle (Floyd's Cycle Detection)",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/reverse-linked-list/"
  },
  {
    "id": "frequency-of-array-elements",
    "number": 9023,
    "title": "Frequency of Array Elements",
    "slug": "frequency-of-array-elements",
    "difficulty": "Easy",
    "categories": [
      "Arrays",
      "Hash Table"
    ],
    "addedDate": "2026-12-05",
    "visualizerUrl": "/visualizers/frequency_of_array_elements_linkedhashmap_visualizer.html",
    "description": "Given an integer array arr of length n, count how many times each distinct element appears in the array while preserving first-appearance order.",
    "examples": [
      {
        "exampleNumber": 1,
        "input": "arr = [1, 2, 2, 3, 1, 4, 2]",
        "output": "1 -> 2, 2 -> 3, 3 -> 1, 4 -> 1",
        "explanation": "1 appears 2 times, 2 appears 3 times, 3 appears 1 time, and 4 appears 1 time in order of first appearance.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "arr = [5, 5, 5]",
        "output": "5 -> 3",
        "explanation": "Only one distinct element (5) appears 3 times.",
        "type": "illustrative"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Using a LinkedHashMap performs O(1) average-time insertions/updates for each of the n elements.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "In the worst case where all elements are distinct, the LinkedHashMap stores n key-value entries.",
    "solutions": [
      {
        "id": "brute-force",
        "label": "Brute Force (Visited Array)",
        "badge": "Approach 1 · O(n²)",
        "approach": "Use a boolean[] visited array; for each unvisited index i, scan j from i + 1 to n - 1 to count duplicates and mark them visited.",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/frequency_of_array_elements_brute_force_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Allocate Visited Flags",
            "description": "Create boolean[] visited of size n initialized to false."
          },
          {
            "step": 2,
            "title": "Skip Counted Elements",
            "description": "For each i from 0 to n - 1, if visited[i] is true, skip it; otherwise start count = 1."
          },
          {
            "step": 3,
            "title": "Inner Duplicate Scan",
            "description": "Scan j from i + 1 to n - 1; whenever arr[j] == arr[i], mark visited[j] = true and increment count."
          }
        ]
      },
      {
        "id": "linkedhashmap",
        "label": "Optimized (LinkedHashMap)",
        "badge": "Approach 2 · O(n)",
        "approach": "Traverse the array once and update freq.put(x, freq.getOrDefault(x, 0) + 1) in a LinkedHashMap to count frequencies in insertion order.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/frequency_of_array_elements_linkedhashmap_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Create LinkedHashMap",
            "description": "Initialize an empty LinkedHashMap<Integer, Integer> to store element -> count while preserving first-seen order."
          },
          {
            "step": 2,
            "title": "Single-Pass Counting",
            "description": "For each element x in arr, increment its count using getOrDefault(x, 0) + 1."
          },
          {
            "step": 3,
            "title": "Emit Frequencies",
            "description": "Iterate map entries to read each distinct element and its total frequency."
          }
        ]
      }
    ],
    "keyObservations": [
      "LinkedHashMap preserves insertion order (first appearance), whereas HashMap has arbitrary iteration order.",
      "A boolean[] visited array avoids re-printing duplicates in the O(n²) brute-force approach."
    ],
    "importantPattern": "Frequency Counting via Hash Map",
    "commonMistakes": [
      "Printing duplicate counts multiple times in the nested-loop approach because a visited array was omitted.",
      "Using HashMap instead of LinkedHashMap when first-appearance output order is expected."
    ],
    "optimalApproach": "Stream through the array once into a LinkedHashMap with getOrDefault(x, 0) + 1 for O(n) average time.",
    "relatedProblems": [
      {
        "number": 217,
        "title": "Contains Duplicate",
        "difficulty": "Easy"
      },
      {
        "number": 347,
        "title": "Top K Frequent Elements",
        "difficulty": "Medium"
      },
      {
        "number": 387,
        "title": "First Unique Character in a String",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://www.geeksforgeeks.org/problems/frequency-of-array-elements-1587115620/1"
  },
  {
    "id": "first-unique-character-in-a-string",
    "number": 387,
    "title": "First Unique Character in a String",
    "slug": "first-unique-character-in-a-string",
    "difficulty": "Easy",
    "categories": [
      "Strings",
      "Hash Table"
    ],
    "addedDate": "2026-12-05",
    "visualizerUrl": "/visualizers/first_unique_character_frequency_array_visualizer.html",
    "description": "Given a lowercase English string s, find the first non-repeating character in it and return its 0-based index. If no such character exists, return -1.",
    "examples": [
      {
        "exampleNumber": 1,
        "input": "s = \"leetcode\"",
        "output": "0",
        "explanation": "The character 'l' at index 0 appears only once in \"leetcode\".",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "s = \"loveleetcode\"",
        "output": "2",
        "explanation": "'l' and 'o' repeat, whereas 'v' at index 2 has frequency 1.",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "s = \"aabb\"",
        "output": "-1",
        "explanation": "Every character repeats, so return -1.",
        "type": "official"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Two linear passes over the string of length n: one pass to tally counts in int[26], and one pass to locate the first index with count == 1.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "The fixed-size int[26] frequency array uses constant memory regardless of string length.",
    "solutions": [
      {
        "id": "brute-force",
        "label": "Brute Force",
        "badge": "Approach 1 · O(n²)",
        "approach": "For each index i, scan every index j from 0 to n - 1 (skipping j == i) to check if s.charAt(i) appears again; return the first i with no duplicate.",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/first_unique_character_brute_force_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Pick Candidate Index",
            "description": "Outer loop chooses index i from 0 to n - 1 and sets isUnique = true."
          },
          {
            "step": 2,
            "title": "Scan Full String",
            "description": "Inner loop checks every j != i; if s.charAt(j) == s.charAt(i), mark isUnique = false and break."
          },
          {
            "step": 3,
            "title": "Return First Unique",
            "description": "If isUnique remains true after the inner scan, return i; otherwise return -1 if the outer loop finishes."
          }
        ]
      },
      {
        "id": "frequency-array",
        "label": "Frequency Array (int[26])",
        "badge": "Approach 2 · Optimal O(n)",
        "approach": "Count occurrences of each lowercase letter in int[26] during pass 1, then scan s from left to right in pass 2 and return the first i where freq[s.charAt(i) - 'a'] == 1.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/first_unique_character_frequency_array_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Pass 1: Tally Counts",
            "description": "Iterate over every character c in s and increment freq[c - 'a']++."
          },
          {
            "step": 2,
            "title": "Pass 2: Check Order",
            "description": "Iterate i from 0 to n - 1 in original string order and check freq[s.charAt(i) - 'a'] == 1."
          },
          {
            "step": 3,
            "title": "Return Index or -1",
            "description": "Return the first matching index i, or -1 if no character has frequency 1."
          }
        ]
      }
    ],
    "keyObservations": [
      "Scanning the original string in pass 2 (rather than scanning freq[0..25]) guarantees finding the earliest index.",
      "Mapping lowercase letters via c - 'a' into int[26] gives O(1) space and avoids HashMap boxing overhead."
    ],
    "importantPattern": "Two-Pass Fixed-Alphabet Frequency Array",
    "commonMistakes": [
      "Scanning j from i + 1 in the brute-force approach, which fails to detect earlier occurrences of s[i].",
      "Iterating the frequency array alphabetically instead of iterating the string in index order."
    ],
    "optimalApproach": "Use a two-pass int[26] frequency array to count all characters first and then return the earliest index with count 1 in O(n) time and O(1) space.",
    "relatedProblems": [
      {
        "number": 242,
        "title": "Valid Anagram",
        "difficulty": "Easy"
      },
      {
        "number": 9023,
        "title": "Frequency of Array Elements",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/first-unique-character-in-a-string/"
  },
  {
    "id": "sort-an-array",
    "number": 912,
    "title": "Sort an Array (Merge Sort)",
    "slug": "sort-an-array",
    "difficulty": "Medium",
    "categories": [
      "Sorting",
      "Divide and Conquer"
    ],
    "addedDate": "2026-12-05",
    "visualizerUrl": "/visualizers/merge_sort_recursive_visualizer.html",
    "description": "Given an array of integers nums, sort the array in ascending order using Merge Sort with guaranteed O(n log n) time complexity—both recursively (top-down divide & conquer) and iteratively (bottom-up without recursion).",
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [38, 12, 27, 43, 9, 31, 18]",
        "output": "[9, 12, 18, 27, 31, 38, 43]",
        "explanation": "Recursively splitting into halves and merging sorted subarrays produces the sorted array.",
        "type": "illustrative"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [5, 2, 3, 1]",
        "output": "[1, 2, 3, 5]",
        "explanation": "Adjacent runs of size 1 merge into sorted pairs [2, 5] and [1, 3], then merge into [1, 2, 3, 5].",
        "type": "official"
      }
    ],
    "timeComplexity": "O(n log n)",
    "timeComplexityExplanation": "Both recursive top-down and iterative bottom-up merge sort perform log2(n) levels of merging, with O(n) linear merge work per level.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Merging two sorted subarrays requires O(n) auxiliary buffer space; iterative bottom-up avoids the O(log n) recursion stack.",
    "solutions": [
      {
        "id": "recursive-divide-and-conquer",
        "label": "Recursive (Divide & Conquer)",
        "badge": "Top-Down · O(log n) Stack",
        "approach": "Recursively split [left, right] at mid = left + (right - left) / 2, sort both halves, and merge them back in sorted order.",
        "timeComplexity": "O(n log n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/merge_sort_recursive_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Divide Range",
            "description": "If left >= right, return (1-element base case). Otherwise compute mid = left + (right - left) / 2."
          },
          {
            "step": 2,
            "title": "Sort Left & Right",
            "description": "Recursively sort [left, mid] and [mid + 1, right]."
          },
          {
            "step": 3,
            "title": "Merge Sorted Halves",
            "description": "Use two pointers on temporary left/right copies to write elements back into arr[left..right] in sorted order."
          }
        ]
      },
      {
        "id": "iterative-bottom-up",
        "label": "Iterative (Bottom-Up)",
        "badge": "Without Recursion · O(1) Stack",
        "approach": "Double subarray size width = 1, 2, 4, ... and merge adjacent pairs [left..mid] and [mid+1..right] using a single reusable temp[] buffer.",
        "timeComplexity": "O(n log n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/merge_sort_iterative_bottom_up_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Double Run Width",
            "description": "Allocate one reusable temp[] array of size n and loop width = 1, 2, 4, ... while width < n."
          },
          {
            "step": 2,
            "title": "Clamp Pair Bounds",
            "description": "For each left = 0, 2*width, ... while left + width < n, set mid = left + width - 1 and right = min(left + 2*width - 1, n - 1)."
          },
          {
            "step": 3,
            "title": "Merge Adjacent Runs",
            "description": "Merge [left..mid] and [mid+1..right] via temp[] into arr[left..right] without any recursion stack."
          }
        ]
      }
    ],
    "keyObservations": [
      "Merge Sort guarantees O(n log n) worst-case time and is a stable sort when using <= during merge.",
      "Bottom-up iterative merge sort eliminates the O(log n) recursion stack and reuses a single temp[] allocation."
    ],
    "importantPattern": "Divide & Conquer / Bottom-Up Two-Way Merge",
    "commonMistakes": [
      "Forgetting Math.min(left + 2 * width - 1, n - 1) in bottom-up merge sort when n is not a power of 2.",
      "Using < instead of <= when comparing left and right elements during merge, which breaks stability."
    ],
    "optimalApproach": "Use Divide & Conquer Merge Sort (or Bottom-Up Iterative Merge Sort with a single reusable temp[] array) for guaranteed O(n log n) stable sorting.",
    "relatedProblems": [
      {
        "number": 88,
        "title": "Merge Sorted Array",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/sort-an-array/"
  },
  {
    "id": "maximum-subarray-kadane-variant",
    "number": 9024,
    "title": "Maximum Subarray Sum — Kadane's Algorithm (Variant)",
    "slug": "maximum-subarray-kadane-variant",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Dynamic Programming"
    ],
    "addedDate": "2026-12-13",
    "visualizerUrl": "/visualizers/maximum_subarray_kadane_optimized_visualizer.html",
    "solutions": [
      {
        "id": "brute-force",
        "label": "Brute Force (Nested Loops)",
        "badge": "Approach 1 · O(n²)",
        "approach": "Initialize maxSum = Integer.MIN_VALUE so all-negative arrays still work. Use an outer loop for subarray start index i (0..n-1) with running sum = 0, and an inner loop for end index j (i..n-1) that extends sum += arr[j] and updates maxSum = Math.max(maxSum, sum) across all n(n + 1) / 2 subarrays.",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/maximum_subarray_brute_force_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Initialize Global Max",
            "description": "Set maxSum = Integer.MIN_VALUE before scanning any subarrays so negative elements can safely become the maximum.",
            "stateSnapshot": "int maxSum = Integer.MIN_VALUE;",
            "highlight": "Init"
          },
          {
            "step": 2,
            "title": "Anchor Start & Running Sum",
            "description": "For each start index i from 0 to n - 1, reset running sum = 0, avoiding a third innermost summation loop.",
            "stateSnapshot": "for (int i = 0; i < n; i++) { int sum = 0; ... }",
            "highlight": "Outer Loop"
          },
          {
            "step": 3,
            "title": "Extend Subarray & Update Best",
            "description": "For each end index j from i to n - 1, add sum += arr[j] and update maxSum = Math.max(maxSum, sum) in the Subarray Sums Matrix.",
            "stateSnapshot": "sum += arr[j]; maxSum = Math.max(maxSum, sum);",
            "highlight": "Inner Loop"
          }
        ]
      },
      {
        "id": "kadane-optimized",
        "label": "Optimized (Kadane's Algorithm)",
        "badge": "Approach 2 · O(n)",
        "approach": "Initialize currentSum = arr[0] and maxSum = arr[0] (never 0, preserving non-empty subarrays on all-negative inputs). For each index i from 1 to n - 1, choose currentSum = Math.max(arr[i], currentSum + arr[i]) (Start Fresh vs. Extend) and update maxSum = Math.max(maxSum, currentSum).",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/maximum_subarray_kadane_optimized_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Initialize with arr[0]",
            "description": "Set currentSum = arr[0] and maxSum = arr[0] so even all-negative arrays produce a valid non-empty subarray sum.",
            "stateSnapshot": "currentSum = arr[0]; maxSum = arr[0];",
            "highlight": "Init"
          },
          {
            "step": 2,
            "title": "Kadane 2-Option Gate",
            "description": "At index i, compare Option A (Start Fresh: arr[i]) vs. Option B (Extend: currentSum + arr[i]). Restarting happens whenever currentSum < 0.",
            "stateSnapshot": "currentSum = Math.max(arr[i], currentSum + arr[i]);",
            "highlight": "Decision Gate"
          },
          {
            "step": 3,
            "title": "Track Global Best",
            "description": "Update maxSum = Math.max(maxSum, currentSum) and optionally record curStart / bestStart / bestEnd to recover subarray indices.",
            "stateSnapshot": "maxSum = Math.max(maxSum, currentSum);",
            "highlight": "Best Sum"
          }
        ]
      }
    ],
    "description": "Given an integer array arr of length n containing signed integers (positive, negative, or zero), find the contiguous non-empty subarray with the largest sum and return its maximum sum.\n\nIncludes both Approach 1 (Brute Force O(n²) with Subarray Sums Matrix) and Approach 2 (Kadane's Algorithm O(n) with 0-baseline signed array stage, live active subarray bracket, and the 2-option Start Fresh vs. Extend decision gate).",
    "inputFormat": "n = int (n >= 1), arr = [int]",
    "outputFormat": "int (maximum contiguous non-empty subarray sum)",
    "constraints": [
      "1 <= n <= 10^5",
      "-10^4 <= arr[i] <= 10^4",
      "Subarray must contain at least one element (non-empty)"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "arr = [-2, 1, -3, 4, -1, 2, 1, -5, 4]",
        "output": "6",
        "explanation": "Restarts fresh at index 1 and index 3; reaches peak sum 6 on subarray [4, -1, 2, 1].",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "arr = [-1, -2, -3]",
        "output": "-1",
        "explanation": "Interview trap: all elements are negative, so initializing with arr[0] correctly returns -1 instead of 0.",
        "type": "illustrative"
      },
      {
        "exampleNumber": 3,
        "input": "arr = [-2, 1, -3, 4]",
        "output": "4",
        "explanation": "Restarts twice (at 1 and 4), and single element [4] beats all earlier subarrays.",
        "type": "illustrative"
      }
    ],
    "approach": "Initialize currentSum = arr[0] and maxSum = arr[0] (never 0, preserving non-empty subarrays on all-negative inputs). For each index i from 1 to n - 1, choose currentSum = Math.max(arr[i], currentSum + arr[i]) (Start Fresh vs. Extend) and update maxSum = Math.max(maxSum, currentSum).",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize with arr[0]",
        "description": "Set currentSum = arr[0] and maxSum = arr[0] so even all-negative arrays produce a valid non-empty subarray sum.",
        "stateSnapshot": "currentSum = arr[0]; maxSum = arr[0];",
        "highlight": "Init"
      },
      {
        "step": 2,
        "title": "Kadane 2-Option Gate",
        "description": "At index i, compare Option A (Start Fresh: arr[i]) vs. Option B (Extend: currentSum + arr[i]). Restarting happens whenever currentSum < 0.",
        "stateSnapshot": "currentSum = Math.max(arr[i], currentSum + arr[i]);",
        "highlight": "Decision Gate"
      },
      {
        "step": 3,
        "title": "Track Global Best",
        "description": "Update maxSum = Math.max(maxSum, currentSum) and optionally record curStart / bestStart / bestEnd to recover subarray indices.",
        "stateSnapshot": "maxSum = Math.max(maxSum, currentSum);",
        "highlight": "Best Sum"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single pass from i = 1 to n - 1 with two constant-time Math.max comparisons per element.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Compresses dp[i] into two scalar variables (currentSum and maxSum) with zero auxiliary DP array allocation.",
    "keyObservations": [
      "Choosing arr[i] > currentSum + arr[i] is mathematically equivalent to currentSum < 0 — discarding negative prefixes strictly improves future sums.",
      "dp[i] depends only on dp[i - 1], allowing O(n) space to be compressed into O(1) scalar variables.",
      "Adding curStart, bestStart, and bestEnd indices recovers the exact subarray slice alongside maxSum."
    ],
    "importantPattern": "Kadane's Algorithm (2-Option Decision Gate · Space-Compressed 1D DP)",
    "commonMistakes": [
      "Initializing maxSum = 0 or currentSum = 0, which wrongly returns 0 when all numbers in arr are negative.",
      "Starting the loop at i = 0 after already setting currentSum = arr[0], causing arr[0] to be counted twice."
    ],
    "optimalApproach": "Single-pass Kadane's Algorithm initialized at arr[0] with Math.max(arr[i], currentSum + arr[i]) for O(n) time and O(1) extra space.",
    "relatedProblems": [
      {
        "number": 53,
        "title": "Maximum Subarray (Max Inventory Increase)",
        "difficulty": "Medium"
      },
      {
        "number": 55,
        "title": "Jump Game",
        "difficulty": "Medium"
      },
      {
        "number": 121,
        "title": "Best Time to Buy and Sell Stock",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/maximum-subarray/"
  },
  {
    "id": "count-inversions",
    "number": 9025,
    "title": "Count Inversions",
    "slug": "count-inversions",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Sorting",
      "Divide and Conquer"
    ],
    "addedDate": "2026-12-15",
    "visualizerUrl": "/visualizers/count_inversions_merge_sort_visualizer.html",
    "description": "Given an integer array arr of length n, count the total number of inversion pairs (i, j) such that i < j and arr[i] > arr[j].\n\nUsing Divide & Conquer Merge Sort with a single pre-allocated reusable temp[] buffer, every time right-half element arr[j] < left-half element arr[i] during merge, all remaining elements arr[i..mid] form inversions with arr[j], adding (mid - i + 1) in O(1) bulk.",
    "inputFormat": "arr = [int] (n >= 0)",
    "outputFormat": "long (total count of inversion pairs i < j with arr[i] > arr[j])",
    "constraints": [
      "1 <= n <= 10^5",
      "-10^9 <= arr[i] <= 10^9",
      "Answer can reach n*(n-1)/2; use 64-bit long in Java"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "arr = [2, 4, 1, 3, 5]",
        "output": "3",
        "explanation": "Inversions are (2, 1), (4, 1), and (4, 3).",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "arr = [5, 4, 3, 2, 1]",
        "output": "10",
        "explanation": "Reverse-sorted array has maximum inversions n*(n-1)/2 = 5*4/2 = 10.",
        "type": "illustrative"
      },
      {
        "exampleNumber": 3,
        "input": "arr = [2, 2, 2]",
        "output": "0",
        "explanation": "Equal elements satisfy arr[i] <= arr[j], so strictly greater condition adds 0 inversions.",
        "type": "illustrative"
      }
    ],
    "approach": "Clone arr via Arrays.copyOf and allocate a single reusable temp[] array of size n. Recursively split [left..right] at mid, sum left inversions + right inversions, then in mergeAndCount compare sorted halves with <= so equal elements keep left precedence without false inversions, while arr[i] > arr[j] adds (mid - i + 1) cross-inversions.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Divide Range at Mid",
        "description": "Recursively split [left..right] around mid = left + (right - left) / 2 until single-element base cases return 0.",
        "stateSnapshot": "inv += sortAndCount(arr, temp, left, mid) + sortAndCount(arr, temp, mid + 1, right);",
        "highlight": "Divide & Recurse"
      },
      {
        "step": 2,
        "title": "Bulk Inversion Count on Cross-Swap",
        "description": "During merge, if arr[i] <= arr[j], copy arr[i] cleanly; otherwise arr[i] > arr[j] implies every element in arr[i..mid] exceeds arr[j], so add (mid - i + 1) to inv.",
        "stateSnapshot": "if (arr[i] <= arr[j]) temp[k++] = arr[i++]; else { temp[k++] = arr[j++]; inv += (mid - i + 1); }",
        "highlight": "inv += (mid - i + 1)"
      },
      {
        "step": 3,
        "title": "Write Back Merged Run",
        "description": "Flush leftover left/right elements into temp[] and copy temp[left..right] back into arr so parent merges receive sorted halves.",
        "stateSnapshot": "for (int p = left; p <= right; p++) arr[p] = temp[p];",
        "highlight": "Copy Back"
      }
    ],
    "timeComplexity": "O(n log n)",
    "timeComplexityExplanation": "Each of the log2(n) recursion levels merges O(n) elements with O(1) bulk inversion counting per element.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Uses a cloned working array, one reusable temp[n] buffer, and O(log n) recursion stack depth.",
    "keyObservations": [
      "Because [left..mid] and [mid+1..right] are already sorted before merging, arr[i] > arr[j] immediately implies arr[i..mid] are all strictly greater than arr[j].",
      "Using <= in arr[i] <= arr[j] preserves merge sort stability and ensures equal elements never count as inversions.",
      "Returning long prevents 32-bit integer overflow since worst-case n = 10^5 yields nearly 5 * 10^9 inversions."
    ],
    "importantPattern": "Modified Merge Sort (Divide & Conquer · Bulk Cross-Pair Counting)",
    "commonMistakes": [
      "Using strict < instead of <= in if (arr[i] <= arr[j]), which wrongly counts equal elements as inversions.",
      "Returning int instead of long when n is large, overflowing 32-bit signed integers.",
      "Allocating new subarrays inside every merge call instead of reusing a single temp[] buffer."
    ],
    "optimalApproach": "Modified Merge Sort with a single pre-allocated temp[] array and long accumulator adding (mid - i + 1) whenever arr[i] > arr[j].",
    "relatedProblems": [
      {
        "number": 912,
        "title": "Sort an Array (Merge Sort)",
        "difficulty": "Medium"
      },
      {
        "number": 315,
        "title": "Count of Smaller Numbers After Self",
        "difficulty": "Hard"
      },
      {
        "number": 493,
        "title": "Reverse Pairs",
        "difficulty": "Hard"
      }
    ],
    "leetcodeUrl": "https://www.geeksforgeeks.org/problems/inversion-of-array-1587115620/1"
  },
  {
    "id": "isomorphic-strings",
    "number": 205,
    "title": "Isomorphic Strings",
    "slug": "isomorphic-strings",
    "difficulty": "Easy",
    "categories": [
      "Strings",
      "Hashing"
    ],
    "addedDate": "2026-12-15",
    "visualizerUrl": "/visualizers/isomorphic_strings_last_seen_arrays_visualizer.html",
    "solutions": [
      {
        "id": "last-seen-arrays-256",
        "label": "Optimized Last-Seen Arrays (int[256])",
        "badge": "Optimal · O(n) · O(1) Space",
        "approach": "Fill two fixed int[256] arrays (lastS and lastT) with -1. At each index i, verify lastS[s.charAt(i)] == lastT[t.charAt(i)] (returning false immediately on mismatch), then record lastS[a] = i and lastT[b] = i.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/isomorphic_strings_last_seen_arrays_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Initialize lastS & lastT to -1",
            "description": "Allocate int[256] lastS and int[256] lastT and call Arrays.fill(..., -1) so unseen ASCII characters are distinguishable from index 0.",
            "stateSnapshot": "Arrays.fill(lastS, -1); Arrays.fill(lastT, -1);",
            "highlight": "Fixed O(1) Setup"
          },
          {
            "step": 2,
            "title": "Compare Last-Seen Positions",
            "description": "At index i, if lastS[a] != lastT[b], the character occurrence patterns diverge—set isomorphic = false and break.",
            "stateSnapshot": "if (lastS[a] != lastT[b]) { isomorphic = false; break; }",
            "highlight": "Signature Gate"
          },
          {
            "step": 3,
            "title": "Record Current Index i",
            "description": "Set lastS[a] = i and lastT[b] = i so future occurrences compare against this exact index.",
            "stateSnapshot": "lastS[a] = i; lastT[b] = i;",
            "highlight": "Update Last Seen"
          }
        ]
      },
      {
        "id": "two-way-hashmap",
        "label": "Two-Way HashMap (mapST & mapTS)",
        "badge": "Approach 1 · O(n) Avg · O(k) Space",
        "approach": "Maintain two HashMap<Character, Character> maps: mapST (s -> t) to check forward consistency and mapTS (t -> s) to catch reverse many-to-one collisions in O(n) average time.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(k)",
        "visualizerUrl": "/visualizers/isomorphic_strings_two_way_hashmap_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Check Forward Map (mapST)",
            "description": "Verify that if a is already in mapST, its mapped value equals b; otherwise a single source char maps to two targets.",
            "stateSnapshot": "if (mapST.containsKey(a) && mapST.get(a) != b) return false;",
            "highlight": "Forward Check"
          },
          {
            "step": 2,
            "title": "Check Reverse Map (mapTS)",
            "description": "Verify that if b is already in mapTS, its pre-image equals a; prevents two distinct chars in s from claiming the same char in t.",
            "stateSnapshot": "if (mapTS.containsKey(b) && mapTS.get(b) != a) return false;",
            "highlight": "Reverse Check"
          },
          {
            "step": 3,
            "title": "Record Bidirectional Pair",
            "description": "Insert (a -> b) into mapST and (b -> a) into mapTS.",
            "stateSnapshot": "mapST.put(a, b); mapTS.put(b, a);",
            "highlight": "Put Bijection"
          }
        ]
      }
    ],
    "description": "Given two strings s and t, determine if they are isomorphic.\n\nTwo strings s and t are isomorphic if the characters in s can be replaced to get t, preserving character order under a strict one-to-one bijection (every char in s maps consistently to one char in t, and no two distinct chars map to the same char; self-mapping is allowed).",
    "inputFormat": "s = string, t = string (equal length)",
    "outputFormat": "boolean (true if s and t are isomorphic, else false)",
    "constraints": [
      "1 <= s.length <= 5 * 10^4",
      "t.length == s.length",
      "s and t consist of any valid ASCII characters"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "s = \"egg\", t = \"add\"",
        "output": "true",
        "explanation": "'e' maps to 'a' and 'g' maps to 'd' consistently at indices 0, 1, and 2.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "s = \"f11\", t = \"b23\"",
        "output": "false",
        "explanation": "At index 2, '1' was previously seen at index 1 in s (lastS['1'] = 1) while '3' is unseen in t (lastT['3'] = -1), so 1 != -1.",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "s = \"paper\", t = \"title\"",
        "output": "true",
        "explanation": "Matches p->t, a->i, e->l, r->e; at index 2 both 'p' and 't' share previous occurrence index 0.",
        "type": "official"
      }
    ],
    "approach": "Use two fixed int[256] arrays (lastS and lastT) filled with -1. At each index i, compare lastS[s.charAt(i)] == lastT[t.charAt(i)]: if unequal, return false; otherwise update both entries to i. For general Unicode inputs outside ASCII, use two HashMaps (mapST and mapTS).",
    "flowSteps": [
      {
        "step": 1,
        "title": "Fill Sentinels with -1",
        "description": "Initialize lastS[256] and lastT[256] to -1 so first-time characters do not collide with index 0.",
        "stateSnapshot": "Arrays.fill(lastS, -1); Arrays.fill(lastT, -1);",
        "highlight": "Init Sentinel"
      },
      {
        "step": 2,
        "title": "Verify Equal Previous Index",
        "description": "If lastS[a] != lastT[b] at index i, the two strings disagree on whether their characters appeared together earlier.",
        "stateSnapshot": "if (lastS[a] != lastT[b]) { isomorphic = false; break; }",
        "highlight": "Last-Seen Gate"
      },
      {
        "step": 3,
        "title": "Store Current Index i",
        "description": "Record lastS[a] = i and lastT[b] = i before advancing to the next position.",
        "stateSnapshot": "lastS[a] = i; lastT[b] = i;",
        "highlight": "Record i"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Constant-time 256-cell initialization plus a single linear scan of n character pairs with O(1) array lookups.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Uses two fixed-size int[256] arrays regardless of input length n (two HashMaps use O(k) space for k distinct characters).",
    "keyObservations": [
      "Checking only s -> t with a single HashMap fails on cases like s = \"badc\", t = \"baba\", where two distinct characters try to map to 'b'.",
      "Comparing last-seen indices enforces both forward uniqueness and reverse uniqueness in one expression: lastS[a] == lastT[b].",
      "Initializing arrays to -1 (not 0) prevents false matches between an unseen character and a character first seen at index 0."
    ],
    "importantPattern": "Bijection Verification / Last-Seen Index Signature (int[256] · Two-Way Map)",
    "commonMistakes": [
      "Using only one HashMap from s to t without checking reverse collisions from t to s.",
      "Leaving int[256] default-initialized to 0 instead of -1, confusing 'unseen' with index 0.",
      "Updating lastS[a] = i + 1 instead of i consistently—either works, but mixing 0-based and 1-based sentinel breaks comparisons."
    ],
    "optimalApproach": "Maintain two int[256] last-seen arrays initialized to -1 and verify lastS[a] == lastT[b] in one O(n) pass with O(1) extra space.",
    "relatedProblems": [
      {
        "number": 290,
        "title": "Word Pattern",
        "difficulty": "Easy"
      },
      {
        "number": 242,
        "title": "Valid Anagram",
        "difficulty": "Easy"
      },
      {
        "number": 383,
        "title": "Ransom Note",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/isomorphic-strings/"
  },
  {
    "id": "ransom-note",
    "number": 383,
    "title": "Ransom Note",
    "slug": "ransom-note",
    "difficulty": "Easy",
    "categories": [
      "Strings",
      "Hashing"
    ],
    "addedDate": "2026-12-15",
    "visualizerUrl": "/visualizers/ransom_note_frequency_array_visualizer.html",
    "solutions": [
      {
        "id": "frequency-array-26",
        "label": "Optimized Frequency Array (int[26])",
        "badge": "Optimal · O(n + m) · O(1) Space",
        "approach": "Count each lowercase letter of magazine into int[26] freq (+1), then iterate through ransomNote decrementing freq[ch - 'a']-- and returning false as soon as any bucket drops below 0.",
        "timeComplexity": "O(n + m)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/ransom_note_frequency_array_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Supply Pass: Count magazine (+1)",
            "description": "Allocate fixed int[26] freq and increment freq[magazine.charAt(i) - 'a']++ for every character in magazine.",
            "stateSnapshot": "freq[magazine.charAt(i) - 'a']++;",
            "highlight": "Pass 1 (+1)"
          },
          {
            "step": 2,
            "title": "Demand Pass: Consume ransomNote (-1)",
            "description": "For each ch in ransomNote, decrement freq[ch - 'a']-- to spend one available copy.",
            "stateSnapshot": "freq[ch - 'a']--;",
            "highlight": "Pass 2 (-1)"
          },
          {
            "step": 3,
            "title": "Early Negative Deficit Exit",
            "description": "If freq[ch - 'a'] < 0, magazine lacked enough copies of ch—return false immediately; otherwise finish and return true.",
            "stateSnapshot": "if (freq[ch - 'a'] < 0) return false;",
            "highlight": "Deficit < 0 Check"
          }
        ]
      },
      {
        "id": "brute-force-stringbuilder",
        "label": "Brute Force (StringBuilder Cutout)",
        "badge": "Approach 1 · O(n × m) · O(m) Space",
        "approach": "Copy magazine into a mutable StringBuilder available. For each character ch in ransomNote, search via available.indexOf(String.valueOf(ch)); if -1 return false, else remove it with available.deleteCharAt(index).",
        "timeComplexity": "O(n * m)",
        "spaceComplexity": "O(m)",
        "visualizerUrl": "/visualizers/ransom_note_bruteforce_stringbuilder_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Clone Magazine into StringBuilder",
            "description": "Create mutable StringBuilder available = new StringBuilder(magazine) so individual characters can be cut out.",
            "stateSnapshot": "StringBuilder available = new StringBuilder(magazine);",
            "highlight": "Mutable Pool"
          },
          {
            "step": 2,
            "title": "Linear Search with indexOf",
            "description": "Locate ch inside available; if index == -1, return false because no unused copy remains.",
            "stateSnapshot": "int index = available.indexOf(String.valueOf(ch));",
            "highlight": "Linear Scan"
          },
          {
            "step": 3,
            "title": "Cut Out via deleteCharAt",
            "description": "Remove the matched index (shifting trailing characters left) so each magazine letter is used at most once.",
            "stateSnapshot": "available.deleteCharAt(index);",
            "highlight": "Delete & Shift"
          }
        ]
      }
    ],
    "description": "Given two strings ransomNote and magazine, return true if ransomNote can be constructed by using the letters from magazine and false otherwise.\n\nEach letter in magazine can only be used once in ransomNote.",
    "inputFormat": "ransomNote = string (lowercase a-z), magazine = string (lowercase a-z)",
    "outputFormat": "boolean (true if ransomNote can be formed from magazine)",
    "constraints": [
      "1 <= ransomNote.length, magazine.length <= 10^5",
      "ransomNote and magazine consist of lowercase English letters"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "ransomNote = \"a\", magazine = \"b\"",
        "output": "false",
        "explanation": "'a' has frequency 0 in \"b\", dropping to -1 when consumed.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "ransomNote = \"aa\", magazine = \"ab\"",
        "output": "false",
        "explanation": "\"ab\" supplies only one 'a'; consuming the second 'a' drops freq[0] to -1.",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "ransomNote = \"aa\", magazine = \"aab\"",
        "output": "true",
        "explanation": "\"aab\" provides two 'a's, so freq[0] goes 2 -> 1 -> 0 without ever dropping below 0.",
        "type": "official"
      }
    ],
    "approach": "Use a fixed int[26] frequency array for lowercase letters 'a'..'z'. First count every character in magazine (+1), then iterate through ransomNote decrementing freq[ch - 'a']-- and returning false immediately if any count becomes negative.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Allocate int[26] freq",
        "description": "Create fixed-size frequency array of length 26 on the Heap for strictly O(1) auxiliary space.",
        "stateSnapshot": "int[] freq = new int[26];",
        "highlight": "O(1) Array"
      },
      {
        "step": 2,
        "title": "Count Magazine Supply",
        "description": "Increment freq[magazine.charAt(i) - 'a']++ across all m characters of magazine.",
        "stateSnapshot": "freq[magazine.charAt(i) - 'a']++;",
        "highlight": "Pass 1: +1"
      },
      {
        "step": 3,
        "title": "Consume & Check Deficit",
        "description": "Decrement freq[ch - 'a']-- for each character of ransomNote; if freq[ch - 'a'] < 0, print false and exit early.",
        "stateSnapshot": "freq[ch - 'a']--; if (freq[ch - 'a'] < 0) return false;",
        "highlight": "Pass 2: -1"
      }
    ],
    "timeComplexity": "O(n + m)",
    "timeComplexityExplanation": "One linear pass over magazine (m chars) and at most one linear pass over ransomNote (n chars) with O(1) array indexing.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Uses a single fixed-length int[26] array regardless of n and m (brute force StringBuilder uses O(m) space).",
    "keyObservations": [
      "Counting magazine characters first lets a single negative check (freq[ch - 'a'] < 0) verify character existence and sufficient multiplicity simultaneously.",
      "Mapping lowercase English letters via ch - 'a' avoids HashMap boxing and achieves true O(1) space.",
      "Compared to StringBuilder deleteCharAt(), int[26] eliminates repeated O(m) linear searches and left-shifts."
    ],
    "importantPattern": "Frequency Array Supply-vs-Demand (Fixed int[26] Histogram)",
    "commonMistakes": [
      "Checking only distinct character membership instead of tracking remaining counts (failing on \"aa\" vs \"ab\").",
      "Forgetting to check freq[ch - 'a'] < 0 right after decrementing, missing early exit or accepting deficit counts.",
      "Using StringBuilder.deleteCharAt() in tight loops on large inputs, degrading runtime from O(n + m) to O(n * m)."
    ],
    "optimalApproach": "Build a 26-slot frequency array from magazine and decrement while scanning ransomNote, exiting false immediately if any count goes below 0.",
    "relatedProblems": [
      {
        "number": 242,
        "title": "Valid Anagram",
        "difficulty": "Easy"
      },
      {
        "number": 387,
        "title": "First Unique Character in a String",
        "difficulty": "Easy"
      },
      {
        "number": 205,
        "title": "Isomorphic Strings",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/ransom-note/"
  },
  {
    "id": "intersection-of-two-arrays-ii",
    "number": 350,
    "title": "Intersection of Two Arrays II",
    "slug": "intersection-of-two-arrays-ii",
    "difficulty": "Easy",
    "categories": [
      "Arrays",
      "Hashing",
      "Two Pointers",
      "Sorting"
    ],
    "addedDate": "2026-12-16",
    "visualizerUrl": "/visualizers/intersection_of_two_arrays_ii_smaller_hashmap_visualizer.html",
    "solutions": [
      {
        "id": "smaller-array-hashmap",
        "label": "Follow-up 2 — Smaller-Array HashMap",
        "badge": "Optimal · O(n + m) · O(min(n, m)) Space",
        "approach": "If nums1 is longer than nums2, swap references so we always index the smaller array in a HashMap<Integer, Integer>. Count frequencies from the smaller array, then stream the larger array (ideal when one array is stored on disk) and append matching values while decrementing counts.",
        "timeComplexity": "O(n + m)",
        "spaceComplexity": "O(min(n, m))",
        "visualizerUrl": "/visualizers/intersection_of_two_arrays_ii_smaller_hashmap_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Ensure nums1 is the",
            "description": "Ensure nums1 is the shorter array by swapping references if nums1.length > nums2.length"
          },
          {
            "step": 2,
            "title": "Build HashMap<Integer, Integer> freq",
            "description": "Build HashMap<Integer, Integer> freq over the shorter array"
          },
          {
            "step": 3,
            "title": "Stream through nums2",
            "description": "Stream through nums2: if freq.getOrDefault(x, 0) > 0, append x to result and decrement freq[x]"
          },
          {
            "step": 4,
            "title": "Convert result to int[]",
            "description": "Convert result to int[] and return the intersection"
          }
        ]
      },
      {
        "id": "hashmap-frequency",
        "label": "Optimized HashMap Frequency",
        "badge": "Approach 2 · O(n + m) · O(n) Space",
        "approach": "Store frequency counts of every element in nums1 inside a HashMap<Integer, Integer>. Iterate through nums2 and whenever an element has remaining count > 0, append it to result and decrement its map count by 1.",
        "timeComplexity": "O(n + m)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/intersection_of_two_arrays_ii_hashmap_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Build HashMap<Integer, Integer> map",
            "description": "Build HashMap<Integer, Integer> map recording counts of each value in nums1"
          },
          {
            "step": 2,
            "title": "Iterate over each value",
            "description": "Iterate over each value x in nums2"
          },
          {
            "step": 3,
            "title": "If map.getOrDefault(x, 0) >",
            "description": "If map.getOrDefault(x, 0) > 0, add x to result and decrement map count"
          },
          {
            "step": 4,
            "title": "Copy collected elements into",
            "description": "Copy collected elements into int[] and return"
          }
        ]
      },
      {
        "id": "sorted-two-pointers",
        "label": "Follow-up 1 — Sorted Two Pointers",
        "badge": "Sorted · O(n + m) · O(1) Space",
        "approach": "When nums1 and nums2 are already sorted (or after sorting both), advance two pointers i and j simultaneously: if nums1[i] == nums2[j], record the element and advance both pointers; if nums1[i] < nums2[j], advance i; otherwise advance j.",
        "timeComplexity": "O(n + m)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/intersection_of_two_arrays_ii_sorted_two_pointers_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Sort nums1 and nums2",
            "description": "Sort nums1 and nums2 if not already sorted, and initialize i = 0, j = 0"
          },
          {
            "step": 2,
            "title": "While i < nums1.length",
            "description": "While i < nums1.length && j < nums2.length, compare nums1[i] and nums2[j]"
          },
          {
            "step": 3,
            "title": "If equal, append nums1[i]",
            "description": "If equal, append nums1[i] to result and increment both i and j; otherwise advance the pointer at the smaller value"
          },
          {
            "step": 4,
            "title": "Convert result list to",
            "description": "Convert result list to int[] and return"
          }
        ]
      },
      {
        "id": "brute-force-visited-array",
        "label": "Brute Force — Nested Loops + Visited Array",
        "badge": "Approach 1 · O(n × m) · O(m) Space",
        "approach": "Iterate through each element of nums1 and linearly scan nums2 for a matching value that has not been marked in a boolean[] visited array. When found, append the element to ArrayList<Integer> result, mark visited[j] = true so duplicate occurrences are matched one-to-one, and break out of the inner loop.",
        "timeComplexity": "O(n × m)",
        "spaceComplexity": "O(m)",
        "visualizerUrl": "/visualizers/intersection_of_two_arrays_ii_bruteforce_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Allocate boolean[] visited of",
            "description": "Allocate boolean[] visited of length nums2.length and an empty ArrayList<Integer> result"
          },
          {
            "step": 2,
            "title": "For each index i",
            "description": "For each index i in nums1, scan index j across nums2"
          },
          {
            "step": 3,
            "title": "If !visited[j] && nums1[i]",
            "description": "If !visited[j] && nums1[i] == nums2[j], add nums1[i] to result, set visited[j] = true, and break"
          },
          {
            "step": 4,
            "title": "Convert result to int[]",
            "description": "Convert result to int[] and return the intersection with multiplicities preserved"
          }
        ]
      }
    ],
    "description": "Given two integer arrays `nums1` and `nums2`, return an array of their intersection. Each element in the result must appear as many times as it shows in both arrays and you may return the result in any order.",
    "inputFormat": "Two integer arrays `nums1` and `nums2`.",
    "outputFormat": "An integer array containing the multiset intersection of `nums1` and `nums2`.",
    "constraints": [
      "1 <= nums1.length, nums2.length <= 1000",
      "0 <= nums1[i], nums2[j] <= 1000"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums1 = [1, 2, 2, 1], nums2 = [2, 2]",
        "output": "[2, 2]",
        "explanation": "Output is [2, 2] for input nums1 = [1, 2, 2, 1], nums2 = [2, 2].",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums1 = [4, 9, 5], nums2 = [9, 4, 9, 8, 4]",
        "output": "[4, 9]",
        "explanation": "[9, 4] is also accepted.",
        "type": "official"
      }
    ],
    "approach": "Ensure `nums1` references the smaller array so auxiliary memory stays bounded by `O(min(n, m))`, count frequencies of `nums1` in a `HashMap<Integer, Integer>`, and then stream `nums2` while decrementing matching counts. When both inputs are already sorted, a two-pointer scan achieves `O(n + m)` time and `O(1)` extra space.",
    "flowSteps": [
      {
        "step": 1,
        "title": "If nums1.length > nums2.length",
        "description": "If nums1.length > nums2.length, swap references so the smaller array is hashed"
      },
      {
        "step": 2,
        "title": "Build frequency map over",
        "description": "Build frequency map over the smaller array"
      },
      {
        "step": 3,
        "title": "Stream the larger array",
        "description": "Stream the larger array: append x and decrement its map count whenever freq > 0"
      },
      {
        "step": 4,
        "title": "Convert collected intersection elements",
        "description": "Convert collected intersection elements into int[] and return"
      }
    ],
    "timeComplexity": "O(n + m)",
    "timeComplexityExplanation": "One pass over the smaller array to build frequencies plus one pass over the larger array with O(1) average HashMap lookups (or O(n + m) two-pointer merge when pre-sorted).",
    "spaceComplexity": "O(min(n, m))",
    "spaceComplexityExplanation": "Storing frequencies of only the shorter array bounds the HashMap to at most min(n, m) entries (or O(1) extra space with pre-sorted Two Pointers).",
    "keyObservations": [
      "Hashing the smaller array minimizes memory footprint when one array is huge or streamed from disk.",
      "Decrementing counts preserves exact multiset multiplicity without a separate visited[] array.",
      "Pre-sorted arrays allow an O(1) extra-space two-pointer scan by advancing the smaller element."
    ],
    "importantPattern": "Frequency HashMap / Sorted Two Pointers",
    "commonMistakes": [
      "Forgetting to decrement the HashMap count on match, causing duplicate output elements.",
      "Using a HashSet instead of frequency counts, which loses duplicate occurrences.",
      "Hashing the larger array when Follow-up 2 specifically asks to minimize extra memory."
    ],
    "optimalApproach": "Hash frequencies of the smaller array for O(n + m) time and O(min(n, m)) space, or use Two Pointers in O(1) extra space if inputs are already sorted.",
    "relatedProblems": [
      {
        "number": 349,
        "title": "Intersection of Two Arrays",
        "difficulty": "Easy"
      },
      {
        "number": 383,
        "title": "Ransom Note",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/intersection-of-two-arrays-ii/"
  },
  {
    "id": "word-pattern",
    "number": 290,
    "title": "Word Pattern",
    "slug": "word-pattern",
    "difficulty": "Easy",
    "categories": [
      "Strings",
      "Hashing"
    ],
    "addedDate": "2026-12-16",
    "visualizerUrl": "/visualizers/word_pattern_two_hashmaps_visualizer.html",
    "solutions": [
      {
        "id": "two-hashmaps",
        "label": "Optimized Two HashMaps",
        "badge": "Optimal · O(n) · O(n) Space",
        "approach": "Split string s by spaces into words and verify words.length == pattern.length(). Maintain two HashMaps: mapPattern (Character -> String) and mapWord (String -> Character). At each index i, reject if either existing mapping conflicts with the current (char, word) pair; otherwise record both directions.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/word_pattern_two_hashmaps_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Split s by single",
            "description": "Split s by single space into String[] words; return false if pattern.length() != words.length"
          },
          {
            "step": 2,
            "title": "Initialize mapPattern (Character ->",
            "description": "Initialize mapPattern (Character -> String) and mapWord (String -> Character)"
          },
          {
            "step": 3,
            "title": "For each i, check",
            "description": "For each i, check if mapPattern contains ch with a different word or mapWord contains word with a different ch"
          },
          {
            "step": 4,
            "title": "Insert (ch -> word)",
            "description": "Insert (ch -> word) and (word -> ch) into both maps; return true after loop finishes"
          }
        ]
      },
      {
        "id": "brute-force-pairwise",
        "label": "Brute Force — Pairwise Comparison",
        "badge": "Approach 1 · O(n² × L) · O(n) Space",
        "approach": "Split s into words and verify equal length with pattern. Compare every pair of indices (i, j) with 0 <= i < j < n and check whether (pattern.charAt(i) == pattern.charAt(j)) matches words[i].equals(words[j]). If samePattern != sameWord for any pair, return false.",
        "timeComplexity": "O(n² × L)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/word_pattern_bruteforce_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Split s into String[] words",
            "description": "Split s into String[] words; return false if words.length != pattern.length()"
          },
          {
            "step": 2,
            "title": "Loop over all index",
            "description": "Loop over all index pairs i < j from 0 to n - 1"
          },
          {
            "step": 3,
            "title": "Compute samePattern = (pattern.charAt(i)",
            "description": "Compute samePattern = (pattern.charAt(i) == pattern.charAt(j)) and sameWord = words[i].equals(words[j])"
          },
          {
            "step": 4,
            "title": "If samePattern != sameWord",
            "description": "If samePattern != sameWord, return false immediately; return true if all pairs match"
          }
        ]
      }
    ],
    "description": "Given a `pattern` and a string `s`, find if `s` follows the same pattern. Here follow means a full match, such that there is a bijection between a letter in `pattern` and a non-empty word in `s`.",
    "inputFormat": "A string `pattern` of lowercase English letters and a space-separated string `s` of words.",
    "outputFormat": "`true` if `s` follows `pattern` via a bijection, otherwise `false`.",
    "constraints": [
      "1 <= pattern.length <= 300",
      "1 <= s.length <= 3000",
      "pattern contains only lowercase English letters",
      "s contains only lowercase English letters and spaces ' ' with no leading/trailing spaces"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "pattern = \"abba\", s = \"dog cat cat dog\"",
        "output": "true",
        "explanation": "Output is true for input pattern = \"abba\", s = \"dog cat cat dog\".",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "pattern = \"abba\", s = \"dog cat cat fish\"",
        "output": "false",
        "explanation": "Output is false for input pattern = \"abba\", s = \"dog cat cat fish\".",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "pattern = \"aaaa\", s = \"dog cat cat dog\"",
        "output": "false",
        "explanation": "Output is false for input pattern = \"aaaa\", s = \"dog cat cat dog\".",
        "type": "official"
      },
      {
        "exampleNumber": 4,
        "input": "pattern = \"ab\", s = \"dog dog\"",
        "output": "false",
        "explanation": "Output is false for input pattern = \"ab\", s = \"dog dog\".",
        "type": "official"
      }
    ],
    "approach": "Check bijection between pattern characters and words using two complementary approaches: (1) Optimized Two HashMaps enforcing consistent `char -> word` and `word -> char` mappings in `O(n)` time, or (2) Brute Force pairwise equality comparison (`samePattern == sameWord`) across all `i < j`.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Split s into String[]",
        "description": "Split s into String[] words and verify words.length == pattern.length()"
      },
      {
        "step": 2,
        "title": "Compare two-way mappings (mapPattern",
        "description": "Compare two-way mappings (mapPattern and mapWord) or pairwise equality across indices"
      },
      {
        "step": 3,
        "title": "Return false on any",
        "description": "Return false on any mismatch or conflict in bijection"
      },
      {
        "step": 4,
        "title": "Return true if all",
        "description": "Return true if all character-to-word correspondences hold"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Two HashMaps verify each character-word pair in O(1) average time per position (plus O(L) string hashing/equality).",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Stores the split String[] words array and up to 26 character-word entries in the two HashMaps.",
    "keyObservations": [
      "A single HashMap (char -> word) is insufficient because two different pattern characters could map to the same word (e.g., pattern=\"ab\", s=\"dog dog\").",
      "Pairwise checking (samePattern == sameWord) captures the exact mathematical definition of a bijection without auxiliary maps."
    ],
    "importantPattern": "Bijection / Two-Way Mapping",
    "commonMistakes": [
      "Forgetting to check if words.length != pattern.length() before indexing.",
      "Using only one HashMap or comparing Strings with == instead of .equals() in Java."
    ],
    "optimalApproach": "Maintain two HashMaps (Character -> String and String -> Character) for O(n) average time bijection verification.",
    "relatedProblems": [
      {
        "number": 205,
        "title": "Isomorphic Strings",
        "difficulty": "Easy"
      },
      {
        "number": 242,
        "title": "Valid Anagram",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/word-pattern/"
  },
  {
    "id": "distribute-candies",
    "number": 575,
    "title": "Distribute Candies",
    "slug": "distribute-candies",
    "difficulty": "Easy",
    "categories": [
      "Arrays",
      "Hashing"
    ],
    "addedDate": "2026-12-16",
    "visualizerUrl": "/visualizers/distribute_candies_hashset_visualizer.html",
    "solutions": [
      {
        "id": "hashset-unique-cap",
        "label": "Optimized HashSet + Half-Cap",
        "badge": "Optimal · O(n) · O(n) Space",
        "approach": "Insert every candy type ID into a HashSet<Integer> to deduplicate unique types in O(1) average time per element. Since Alice can only eat candyType.length / 2 candies, the maximum number of distinct types she can eat is Math.min(set.size(), candyType.length / 2).",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/distribute_candies_hashset_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Create an empty HashSet<Integer> uniqueTypes",
            "description": "Create an empty HashSet<Integer> uniqueTypes"
          },
          {
            "step": 2,
            "title": "Iterate through each type",
            "description": "Iterate through each type in candyType and add it to uniqueTypes (duplicates ignored in O(1))"
          },
          {
            "step": 3,
            "title": "Compute allowed = candyType.length",
            "description": "Compute allowed = candyType.length / 2"
          },
          {
            "step": 4,
            "title": "Return Math.min(uniqueTypes.size(), allowed)",
            "description": "Return Math.min(uniqueTypes.size(), allowed)"
          }
        ]
      },
      {
        "id": "brute-force-arraylist-contains",
        "label": "Brute Force — ArrayList.contains()",
        "badge": "Approach 1 · O(n²) · O(n) Space",
        "approach": "Maintain an ArrayList<Integer> of distinct candy types seen so far. For each candy in candyType, linearly scan the list via !unique.contains(candy); if absent, append it. Return Math.min(unique.size(), candyType.length / 2).",
        "timeComplexity": "O(n²)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/distribute_candies_bruteforce_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Create ArrayList<Integer> unique to",
            "description": "Create ArrayList<Integer> unique to hold distinct candy types"
          },
          {
            "step": 2,
            "title": "For each candy in",
            "description": "For each candy in candyType, call !unique.contains(candy) (O(k) linear scan)"
          },
          {
            "step": 3,
            "title": "If not present, add",
            "description": "If not present, add candy to unique"
          },
          {
            "step": 4,
            "title": "Return Math.min(unique.size(), candyType.length / 2)",
            "description": "Return Math.min(unique.size(), candyType.length / 2)"
          }
        ]
      }
    ],
    "description": "Alice has `n` candies, where the `i`-th candy is of type `candyType[i]`. Her doctor advised her to only eat `n / 2` of them (`n` is always even). Return the maximum number of different types of candies she can eat if she only eats `n / 2` of them.",
    "inputFormat": "An even-length integer array `candyType` representing candy type IDs.",
    "outputFormat": "An integer equal to the maximum number of distinct candy types Alice can eat.",
    "constraints": [
      "n == candyType.length",
      "2 <= n <= 10^4",
      "n is even",
      "-10^5 <= candyType[i] <= 10^5"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "candyType = [1, 1, 2, 2, 3, 3]",
        "output": "3",
        "explanation": "Alice can eat 6 / 2 = 3 candies and there are 3 distinct types (1, 2, 3), so min(3, 3) = 3.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "candyType = [1, 1, 2, 3]",
        "output": "2",
        "explanation": "Alice can eat 2 candies from 3 types, so max distinct types is 2.",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "candyType = [6, 6, 6, 6]",
        "output": "1",
        "explanation": "Only type 6 exists, so Alice can eat 2 candies of type 6 → 1 distinct type.",
        "type": "official"
      }
    ],
    "approach": "Notice that picking `n / 2` candies greedily starts by picking one candy from each distinct type first. Thus the answer never depends on frequency counts beyond distinguishing whether a type exists: insert all elements into a `HashSet<Integer>` and return `Math.min(set.size(), candyType.length / 2)`.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Create HashSet<Integer> set",
        "description": "Create HashSet<Integer> set"
      },
      {
        "step": 2,
        "title": "For every integer candy",
        "description": "For every integer candy in candyType, add candy to set"
      },
      {
        "step": 3,
        "title": "Return Math.min(set.size(), candyType.length / 2)",
        "description": "Return Math.min(set.size(), candyType.length / 2)"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Each of the n candy types is inserted into the HashSet in O(1) average time.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "In the worst case where all n candies are distinct types, the HashSet stores n elements.",
    "keyObservations": [
      "Exact frequencies do not matter once each type appears at least once.",
      "The answer is strictly capped by both distinct type count (set.size()) and doctor limit (n / 2).",
      "Replacing ArrayList.contains() with HashSet eliminates the O(n²) linear scan bottleneck."
    ],
    "importantPattern": "HashSet Deduplication + Cap Bound",
    "commonMistakes": [
      "Returning set.size() directly without capping by n / 2.",
      "Assuming candy values are always non-negative or small enough to index an unshifted array without handling [-10^5, 10^5]."
    ],
    "optimalApproach": "Insert elements into a HashSet and return Math.min(set.size(), n / 2) in O(n) average time (or early-return n / 2 as soon as set.size() >= n / 2).",
    "relatedProblems": [
      {
        "number": 217,
        "title": "Contains Duplicate",
        "difficulty": "Easy"
      },
      {
        "number": 1207,
        "title": "Unique Number of Occurrences",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/distribute-candies/"
  },
  {
    "id": "unique-morse-code-words",
    "number": 804,
    "title": "Unique Morse Code Words",
    "slug": "unique-morse-code-words",
    "difficulty": "Easy",
    "categories": [
      "Strings",
      "Hashing"
    ],
    "addedDate": "2026-12-16",
    "visualizerUrl": "/visualizers/unique_morse_code_words_hashset_visualizer.html",
    "solutions": [
      {
        "id": "morse-table-hashset",
        "label": "Optimized Morse Table + HashSet",
        "badge": "Optimal · O(n × L) · O(n × L) Space",
        "approach": "Store the 26 Morse codes in a static lookup array indexed by (ch - 'a'). For each word, build its concatenated Morse code using a StringBuilder and add it directly to a HashSet<String> to deduplicate in O(L) average time per word. Return set.size().",
        "timeComplexity": "O(n × L)",
        "spaceComplexity": "O(n × L)",
        "visualizerUrl": "/visualizers/unique_morse_code_words_hashset_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Define static String[] MORSE",
            "description": "Define static String[] MORSE lookup table for 'a' through 'z'"
          },
          {
            "step": 2,
            "title": "Initialize HashSet<String> seen =",
            "description": "Initialize HashSet<String> seen = new HashSet<>()"
          },
          {
            "step": 3,
            "title": "For each word, append",
            "description": "For each word, append MORSE[ch - 'a'] into StringBuilder sb for every character ch"
          },
          {
            "step": 4,
            "title": "Add sb.toString() into seen",
            "description": "Add sb.toString() into seen and finally return seen.size()"
          }
        ]
      },
      {
        "id": "brute-force-arraylist-contains",
        "label": "Brute Force — ArrayList.contains()",
        "badge": "Approach 1 · O(n² × L) · O(n × L) Space",
        "approach": "Encode each word into its Morse transformation string via MORSE[ch - 'a'], then call !uniqueTransformations.contains(morseWord) on an ArrayList<String> before appending. Because contains() compares strings linearly across prior unique words, worst-case checking scales quadratically with n.",
        "timeComplexity": "O(n² × L)",
        "spaceComplexity": "O(n × L)",
        "visualizerUrl": "/visualizers/unique_morse_code_words_bruteforce_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Define MORSE[26] lookup table",
            "description": "Define MORSE[26] lookup table and ArrayList<String> unique"
          },
          {
            "step": 2,
            "title": "Encode each word character-by-character",
            "description": "Encode each word character-by-character into its Morse string"
          },
          {
            "step": 3,
            "title": "Scan unique via !unique.contains(code)",
            "description": "Scan unique via !unique.contains(code); if absent, add code to unique"
          },
          {
            "step": 4,
            "title": "Return unique.size()",
            "description": "Return unique.size()"
          }
        ]
      }
    ],
    "description": "International Morse Code maps each lowercase English letter `'a'` through `'z'` to a series of dots and dashes. Given an array of strings `words` where each word is written as the concatenation of the Morse codes of its letters (its transformation), return the number of different transformations among all words.",
    "inputFormat": "A string array `words` containing lowercase English words.",
    "outputFormat": "An integer equal to the number of unique Morse code transformations.",
    "constraints": [
      "1 <= words.length <= 100",
      "1 <= words[i].length <= 12",
      "words[i] consists of lowercase English letters"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "words = [\"gin\", \"zen\", \"gig\", \"msg\"]",
        "output": "2",
        "explanation": "\"gin\" and \"zen\" both transform to \"--...-.\", while \"gig\" and \"msg\" both transform to \"--...--.\".",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "words = [\"a\"]",
        "output": "1",
        "explanation": "Output is 1 for input words = [\"a\"].",
        "type": "official"
      }
    ],
    "approach": "Use a 26-entry constant `MORSE` string table indexed directly by `ch - 'a'`. Build each word's Morse transformation with `StringBuilder` to avoid quadratic immutable `String` concatenation, and store all transformations in a `HashSet<String>` whose final size is the answer.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Create constant 26-element MORSE",
        "description": "Create constant 26-element MORSE table mapping 'a'..'z' to dot-dash codes"
      },
      {
        "step": 2,
        "title": "Create HashSet<String> set =",
        "description": "Create HashSet<String> set = new HashSet<>()"
      },
      {
        "step": 3,
        "title": "For each word, append",
        "description": "For each word, append MORSE[ch - 'a'] to StringBuilder sb and call set.add(sb.toString())"
      },
      {
        "step": 4,
        "title": "Return set.size()",
        "description": "Return set.size()"
      }
    ],
    "timeComplexity": "O(n × L)",
    "timeComplexityExplanation": "Encoding and hashing each of n words of average length L visits every character once and computes a hash over O(L) Morse symbols.",
    "spaceComplexity": "O(n × L)",
    "spaceComplexityExplanation": "Stores up to n distinct Morse strings in the HashSet, each up to 4 × L characters long.",
    "keyObservations": [
      "Different English words can collide onto identical concatenated Morse strings because letter boundaries have no separator.",
      "ch - 'a' gives an O(1) direct array lookup for each lowercase letter.",
      "StringBuilder prevents repeated immutable String allocations per character."
    ],
    "importantPattern": "Direct Alphabet Lookup + HashSet Deduplication",
    "commonMistakes": [
      "Mis-typing any of the 26 Morse code entries in the lookup table.",
      "Appending words using '+' inside nested loops instead of StringBuilder, or skipping deduplication."
    ],
    "optimalApproach": "Encode each word with StringBuilder and MORSE[ch - 'a'] and insert into a HashSet<String> in O(n × L) time.",
    "relatedProblems": [
      {
        "number": 929,
        "title": "Unique Email Addresses",
        "difficulty": "Easy"
      },
      {
        "number": 217,
        "title": "Contains Duplicate",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/unique-morse-code-words/"
  },
  {
    "id": "binary-search",
    "number": 704,
    "title": "Binary Search",
    "slug": "binary-search",
    "difficulty": "Easy",
    "categories": [
      "Arrays",
      "Binary Search"
    ],
    "addedDate": "2026-12-28",
    "visualizerUrl": "/visualizers/binary_search_iterative_visualizer.html",
    "solutions": [
      {
        "id": "iterative-binary-search",
        "label": "Approach 1 — Iterative Binary Search",
        "badge": "Optimal · O(log n) · O(1) Space",
        "approach": "Maintain search bounds low = 0 and high = arr.length - 1 over a sorted ascending array. While low <= high, compute overflow-safe mid = low + (high - low) / 2. Return mid if arr[mid] == target; if arr[mid] < target, discard the left half (low = mid + 1); otherwise discard the right half (high = mid - 1). Return -1 if the range becomes empty.",
        "timeComplexity": "O(log n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/binary_search_iterative_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Initialize low = 0",
            "description": "Initialize low = 0 and high = arr.length - 1"
          },
          {
            "step": 2,
            "title": "While low <= high",
            "description": "While low <= high, calculate overflow-safe mid = low + (high - low) / 2"
          },
          {
            "step": 3,
            "title": "If arr[mid] == target",
            "description": "If arr[mid] == target, return mid immediately"
          },
          {
            "step": 4,
            "title": "If arr[mid] < target",
            "description": "If arr[mid] < target, set low = mid + 1; else set high = mid - 1"
          },
          {
            "step": 5,
            "title": "When low > high",
            "description": "When low > high, target is absent — return -1"
          }
        ]
      }
    ],
    "description": "Given an array of integers `arr` sorted in ascending order and an integer `target`, write a function to search `target` in `arr`. If `target` exists, return its index; otherwise return `-1`. You must write an algorithm with `O(log n)` runtime complexity.",
    "inputFormat": "A sorted integer array `arr` and an integer `target`.",
    "outputFormat": "The 0-based index of `target` if present, otherwise `-1`.",
    "constraints": [
      "1 <= arr.length <= 10^4",
      "arr is sorted in ascending (non-decreasing) order",
      "All integers in arr are unique (classic LeetCode 704 variant)"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "arr = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target = 23",
        "output": "5",
        "explanation": "mid=4 (16 < 23) → mid=7 (56 > 23) → mid=5 (23 == 23), found in 3 iterations.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "arr = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target = 16",
        "output": "4",
        "explanation": "Best case O(1): target matches the very first middle element at index 4.",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "arr = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target = 25",
        "output": "-1",
        "explanation": "Search window shrinks until low > high (6 > 5), proving 25 is absent.",
        "type": "official"
      }
    ],
    "approach": "Repeatedly halve the active sorted search interval `[low .. high]` using the overflow-safe middle formula `mid = low + (high - low) / 2`. Comparing `arr[mid]` with `target` eliminates half the remaining elements on each iteration while using only three scalar integer variables on the call stack (`O(1)` auxiliary space).",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize low = 0",
        "description": "Initialize low = 0, high = arr.length - 1"
      },
      {
        "step": 2,
        "title": "Loop while low <= high",
        "description": "Loop while low <= high"
      },
      {
        "step": 3,
        "title": "Compute mid = low",
        "description": "Compute mid = low + (high - low) / 2 to avoid integer overflow"
      },
      {
        "step": 4,
        "title": "Return mid on match",
        "description": "Return mid on match; set low = mid + 1 if arr[mid] < target; else set high = mid - 1"
      },
      {
        "step": 5,
        "title": "Return -1 if loop",
        "description": "Return -1 if loop terminates without finding target"
      }
    ],
    "timeComplexity": "O(log n)",
    "timeComplexityExplanation": "Best case O(1) when target is at the first mid; average and worst case O(log n) because each iteration cuts the remaining interval roughly in half (at most ⌊log₂ n⌋ + 1 comparisons).",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Iterative implementation uses zero extra heap allocations and only constant stack variables (low, high, mid).",
    "keyObservations": [
      "Always prefer low + (high - low) / 2 over (low + high) / 2 to prevent signed 32-bit overflow.",
      "The loop condition must be low <= high so the single-element interval [low == high] is checked.",
      "Loop invariant: if target exists in arr, its index always remains within [low .. high]."
    ],
    "importantPattern": "Halving Sorted Search Space (Iterative Binary Search)",
    "commonMistakes": [
      "Using while (low < high) instead of while (low <= high), which misses single-element boundary matches.",
      "Computing mid = (low + high) / 2, which can overflow for large indices.",
      "Updating low = mid or high = mid instead of mid ± 1, causing an infinite loop."
    ],
    "optimalApproach": "Iterative Binary Search runs in O(log n) time and O(1) auxiliary space with zero recursion overhead.",
    "relatedProblems": [
      {
        "number": 35,
        "title": "Search Insert Position",
        "difficulty": "Easy"
      },
      {
        "number": 852,
        "title": "Peak Index in a Mountain Array",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/binary-search/"
  },
  {
    "id": "first-n-fibonacci-numbers",
    "number": 9026,
    "title": "Find First n Fibonacci Numbers",
    "slug": "first-n-fibonacci-numbers",
    "difficulty": "Easy",
    "categories": [
      "Dynamic Programming",
      "Arrays",
      "Math",
      "Recursion"
    ],
    "addedDate": "2026-12-29",
    "visualizerUrl": "/visualizers/first_n_fibonacci_tabulation_visualizer.html",
    "solutions": [
      {
        "id": "tabulation-bottom-up-dp",
        "label": "Expected — Tabulation (Bottom-Up DP)",
        "badge": "Optimal · O(n) · O(1) Call Stack",
        "approach": "Allocate a single ArrayList<Integer> dp of size n initialized to 0 via Collections.nCopies(n, 0). Guard base cases with if (n >= 1) dp.set(0, 0) and if (n >= 2) dp.set(1, 1), then iteratively fill dp.set(i, dp.get(i - 1) + dp.get(i - 2)) for i = 2..n - 1. Return dp directly with zero recursion.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/first_n_fibonacci_tabulation_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Initialize ArrayList<Integer> dp =",
            "description": "Initialize ArrayList<Integer> dp = new ArrayList<>(Collections.nCopies(n, 0))"
          },
          {
            "step": 2,
            "title": "Guard and set base cases",
            "description": "Guard and set base cases: if (n >= 1) dp.set(0, 0); if (n >= 2) dp.set(1, 1)"
          },
          {
            "step": 3,
            "title": "For i from 2",
            "description": "For i from 2 to n - 1, compute dp.set(i, dp.get(i - 1) + dp.get(i - 2))"
          },
          {
            "step": 4,
            "title": "Return dp directly (single",
            "description": "Return dp directly (single list, O(1) call stack)"
          }
        ]
      },
      {
        "id": "recursion-memoization",
        "label": "Better — Recursion with Memoization",
        "badge": "Top-Down DP · O(n) · O(n) Stack",
        "approach": "Allocate a memoization cache dp initialized to -1 and an output list res. For each i from 0 to n - 1, call fib(i, dp) which returns n for base cases (n <= 1), reuses cached dp.get(n) when != -1, or computes and stores fib(n - 1, dp) + fib(n - 2, dp) in dp.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(n)",
        "visualizerUrl": "/visualizers/first_n_fibonacci_memoization_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Initialize dp filled with",
            "description": "Initialize dp filled with -1 (uncomputed sentinel) and empty output list res"
          },
          {
            "step": 2,
            "title": "For i = 0",
            "description": "For i = 0 to n - 1, append fib(i, dp) to res"
          },
          {
            "step": 3,
            "title": "In fib(n, dp)",
            "description": "In fib(n, dp): return n if n <= 1; return dp.get(n) if dp.get(n) != -1"
          },
          {
            "step": 4,
            "title": "Otherwise store dp.set(n, fib(n",
            "description": "Otherwise store dp.set(n, fib(n - 1, dp) + fib(n - 2, dp)) and return dp.get(n)"
          }
        ]
      }
    ],
    "description": "Given a non-negative integer `n`, return a list containing the first `n` Fibonacci numbers, starting with `0` and `1`, where each subsequent term is the sum of the previous two (`F(i) = F(i - 1) + F(i - 2)`).",
    "inputFormat": "A single integer `n` representing the number of Fibonacci terms to generate.",
    "outputFormat": "An `ArrayList<Integer>` containing the first `n` Fibonacci numbers (`0, 1, 1, 2, 3, ...`).",
    "constraints": [
      "0 <= n <= 30 (visualizer accepts 0 <= n <= 10 for Tabulation and 0 <= n <= 9 for Memoization)",
      "F(0) = 0, F(1) = 1"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "n = 7",
        "output": "[0, 1, 1, 2, 3, 5, 8]",
        "explanation": "Base cases dp[0]=0, dp[1]=1, then fill dp[2..6] iteratively.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "n = 5",
        "output": "[0, 1, 1, 2, 3]",
        "explanation": "Output is [0, 1, 1, 2, 3] for input n = 5.",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "n = 3",
        "output": "[0, 1, 1]",
        "explanation": "Output is [0, 1, 1] for input n = 3.",
        "type": "official"
      }
    ],
    "approach": "Build the Fibonacci sequence from left to right using bottom-up **Tabulation** so every dependency (`dp[i - 1]` and `dp[i - 2]`) is already computed before reading it. Guard `n >= 1` and `n >= 2` to prevent `IndexOutOfBoundsException`, and return the single `dp` list directly with zero recursion overhead. Compare with the top-down **Recursion + Memoization** variant to see overlapping subproblems pruned in real time.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Allocate dp of size",
        "description": "Allocate dp of size n filled with 0s"
      },
      {
        "step": 2,
        "title": "If n >= 1",
        "description": "If n >= 1 set dp[0] = 0; if n >= 2 set dp[1] = 1"
      },
      {
        "step": 3,
        "title": "Loop i = 2..n",
        "description": "Loop i = 2..n - 1 setting dp[i] = dp[i - 1] + dp[i - 2]"
      },
      {
        "step": 4,
        "title": "Return dp",
        "description": "Return dp"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Both Tabulation and Memoization compute each Fibonacci state from 0 to n - 1 at most once in O(n) total time.",
    "spaceComplexity": "O(n)",
    "spaceComplexityExplanation": "Tabulation stores only a single ArrayList dp of size n (returned directly as output) with O(1) call stack; Memoization uses dp + res + recursion stack.",
    "keyObservations": [
      "Tabulation removes all recursive call-stack frames, avoiding StackOverflowError for large n.",
      "Checking if (n >= 1) and if (n >= 2) prevents IndexOutOfBoundsException on n = 0 and n = 1.",
      "In the memoized version, computing fib(0)..fib(n-1) sequentially ensures every recursive call hits the dp cache in O(1)."
    ],
    "importantPattern": "1D Dynamic Programming (Tabulation vs Memoization)",
    "commonMistakes": [
      "Setting dp[0] = 0 or dp[1] = 1 unconditionally without checking n >= 1 and n >= 2.",
      "Using naive recursion fib(n - 1) + fib(n - 2) without memoization, resulting in O(2^n) runtime."
    ],
    "optimalApproach": "Bottom-up Tabulation computes the first n terms in O(n) time, O(1) call stack, and reuses the single dp list as the returned output.",
    "relatedProblems": [
      {
        "number": 509,
        "title": "Nth Fibonacci Number",
        "difficulty": "Easy"
      },
      {
        "number": 70,
        "title": "Climbing Stairs",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://www.geeksforgeeks.org/problems/print-first-n-fibonacci-numbers1002/1"
  },
  {
    "id": "stream-first-non-repeating",
    "number": 9027,
    "title": "Stream First Non-Repeating",
    "slug": "stream-first-non-repeating",
    "difficulty": "Medium",
    "categories": [
      "Strings",
      "Queues",
      "Hashing"
    ],
    "addedDate": "2026-12-29",
    "visualizerUrl": "/visualizers/stream_first_non_repeating_firstpos_visualizer.html",
    "solutions": [
      {
        "id": "freq-firstpos-o26n",
        "label": "Freq + FirstPos Arrays (int[26])",
        "badge": "Expected · O(26·n), O(1) Aux",
        "approach": "Maintain two constant-size arrays: freq[26] for character counts and firstPos[26] initialized to -1 for each character's first appearance index. At each prefix index i, update freq and firstPos (if -1), then scan all 26 letters and choose the unique char (freq[c] == 1) with the smallest firstPos[c], or '#' if none.",
        "timeComplexity": "O(26 * n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/stream_first_non_repeating_firstpos_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Initialize freq[26] & firstPos[26]",
            "description": "Allocate freq[26] (zeros) and firstPos[26] (filled with -1) plus StringBuilder sb.",
            "stateSnapshot": "freq = [0..0], firstPos = [-1..-1]",
            "highlight": "Init"
          },
          {
            "step": 2,
            "title": "Update Seen Character",
            "description": "At index i, increment freq[c]; if firstPos[c] == -1, record firstPos[c] = i.",
            "stateSnapshot": "freq[c]++; if (firstPos[c] == -1) firstPos[c] = i;",
            "highlight": "Update"
          },
          {
            "step": 3,
            "title": "Pick Earliest Unique in 26 Slots",
            "description": "Scan c = 0..25 to find freq[c] == 1 with minimal firstPos[c], else output '#'.",
            "stateSnapshot": "sb.append(bestChar)",
            "highlight": "Select"
          },
          {
            "step": 4,
            "title": "Return Result String",
            "description": "After processing all n characters, return sb.toString().",
            "stateSnapshot": "return sb.toString()",
            "highlight": "Result"
          }
        ]
      },
      {
        "id": "queue-frequency-array",
        "label": "FIFO Queue + int[26] Frequency Array",
        "badge": "Optimal · O(n) Amortized",
        "approach": "Track character counts in a fixed int[26] freq array and maintain arrival order with a Queue<Character> q. For each incoming character ch, increment freq[ch - 'a'], enqueue ch, lazy-poll from the front while freq[q.peek() - 'a'] > 1, then append '#' if q is empty or q.peek() otherwise.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1) to O(n)",
        "visualizerUrl": "/visualizers/stream_first_non_repeating_queue_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Allocate StringBuilder sb, int[26]",
            "description": "Allocate StringBuilder sb, int[26] freq, and Queue<Character> q = new LinkedList<>()"
          },
          {
            "step": 2,
            "title": "For each character ch in s",
            "description": "For each character ch in s: increment freq[ch - 'a'] and call q.add(ch)"
          },
          {
            "step": 3,
            "title": "While !q.isEmpty() && freq[q.peek()",
            "description": "While !q.isEmpty() && freq[q.peek() - 'a'] > 1, evict stale front with q.poll()"
          },
          {
            "step": 4,
            "title": "Append '#' if q",
            "description": "Append '#' if q is empty, else append q.peek(); return sb.toString()"
          }
        ]
      },
      {
        "id": "naive-nested-loop",
        "label": "Naive Nested Loop (Prefix Rescan)",
        "badge": "Brute Force · O(n²)",
        "approach": "Increment freq[s[i] - 'a'] for each incoming character, then rescan the prefix j = 0 .. i from the left to find the first index where freq[s[j] - 'a'] == 1, appending that char (and breaking) or '#' if none exists.",
        "timeComplexity": "O(n^2)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/stream_first_non_repeating_naive_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Initialize freq[26] & StringBuilder",
            "description": "Allocate int[26] freq and StringBuilder sb.",
            "stateSnapshot": "freq = [0..0], sb = \"\"",
            "highlight": "Init"
          },
          {
            "step": 2,
            "title": "Update Current Char Count",
            "description": "For each i = 0..n-1, increment freq[s.charAt(i) - 'a'].",
            "stateSnapshot": "freq[s[i] - 'a']++",
            "highlight": "Update"
          },
          {
            "step": 3,
            "title": "Rescan Prefix j = 0..i",
            "description": "Scan from j = 0 up to i; break on the first char with freq == 1 and append it, else append '#'.",
            "stateSnapshot": "if (freq[s[j] - 'a'] == 1) break;",
            "highlight": "Scan"
          },
          {
            "step": 4,
            "title": "Return Output",
            "description": "Return sb.toString() after processing every prefix.",
            "stateSnapshot": "return sb.toString()",
            "highlight": "Result"
          }
        ]
      }
    ],
    "description": "Given a lowercase string `s` representing a stream of characters, for each index `i` (`0 <= i < s.length()`), determine the **first non-repeating character** in the prefix `s[0..i]`. If every character in the prefix has appeared more than once, append `'#'`.",
    "inputFormat": "A string `s` consisting of lowercase English letters `'a'`–`'z'`.",
    "outputFormat": "A string of length `s.length()` where the `i`-th character is the first non-repeating character in `s[0..i]`, or `'#'` if none exists.",
    "constraints": [
      "1 <= s.length() <= 10^5",
      "s consists only of lowercase English letters ('a'–'z')"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "s = \"aabc\"",
        "output": "\"a#bb\"",
        "explanation": "i=0 ('a'): 'a'; i=1 ('aa'): '#'; i=2 ('aab'): 'b'; i=3 ('aabc'): 'b' (appeared before 'c').",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "s = \"bb\"",
        "output": "\"b#\"",
        "explanation": "Output is \"b#\" for input s = \"bb\".",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "s = \"abacbc\"",
        "output": "\"aabbc#\"",
        "explanation": "Output is \"aabbc#\" for input s = \"abacbc\".",
        "type": "official"
      }
    ],
    "approach": "Combine an `int[26] freq` array (O(1) uniqueness check) with a FIFO `Queue<Character> q` (preserves first-seen arrival order). Instead of removing duplicates from the middle of the queue, use **lazy deletion**: only `q.poll()` repeating characters when they reach the front. Each character enters and leaves the queue at most once, guaranteeing `O(n)` amortized time.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize StringBuilder sb, int[]",
        "description": "Initialize StringBuilder sb, int[] freq = new int[26], and Queue<Character> q"
      },
      {
        "step": 2,
        "title": "Read each char ch",
        "description": "Read each char ch, increment freq[ch - 'a'], and enqueue ch"
      },
      {
        "step": 3,
        "title": "Lazy-poll while !q.isEmpty() &&",
        "description": "Lazy-poll while !q.isEmpty() && freq[q.peek() - 'a'] > 1"
      },
      {
        "step": 4,
        "title": "Append q.isEmpty() ? '#'",
        "description": "Append q.isEmpty() ? '#' : q.peek() to sb and return sb.toString()"
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Amortized O(n): each character is enqueued once and polled at most once across the entire stream (at most 2n total queue operations).",
    "spaceComplexity": "O(1) to O(n)",
    "spaceComplexityExplanation": "int[26] freq is strictly O(1). Unconditional q.add(ch) can temporarily hold O(n) nodes; guarding with if (freq[ch - 'a'] == 1) caps q at <= 26 nodes (strict O(1) auxiliary space excluding output sb).",
    "keyObservations": [
      "FIFO queue preserves arrival order while int[26] gives O(1) frequency checks.",
      "Lazy eviction guarantees amortized O(n) runtime despite the nested while loop.",
      "Adding if (freq[ch - 'a'] == 1) before q.add(ch) strictly bounds queue size to at most 26 characters."
    ],
    "importantPattern": "FIFO Queue + Frequency Array (Lazy Deletion)",
    "commonMistakes": [
      "Using an if instead of a while loop when polling stale fronts, leaving repeating characters behind the front.",
      "Scanning the entire prefix s[0..i] on every index, degrading runtime to O(n²)."
    ],
    "optimalApproach": "Queue + int[26] freq runs in amortized O(n) time; guard enqueue with freq == 1 for strict O(1) auxiliary space.",
    "relatedProblems": [
      {
        "number": 387,
        "title": "First Unique Character in a String",
        "difficulty": "Easy"
      },
      {
        "number": 383,
        "title": "Ransom Note",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://www.geeksforgeeks.org/problems/first-non-repeating-character-in-a-stream1216/1"
  },
  {
    "id": "binary-representation-32-bit",
    "number": 9028,
    "title": "Binary Representation of a Number (32-Bit)",
    "slug": "binary-representation-32-bit",
    "difficulty": "Easy",
    "categories": [
      "Math & Number Theory",
      "Simulation",
      "Fundamentals"
    ],
    "addedDate": "2027-01-01",
    "visualizerUrl": "/visualizers/binary_rep_32bit_bit_manipulation_visualizer.html",
    "solutions": [
      {
        "id": "bit-manipulation",
        "label": "Bit Manipulation (Shift & AND Mask)",
        "badge": "Optimal · O(1)",
        "approach": "Loop i from 31 down to 0 and test each bit directly using (n & (1 << i)) != 0. Append '1' when the masked result is non-zero and '0' otherwise to build the 32-bit MSB-to-LSB binary string.",
        "timeComplexity": "O(1)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/binary_rep_32bit_bit_manipulation_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Initialize Result Buffer",
            "description": "Start with an empty 32-character binary string builder ans.",
            "stateSnapshot": "ans = \"\"",
            "highlight": "Init"
          },
          {
            "step": 2,
            "title": "Iterate Bit Positions i = 31 → 0",
            "description": "Create a single-bit mask (1 << i) from the sign bit down to the LSB.",
            "stateSnapshot": "mask = 1 << i",
            "highlight": "Mask"
          },
          {
            "step": 3,
            "title": "Test Bit with Bitwise AND",
            "description": "Evaluate (n & mask) != 0; append '1' if the bit is set, else '0'.",
            "stateSnapshot": "ans.append((n & (1 << i)) != 0 ? '1' : '0')",
            "highlight": "Check"
          },
          {
            "step": 4,
            "title": "Return 32-Bit String",
            "description": "After checking all 32 bit positions, return the complete 32-bit string.",
            "stateSnapshot": "return ans.toString()",
            "highlight": "Result"
          }
        ]
      },
      {
        "id": "modulus-division",
        "label": "Modulus & Division (Right-to-Left Fill)",
        "badge": "Iterative · O(1)",
        "approach": "Pre-fill a char[32] array with '0', then repeatedly extract remainders n % 2 from index 31 down to 0 and divide n by 2 (n /= 2). Set ans[i] = '1' whenever n % 2 == 1.",
        "timeComplexity": "O(1)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/binary_rep_32bit_mod_div_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Pre-fill char[32] with Zeros",
            "description": "Allocate a fixed 32-character array filled with '0' so leading zeros are automatic.",
            "stateSnapshot": "char[] ans = new char[32] (all '0')",
            "highlight": "Init"
          },
          {
            "step": 2,
            "title": "Extract Least Significant Remainder",
            "description": "For i = 31 down to 0, compute rem = n % 2 to inspect the current LSB.",
            "stateSnapshot": "if (n % 2 == 1) ans[i] = '1'",
            "highlight": "Modulo"
          },
          {
            "step": 3,
            "title": "Divide Quotient by 2",
            "description": "Advance to the next bit by computing n = n / 2.",
            "stateSnapshot": "n /= 2",
            "highlight": "Divide"
          },
          {
            "step": 4,
            "title": "Convert char[32] to String",
            "description": "Return new String(ans) after all 32 slots are finalized.",
            "stateSnapshot": "return new String(ans)",
            "highlight": "Result"
          }
        ]
      }
    ],
    "description": "Given a non-negative 32-bit signed integer `n`, return its **32-bit binary representation** as a string of length 32, padded with leading zeros from the most significant bit (bit 31) down to the least significant bit (bit 0).",
    "inputFormat": "A non-negative 32-bit signed integer `n` (`0 <= n <= 2,147,483,647`).",
    "outputFormat": "A 32-character string consisting of `'0'` and `'1'` representing `n` in binary.",
    "constraints": [
      "0 <= n <= 2^31 - 1 (2,147,483,647)",
      "Output string must always have exact length 32"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "n = 2",
        "output": "\"00000000000000000000000000000010\"",
        "explanation": "Only bit 1 (value 2^1 = 2) is set; all other 31 bits are 0.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "n = 5",
        "output": "\"00000000000000000000000000000101\"",
        "explanation": "5 = 4 + 1 = 2^2 + 2^0, so bits 2 and 0 are 1.",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "n = 0",
        "output": "\"00000000000000000000000000000000\"",
        "explanation": "Zero has no set bits, so all 32 positions remain '0'.",
        "type": "illustrative"
      }
    ],
    "approach": "Because Java `int` is fixed at 32 bits, both approaches execute exactly 32 iterations (`O(1)` time and `O(1)` space). Bit manipulation tests bits MSB→LSB using `n & (1 << i)`, while modulus & division fills a `char[32]` right-to-left using `n % 2` and `n /= 2`.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize 32-Bit Output",
        "description": "Prepare an empty buffer (MSB-to-LSB) or pre-filled char[32] (LSB-to-MSB)."
      },
      {
        "step": 2,
        "title": "Inspect Each Bit Position",
        "description": "Use either mask (1 << i) with bitwise AND or repeated n % 2 extraction."
      },
      {
        "step": 3,
        "title": "Write '1' or '0'",
        "description": "Place the corresponding binary digit at its exact positional slot."
      },
      {
        "step": 4,
        "title": "Return 32-Character String",
        "description": "Ensure leading zeros are preserved so the returned string has exact length 32."
      }
    ],
    "timeComplexity": "O(1)",
    "timeComplexityExplanation": "Always runs a fixed 32 iterations regardless of the magnitude of the 32-bit integer n.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Uses a fixed 32-character output buffer (plus constant loop/mask variables).",
    "keyObservations": [
      "Checking (n & (1 << 31)) != 0 instead of > 0 avoids sign bugs because 1 << 31 is -2147483648 in signed 32-bit Java.",
      "Pre-filling char[32] with '0' removes any need to reverse the string after modulus & division.",
      "Both approaches are strictly O(1) time and O(1) space for fixed-width 32-bit integers."
    ],
    "importantPattern": "Fixed-Width Bitwise Masking & Positional Base-2 Extraction",
    "commonMistakes": [
      "Comparing (n & (1 << i)) > 0 instead of != 0, which fails for bit 31 (sign bit).",
      "Forgetting to pad with leading zeros up to 32 characters.",
      "Building a string with ans = rem + ans without realizing string concatenation inside loops creates extra copies."
    ],
    "optimalApproach": "Bit manipulation with (n & (1 << i)) != 0 and a StringBuilder (or pre-filled char[32]) runs cleanly in 32 fixed steps.",
    "relatedProblems": [
      {
        "number": 190,
        "title": "Reverse Bits",
        "difficulty": "Easy"
      },
      {
        "number": 191,
        "title": "Number of 1 Bits",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://www.geeksforgeeks.org/problems/binary-representation5003/1"
  },
  {
    "id": "base-conversion-to-decimal",
    "number": 9029,
    "title": "Base Conversion (Any Base to Decimal)",
    "slug": "base-conversion-to-decimal",
    "difficulty": "Easy",
    "categories": [
      "Math & Number Theory",
      "Strings",
      "Fundamentals"
    ],
    "addedDate": "2027-01-01",
    "visualizerUrl": "/visualizers/base_conversion_horner_visualizer.html",
    "solutions": [
      {
        "id": "horners-method",
        "label": "Horner's Method (Left-to-Right Accumulation)",
        "badge": "Optimal · O(n)",
        "approach": "Scan the string from left to right maintaining res = 0. Convert each character ch to its numeric value digit (0–9 or A–Z → 10–35) and update res = res * b + digit — eliminating Math.pow() calls and floating-point drift.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/base_conversion_horner_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Initialize Accumulator",
            "description": "Set res = 0 before scanning the leftmost character.",
            "stateSnapshot": "int res = 0",
            "highlight": "Init"
          },
          {
            "step": 2,
            "title": "Decode Character Value",
            "description": "Map '0'–'9' to 0–9 and 'A'–'Z' to 10–35 via getValue(ch).",
            "stateSnapshot": "digit = getValue(s.charAt(i))",
            "highlight": "Decode"
          },
          {
            "step": 3,
            "title": "Shift & Accumulate (Horner Step)",
            "description": "Multiply the accumulated value by base b and add the new digit.",
            "stateSnapshot": "res = res * b + digit",
            "highlight": "Accumulate"
          },
          {
            "step": 4,
            "title": "Return Decimal Result",
            "description": "After the final character, res holds the exact base-10 integer.",
            "stateSnapshot": "return res",
            "highlight": "Result"
          }
        ]
      },
      {
        "id": "positional-power",
        "label": "Positional Power (Right-to-Left Math.pow)",
        "badge": "Classic · O(n log n)",
        "approach": "Iterate from the rightmost character (i = len - 1) down to 0, computing exponent power = len - 1 - i, decoding digit = getValue(s.charAt(i)), and adding digit * Math.pow(b, power) to the running decimal total.",
        "timeComplexity": "O(n log n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/base_conversion_power_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Initialize Sum & Length",
            "description": "Set res = 0 and len = s.length().",
            "stateSnapshot": "int res = 0, len = s.length()",
            "highlight": "Init"
          },
          {
            "step": 2,
            "title": "Walk Right-to-Left",
            "description": "For i = len - 1 down to 0, compute exponent power = len - 1 - i.",
            "stateSnapshot": "power = len - 1 - i",
            "highlight": "Exponent"
          },
          {
            "step": 3,
            "title": "Multiply Digit by b^power",
            "description": "Decode digit = getValue(s.charAt(i)) and add digit * Math.pow(b, power).",
            "stateSnapshot": "res += digit * (int) Math.pow(b, power)",
            "highlight": "Power"
          },
          {
            "step": 4,
            "title": "Return Decimal Result",
            "description": "Return the accumulated sum once index i reaches -1.",
            "stateSnapshot": "return res",
            "highlight": "Result"
          }
        ]
      }
    ],
    "description": "Given a number represented as an uppercase alphanumeric string `s` (`0`–`9`, `A`–`Z`) and its base `b` (`2 <= b <= 36`), convert `s` to its equivalent **decimal (base-10) integer** value.",
    "inputFormat": "A base integer `b` (`2 <= b <= 36`) and a string `s` where every character value is strictly less than `b`.",
    "outputFormat": "A single base-10 integer representing the decimal value of `s` in base `b`.",
    "constraints": [
      "2 <= b <= 36",
      "1 <= s.length() <= 8",
      "Every digit value in s satisfies 0 <= val(ch) < b",
      "Decimal result fits in a 32-bit signed integer (<= 2,147,483,647)"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "b = 16, s = \"1A\"",
        "output": "26",
        "explanation": "1 × 16^1 + 10 × 16^0 = 16 + 10 = 26.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "b = 2, s = \"1100\"",
        "output": "12",
        "explanation": "1×8 + 1×4 + 0×2 + 0×1 = 12.",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "b = 36, s = \"1Z\"",
        "output": "71",
        "explanation": "1 × 36^1 + 35 × 36^0 = 36 + 35 = 71.",
        "type": "illustrative"
      }
    ],
    "approach": "Both methods decode characters with `ch - '0'` (for `0–9`) and `ch - 'A' + 10` (for `A–Z`). Horner's rule `res = res * b + digit` scans left-to-right in pure integer arithmetic (`O(n)`), while positional expansion multiplies each digit by `b^power` right-to-left.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Initialize Result",
        "description": "Start decimal accumulator res = 0."
      },
      {
        "step": 2,
        "title": "Decode Each Digit",
        "description": "Convert '0'–'9' to 0–9 and 'A'–'Z' to 10–35."
      },
      {
        "step": 3,
        "title": "Apply Base Weighting",
        "description": "Use Horner's rule (res = res * b + digit) or add digit * b^power."
      },
      {
        "step": 4,
        "title": "Return Base-10 Integer",
        "description": "Output the final accumulated decimal value."
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Horner's method performs one character decode, one multiply, and one add for each of the n characters in s.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Only scalar integer variables are used.",
    "keyObservations": [
      "Horner's method avoids Math.pow() floating-point precision loss for large bases/integers.",
      "Digit validation must verify every decoded character value is strictly less than base b.",
      "Uppercase 'A'–'Z' maps to 10–35 using ASCII offset ch - 'A' + 10."
    ],
    "importantPattern": "Horner's Rule / Polynomial Evaluation in Base b",
    "commonMistakes": [
      "Forgetting to subtract 'A' and add 10 when decoding alphabetic digits A–Z.",
      "Using floating-point Math.pow() on large values where integer arithmetic stays exact.",
      "Not rejecting digits >= b (e.g., digit '2' in binary base 2)."
    ],
    "optimalApproach": "Left-to-right Horner's accumulation (res = res * b + digit) is exact, fast, and O(n) time / O(1) space.",
    "relatedProblems": [
      {
        "number": 9028,
        "title": "Binary Representation of a Number (32-Bit)",
        "difficulty": "Easy"
      },
      {
        "number": 168,
        "title": "Excel Sheet Column Title",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://www.geeksforgeeks.org/convert-base-decimal-vice-versa/"
  },
  {
    "id": "armstrong-numbers",
    "number": 9030,
    "title": "Armstrong Numbers",
    "slug": "armstrong-numbers",
    "difficulty": "Easy",
    "categories": [
      "Math & Number Theory",
      "Recursion",
      "Strings"
    ],
    "addedDate": "2027-01-01",
    "visualizerUrl": "/visualizers/armstrong_number_string_visualizer.html",
    "solutions": [
      {
        "id": "string-conversion",
        "label": "String Conversion (Iterative Digit Power)",
        "badge": "Optimal · O(d)",
        "approach": "Convert n to a string s so the digit count d = s.length() is known immediately. Loop through each character, decode dVal = ch - '0', accumulate Math.pow(dVal, d), and compare the sum against the original number.",
        "timeComplexity": "O(d)",
        "spaceComplexity": "O(d)",
        "visualizerUrl": "/visualizers/armstrong_number_string_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Convert Integer to String",
            "description": "Turn n into String s so digit count is len = s.length().",
            "stateSnapshot": "String s = String.valueOf(n), len = s.length()",
            "highlight": "Convert"
          },
          {
            "step": 2,
            "title": "Extract Each Digit Left-to-Right",
            "description": "For each character ch in s, compute digit = ch - '0'.",
            "stateSnapshot": "int d = ch - '0'",
            "highlight": "Extract"
          },
          {
            "step": 3,
            "title": "Add digit^len to Sum",
            "description": "Raise each digit to the power len and add it to sum.",
            "stateSnapshot": "sum += (int) Math.pow(d, len)",
            "highlight": "Power"
          },
          {
            "step": 4,
            "title": "Compare Sum with Original n",
            "description": "Return true if sum == n, otherwise false.",
            "stateSnapshot": "return sum == n",
            "highlight": "Result"
          }
        ]
      },
      {
        "id": "recursive-digit-power",
        "label": "Recursive Digit Power (Uncached Binary Recursion)",
        "badge": "Recursion · O(d²)",
        "approach": "Compute order(n) to count digits, then peel each digit r = temp % 10 and call recursive power(r, d), which invokes power(x, y / 2) twice per call (even vs odd branch), adding r^d to sum before checking sum == n.",
        "timeComplexity": "O(d^2)",
        "spaceComplexity": "O(log d)",
        "visualizerUrl": "/visualizers/armstrong_number_recursive_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Compute Digit Order",
            "description": "Count the number of base-10 digits d = order(n) by repeatedly dividing by 10.",
            "stateSnapshot": "int d = order(n)",
            "highlight": "Order"
          },
          {
            "step": 2,
            "title": "Peel Last Digit",
            "description": "Extract r = temp % 10 while temp > 0.",
            "stateSnapshot": "int r = temp % 10; temp /= 10",
            "highlight": "Modulo"
          },
          {
            "step": 3,
            "title": "Recursive Binary Power",
            "description": "Compute r^d recursively (halving y each call: even vs odd branch).",
            "stateSnapshot": "sum += power(r, d)",
            "highlight": "Recurse"
          },
          {
            "step": 4,
            "title": "Verify Armstrong Condition",
            "description": "Return true iff the accumulated digit-power sum equals n.",
            "stateSnapshot": "return sum == n",
            "highlight": "Result"
          }
        ]
      }
    ],
    "description": "Given a positive integer `n` with `d` digits, determine whether `n` is an **Armstrong (narcissistic) number** — meaning the sum of each of its digits raised to the power `d` equals `n` itself.",
    "inputFormat": "A positive integer `n` (`n >= 1`).",
    "outputFormat": "Boolean `true` if `n` is an Armstrong number, `false` otherwise.",
    "constraints": [
      "1 <= n <= 999,999,999 (recursive visualizer caps at 99,999 to keep the recursion tree readable)"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "n = 153",
        "output": "true",
        "explanation": "1^3 + 5^3 + 3^3 = 1 + 125 + 27 = 153.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "n = 9474",
        "output": "true",
        "explanation": "9^4 + 4^4 + 7^4 + 4^4 = 6561 + 256 + 2401 + 256 = 9474.",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "n = 123",
        "output": "false",
        "explanation": "1^3 + 2^3 + 3^3 = 1 + 8 + 27 = 36 ≠ 123.",
        "type": "official"
      }
    ],
    "approach": "First find the number of digits `d`. Then sum `digit^d` across all digits either via string traversal (`String.valueOf(n)`) or modulo digit peeling (`temp % 10`) paired with a recursive `power(r, d)` helper. Compare the final sum against the preserved original value `n`.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Determine Digit Count d",
        "description": "Use String.valueOf(n).length() or repeatedly divide by 10 in order(n)."
      },
      {
        "step": 2,
        "title": "Read Every Digit",
        "description": "Traverse characters left-to-right or peel digits right-to-left via temp % 10."
      },
      {
        "step": 3,
        "title": "Accumulate d-th Powers",
        "description": "Compute each digit raised to the d-th power and add to sum."
      },
      {
        "step": 4,
        "title": "Compare Against Original n",
        "description": "Return true when sum == n, else false."
      }
    ],
    "timeComplexity": "O(d)",
    "timeComplexityExplanation": "Iterative string conversion processes each of the d digits once; the recursive binary-exponentiation variant takes O(d log d) time (or O(d^2) if calling power(x, y/2) twice without memoizing half).",
    "spaceComplexity": "O(d)",
    "spaceComplexityExplanation": "String conversion allocates a string of length d; recursive power() uses O(log d) call-stack depth.",
    "keyObservations": [
      "Every single-digit positive integer (1–9) is an Armstrong number because d = 1 and n^1 = n.",
      "No 2-digit Armstrong numbers exist in base 10.",
      "Always preserve the original value n in a separate temp variable before peeling digits with temp /= 10."
    ],
    "importantPattern": "Digit Decomposition & Exponentiation Check",
    "commonMistakes": [
      "Hardcoding cube (power 3) instead of computing the actual digit count d.",
      "Mutating n directly during digit extraction and comparing sum == n after n becomes 0.",
      "Calling power(x, y / 2) twice per recursive call without caching the half result, turning O(log d) exponentiation into O(d)."
    ],
    "optimalApproach": "Count digits d, extract digits with temp % 10, and raise each digit to d using a cached integer binary power loop (O(d log d) time, O(1) space) or string conversion (O(d) time, O(d) space).",
    "relatedProblems": [
      {
        "number": 9,
        "title": "Palindrome Number",
        "difficulty": "Easy"
      },
      {
        "number": 9029,
        "title": "Base Conversion (Any Base to Decimal)",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://www.geeksforgeeks.org/problems/armstrong-numbers2727/1"
  },
  {
    "id": "find-all-anagrams-in-a-string",
    "number": 438,
    "title": "Find All Anagrams in a String",
    "slug": "find-all-anagrams-in-a-string",
    "difficulty": "Medium",
    "categories": [
      "Strings",
      "Sliding Window",
      "Hashing"
    ],
    "addedDate": "2027-01-01",
    "visualizerUrl": "/visualizers/find_all_anagrams_sliding_window_visualizer.html",
    "solutions": [
      {
        "id": "sliding-window-liquid-glass",
        "label": "Sliding Window (Twin freq[26] vs. window[26])",
        "badge": "Optimal · O(n)",
        "approach": "Build fixed-size frequency arrays freq[26] for pattern p and window[26] for s[0..m-1]. Compare with Arrays.equals(freq, window) and slide right across s updating only the outgoing char s[i - m] and incoming char s[i], recording i - m + 1 on every match.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/find_all_anagrams_sliding_window_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Guard Against m > n",
            "description": "If pattern length m exceeds string length n, return an empty list immediately.",
            "stateSnapshot": "if (m > n) return result;",
            "highlight": "Guard"
          },
          {
            "step": 2,
            "title": "Build First Window Frequencies",
            "description": "Allocate int[26] freq and window; count p[0..m-1] and s[0..m-1]. Check index 0.",
            "stateSnapshot": "freq[p[i]-'a']++; window[s[i]-'a']++;",
            "highlight": "Init Window"
          },
          {
            "step": 3,
            "title": "Slide Window in O(1) Updates",
            "description": "For i = m..n-1, decrement outgoing s[i - m] and increment incoming s[i].",
            "stateSnapshot": "window[s[i-m]-'a']--; window[s[i]-'a']++;",
            "highlight": "Slide"
          },
          {
            "step": 4,
            "title": "Compare & Record Start Index",
            "description": "If Arrays.equals(freq, window), add start index i - m + 1 to result.",
            "stateSnapshot": "if (Arrays.equals(freq, window)) result.add(i - m + 1);",
            "highlight": "Match"
          }
        ]
      },
      {
        "id": "sliding-window-algotrace",
        "label": "Sliding Window — AlgoTrace Step-by-Step View",
        "badge": "AlgoTrace · Detailed",
        "approach": "Fine-grained operation-by-operation trace of the exact same O(n) / O(1) sliding window algorithm with live Call Stack/Heap references, clickable result indices, dry-run comparison table, and interactive edge-case explorer.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/find_all_anagrams_algotrace_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Read Input & Enter findAnagrams",
            "description": "Trace main() creating Scanner/Strings and sharing references with findAnagrams(s, p).",
            "stateSnapshot": "findAnagrams(s, p)",
            "highlight": "Call Frame"
          },
          {
            "step": 2,
            "title": "Count First m Characters",
            "description": "Separate read and increment events for freq[p[i] - 'a'] and window[s[i] - 'a'].",
            "stateSnapshot": "freq[p[i]-'a']++, window[s[i]-'a']++",
            "highlight": "Init"
          },
          {
            "step": 3,
            "title": "Track Outgoing & Incoming Transfers",
            "description": "Animate outgoing character removal (-1) and incoming character addition (+1) at each slide.",
            "stateSnapshot": "s[i - m] out, s[i] in",
            "highlight": "Transfer"
          },
          {
            "step": 4,
            "title": "Verify Equality & Pop Frame",
            "description": "Compare all 26 counters, append matched start index, and release auxiliary arrays on return.",
            "stateSnapshot": "return result",
            "highlight": "Result"
          }
        ]
      },
      {
        "id": "sliding-window-target-right-start",
        "label": "Sliding Window (Explicit target, right & start)",
        "badge": "Variant · 60-Line Proof",
        "approach": "Explicitly tracks target[26] vs. window[26] with loop index right = m..n-1 and variable int start = right - m + 1. Highlights non-colliding start/right pointers (merging cleanly when m == 1), true-to-scale frequency bars, and step-by-step substitution proofs.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/find_all_anagrams_target_right_start_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Guard & Allocate target[26], window[26]",
            "description": "Return [] early if m > n; otherwise allocate target[26] and window[26].",
            "stateSnapshot": "int[] target = new int[26]; int[] window = new int[26];",
            "highlight": "Init"
          },
          {
            "step": 2,
            "title": "Count Pattern & First Window",
            "description": "Count p[0..m-1] into target and s[0..m-1] into window; check start = 0.",
            "stateSnapshot": "if (Arrays.equals(target, window)) result.add(0);",
            "highlight": "First Window"
          },
          {
            "step": 3,
            "title": "Slide right & Compute start",
            "description": "For right = m..n-1, remove s[right - m], add s[right], and compute int start = right - m + 1.",
            "stateSnapshot": "int start = right - m + 1;",
            "highlight": "Slide"
          },
          {
            "step": 4,
            "title": "Verify Arrays.equals & Record start",
            "description": "Append start whenever target[] and window[] match across all 26 letters.",
            "stateSnapshot": "if (Arrays.equals(target, window)) result.add(start);",
            "highlight": "Match"
          }
        ]
      }
    ],
    "description": "Given two lowercase English strings `s` and `p`, return all **zero-based starting indices** of `p`'s anagrams in `s`. An anagram is any substring of `s` of length `p.length()` containing the exact same characters with the exact same multiplicities.",
    "inputFormat": "Two strings `s` and `p` consisting of lowercase English letters (`'a'`–`'z'`).",
    "outputFormat": "A `List<Integer>` of starting indices where `s[idx .. idx + p.length() - 1]` is an anagram of `p`.",
    "constraints": [
      "1 <= s.length, p.length <= 3 * 10^4",
      "s and p consist of lowercase English letters"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "s = \"cbaebabacd\", p = \"abc\"",
        "output": "[0, 6]",
        "explanation": "Substring at index 0 is \"cba\" and substring at index 6 is \"bac\"; both are anagrams of \"abc\".",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "s = \"abab\", p = \"ab\"",
        "output": "[0, 1, 2]",
        "explanation": "Overlapping windows \"ab\" (0), \"ba\" (1), and \"ab\" (2) are all anagrams of \"ab\".",
        "type": "official"
      }
    ],
    "approach": "Use a fixed-length sliding window of size `m = p.length()`. Maintain `freq[26]` for `p` and `window[26]` for the active window in `s`. After checking `[0..m-1]`, slide right one index at a time by removing `s[i - m]` and adding `s[i]`, comparing the 26 counts via `Arrays.equals(freq, window)`.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Check Early Return Guard",
        "description": "Return [] immediately when m > n."
      },
      {
        "step": 2,
        "title": "Initialize Both Frequency Arrays",
        "description": "Populate freq[26] from p and window[26] from the first m chars of s."
      },
      {
        "step": 3,
        "title": "Slide Window One Character Right",
        "description": "Decrement s[i - m] and increment s[i] inside window[26]."
      },
      {
        "step": 4,
        "title": "Compare & Collect Matches",
        "description": "Append i - m + 1 whenever Arrays.equals(freq, window) is true."
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Each slide does 2 constant-time frequency updates and compares a fixed 26-element array (O(26n) = O(n)).",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Uses two fixed int[26] auxiliary arrays (52 ints total), independent of n and m (excluding output list O(k)).",
    "keyObservations": [
      "Two strings are anagrams iff their 26-letter frequency histograms are identical.",
      "Sliding by 1 position naturally captures overlapping matches (e.g., \"abab\", \"ab\" -> [0, 1, 2]).",
      "Always check the m > n guard before indexing s.charAt(i) for i < m."
    ],
    "importantPattern": "Fixed-Size Sliding Window + Frequency Array",
    "commonMistakes": [
      "Forgetting the early return if (m > n), causing StringIndexOutOfBoundsException.",
      "Recording i instead of i - m + 1 when a match is detected.",
      "Rebuilding frequency counts for every substring, degrading runtime to O(n * m)."
    ],
    "optimalApproach": "Fixed sliding window with two int[26] arrays (or a matched-character counter) runs in O(n) time and O(1) auxiliary space.",
    "relatedProblems": [
      {
        "number": 242,
        "title": "Valid Anagram",
        "difficulty": "Easy"
      },
      {
        "number": 567,
        "title": "Permutation in String",
        "difficulty": "Medium"
      },
      {
        "number": 76,
        "title": "Minimum Window Substring",
        "difficulty": "Hard"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/find-all-anagrams-in-a-string/"
  },
  {
    "id": "maximum-average-subarray-i",
    "number": 643,
    "title": "Maximum Average Subarray I",
    "slug": "maximum-average-subarray-i",
    "difficulty": "Easy",
    "categories": [
      "Arrays",
      "Sliding Window"
    ],
    "addedDate": "2027-01-01",
    "visualizerUrl": "/visualizers/max_average_subarray_i_sliding_window_visualizer.html",
    "solutions": [
      {
        "id": "sliding-window",
        "label": "Optimized Sliding Window (Single Pass)",
        "badge": "Optimal · O(n)",
        "approach": "Compute the sum of the first k elements once and set maxSum = sum. Then slide right for i = k..n-1 with sum = sum - nums[i - k] + nums[i], updating maxSum = Math.max(maxSum, sum). Cast to double and divide by k only once at return.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/max_average_subarray_i_sliding_window_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Sum First Window [0..k-1]",
            "description": "Accumulate the initial k elements into int sum and set maxSum = sum.",
            "stateSnapshot": "for (i = 0..k-1) sum += nums[i]; maxSum = sum;",
            "highlight": "Init Window"
          },
          {
            "step": 2,
            "title": "Slide Right in O(1)",
            "description": "Subtract outgoing nums[i - k] and add incoming nums[i].",
            "stateSnapshot": "sum = sum - nums[i - k] + nums[i];",
            "highlight": "Slide"
          },
          {
            "step": 3,
            "title": "Update Best Integer Sum",
            "description": "Keep the largest window sum seen so far.",
            "stateSnapshot": "maxSum = Math.max(maxSum, sum);",
            "highlight": "Best Sum"
          },
          {
            "step": 4,
            "title": "Divide by k Once as double",
            "description": "Cast maxSum to double before dividing by k to preserve decimals.",
            "stateSnapshot": "return (double) maxSum / k;",
            "highlight": "Result"
          }
        ]
      },
      {
        "id": "brute-force",
        "label": "Brute Force (Nested Loops)",
        "badge": "Brute Force · O(n × k)",
        "approach": "Initialize maxAverage = Double.NEGATIVE_INFINITY. For each starting index i = 0..n-k, sum all k elements nums[i..i+k-1] from scratch, compute (double) sum / k, and update maxAverage.",
        "timeComplexity": "O(n * k)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/max_average_subarray_i_bruteforce_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Initialize maxAverage to -Infinity",
            "description": "Use Double.NEGATIVE_INFINITY so all-negative inputs update properly.",
            "stateSnapshot": "double maxAverage = Double.NEGATIVE_INFINITY;",
            "highlight": "Init"
          },
          {
            "step": 2,
            "title": "Recompute Each Window Sum",
            "description": "For each i = 0..n-k, reset sum = 0 and loop j = i..i+k-1 adding nums[j].",
            "stateSnapshot": "for (j = i; j < i + k; j++) sum += nums[j];",
            "highlight": "Sum"
          },
          {
            "step": 3,
            "title": "Compute Floating-Point Average",
            "description": "Cast sum to double before dividing by k to avoid integer truncation.",
            "stateSnapshot": "double average = (double) sum / k;",
            "highlight": "Divide"
          },
          {
            "step": 4,
            "title": "Track Maximum Average",
            "description": "Update maxAverage = Math.max(maxAverage, average) and return after all windows.",
            "stateSnapshot": "maxAverage = Math.max(maxAverage, average);",
            "highlight": "Result"
          }
        ]
      }
    ],
    "description": "Given an integer array `nums` of length `n` and an integer `k`, find a **contiguous subarray of length `k`** that has the **maximum average value** and return this value. Answers within `10^-5` of the true value are accepted.",
    "inputFormat": "An integer array `nums` and a window size integer `k` (`1 <= k <= nums.length`).",
    "outputFormat": "A floating-point `double` representing the maximum average of any contiguous subarray of length `k`.",
    "constraints": [
      "n == nums.length",
      "1 <= k <= n <= 10^5",
      "-10^4 <= nums[i] <= 10^4"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [1, 12, -5, -6, 50, 3], k = 4",
        "output": "12.75000",
        "explanation": "Subarray [12, -5, -6, 50] has sum 51, so average = 51 / 4 = 12.75.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [5], k = 1",
        "output": "5.00000",
        "explanation": "Only one subarray [5] of length 1 exists with average 5.0.",
        "type": "official"
      }
    ],
    "approach": "Because `k > 0` is constant, maximizing `sum / k` is equivalent to maximizing the integer window `sum`. Use a fixed-size sliding window to compute the first `k`-element sum once, then slide across `nums` in `O(1)` per step and divide `(double) maxSum / k` once at the end.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Compute Initial Window Sum",
        "description": "Sum nums[0..k-1] and initialize maxSum = sum."
      },
      {
        "step": 2,
        "title": "Slide Window Right",
        "description": "Update sum = sum - nums[i - k] + nums[i] for every i from k to n - 1."
      },
      {
        "step": 3,
        "title": "Track Maximum Sum",
        "description": "Update maxSum = Math.max(maxSum, sum) after each slide."
      },
      {
        "step": 4,
        "title": "Return Floating-Point Average",
        "description": "Cast maxSum to double before dividing by k."
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single pass across nums: k additions for the first window plus n - k constant-time slides.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Only scalar variables sum, maxSum, and i are allocated on the Call Stack.",
    "keyObservations": [
      "Initializing maxSum = sum (from the first valid window) handles all-negative arrays cleanly without needing -Infinity.",
      "In brute force, initializing maxAverage = 0 fails on all-negative inputs — use Double.NEGATIVE_INFINITY.",
      "Maximum possible sum 10^5 * 10^4 = 10^9 safely fits in a signed 32-bit int."
    ],
    "importantPattern": "Fixed-Size Sliding Window (Running Sum)",
    "commonMistakes": [
      "Writing sum / k without casting (double), causing integer division truncation (51 / 4 = 12 instead of 12.75).",
      "Initializing maxAverage to 0 instead of Double.NEGATIVE_INFINITY or the first window sum.",
      "Recomputing the inner sum loop from scratch, taking O(n * k) time."
    ],
    "optimalApproach": "Fixed sliding window tracking integer maxSum and dividing (double) maxSum / k once achieves O(n) time and O(1) space.",
    "relatedProblems": [
      {
        "number": 438,
        "title": "Find All Anagrams in a String",
        "difficulty": "Medium"
      },
      {
        "number": 53,
        "title": "Maximum Subarray",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/maximum-average-subarray-i/"
  },
  {
    "id": "maximum-product-subarray",
    "number": 152,
    "title": "Maximum Product Subarray",
    "slug": "maximum-product-subarray",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Dynamic Programming"
    ],
    "addedDate": "2027-01-01",
    "visualizerUrl": "/visualizers/max_product_subarray_kadane_dp_visualizer.html",
    "solutions": [
      {
        "id": "modified-kadane-dp",
        "label": "Modified Kadane's DP (Track maxProd & minProd)",
        "badge": "Optimal · O(n)",
        "approach": "Initialize maxProd = minProd = result = nums[0]. At each index i = 1..n-1, snapshot tempMax = curr * maxProd and tempMin = curr * minProd before updating maxProd and minProd using Math.max / Math.min across {curr, tempMax, tempMin}. Update result = Math.max(result, maxProd).",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/max_product_subarray_kadane_dp_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Initialize DP Registers to nums[0]",
            "description": "Set maxProd = minProd = result = nums[0] for the base subarray [0..0].",
            "stateSnapshot": "int maxProd = nums[0], minProd = nums[0], result = nums[0];",
            "highlight": "Init"
          },
          {
            "step": 2,
            "title": "Snapshot tempMax & tempMin",
            "description": "For curr = nums[i], save curr * maxProd and curr * minProd before mutating either state.",
            "stateSnapshot": "tempMax = curr * maxProd; tempMin = curr * minProd;",
            "highlight": "Snapshot"
          },
          {
            "step": 3,
            "title": "Update maxProd & minProd",
            "description": "Choose the maximum and minimum among {curr, tempMax, tempMin} to handle sign flips and zeros.",
            "stateSnapshot": "maxProd = max(curr, tempMax, tempMin); minProd = min(curr, tempMax, tempMin);",
            "highlight": "Role Swap"
          },
          {
            "step": 4,
            "title": "Track Global Maximum",
            "description": "Update result = Math.max(result, maxProd) and return result after the single pass.",
            "stateSnapshot": "result = Math.max(result, maxProd);",
            "highlight": "Result"
          }
        ]
      },
      {
        "id": "brute-force",
        "label": "Brute Force (Subarray Product Matrix)",
        "badge": "Brute Force · O(n²)",
        "approach": "Initialize max = nums[0]. For each starting index i = 0..n-1, reset product = 1 and multiply rightward across j = i..n-1, updating max = Math.max(max, product) to check all n(n + 1)/2 contiguous subarrays.",
        "timeComplexity": "O(n^2)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/max_product_subarray_bruteforce_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Initialize max = nums[0]",
            "description": "Seed max with the first element so single-element negative arrays return correctly.",
            "stateSnapshot": "int max = nums[0];",
            "highlight": "Init"
          },
          {
            "step": 2,
            "title": "Reset product = 1 at Start i",
            "description": "For every start index i = 0..n-1, reset multiplicative identity product = 1.",
            "stateSnapshot": "int product = 1;",
            "highlight": "Reset"
          },
          {
            "step": 3,
            "title": "Extend Subarray [i..j]",
            "description": "Multiply product *= nums[j] for j = i..n-1 and update max = Math.max(max, product).",
            "stateSnapshot": "product *= nums[j]; max = Math.max(max, product);",
            "highlight": "Multiply"
          },
          {
            "step": 4,
            "title": "Return Maximum Product",
            "description": "Return max after evaluating all n(n + 1)/2 contiguous subarrays.",
            "stateSnapshot": "return max;",
            "highlight": "Result"
          }
        ]
      }
    ],
    "description": "Given an integer array `nums`, find a **non-empty contiguous subarray** that has the **largest product**, and return that product. The product of any single-element subarray is that element itself. Answers are guaranteed to fit in a 32-bit signed integer.",
    "inputFormat": "An integer array `nums` of length `n` (`-10 <= nums[i] <= 10`).",
    "outputFormat": "An integer representing the maximum product of any contiguous subarray in `nums`.",
    "constraints": [
      "1 <= nums.length <= 2 * 10^4",
      "-10 <= nums[i] <= 10",
      "The product of any subarray of nums fits in a 32-bit integer"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "nums = [2, 3, -2, 4]",
        "output": "6",
        "explanation": "Subarray [2, 3] has the largest product 6.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "nums = [-2, 0, -1]",
        "output": "0",
        "explanation": "Cannot combine -2 and -1 across 0 because [-2, -1] is not contiguous.",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "nums = [-2, 3, -4]",
        "output": "24",
        "explanation": "Multiplying the saved minProd (-6) by -4 flips the sign to +24.",
        "type": "illustrative"
      }
    ],
    "approach": "Unlike Maximum Subarray Sum, a negative number can flip the smallest (most negative) running product into the largest positive product. Maintain **both** `maxProd` and `minProd` ending at index `i`, computing `tempMax = curr * maxProd` and `tempMin = curr * minProd` before updating either register.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Seed Base Case",
        "description": "Initialize maxProd, minProd, and result to nums[0]."
      },
      {
        "step": 2,
        "title": "Compute Both Candidate Products",
        "description": "Snapshot tempMax = curr * maxProd and tempMin = curr * minProd."
      },
      {
        "step": 3,
        "title": "Pick New Extremes",
        "description": "Update maxProd = max(curr, tempMax, tempMin) and minProd = min(curr, tempMax, tempMin)."
      },
      {
        "step": 4,
        "title": "Update Global Result",
        "description": "Record result = Math.max(result, maxProd) and return result."
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Single linear pass from index 1 to n - 1 with constant-time arithmetic at each element.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Uses only scalar registers (maxProd, minProd, result, curr, tempMax, tempMin) — zero DP arrays.",
    "keyObservations": [
      "Multiplying by a negative swaps the roles of maxProd and minProd.",
      "Zeros automatically reset both maxProd and minProd to 0 so the next element starts fresh.",
      "Always initialize max/result to nums[0] (not 0) to handle single negative arrays like [-7]."
    ],
    "importantPattern": "Modified Kadane's DP (Dual Min/Max Tracking)",
    "commonMistakes": [
      "Overwriting maxProd before computing tempMin, which corrupts minProd with the new value.",
      "Tracking only maxProd and missing double-negative sign flips like [-2, 3, -4] -> 24.",
      "Initializing max = 0 instead of nums[0], failing on [-7]."
    ],
    "optimalApproach": "Modified Kadane's DP tracking both maxProd and minProd with temp snapshots runs in O(n) time and O(1) space.",
    "relatedProblems": [
      {
        "number": 53,
        "title": "Maximum Subarray",
        "difficulty": "Medium"
      },
      {
        "number": 643,
        "title": "Maximum Average Subarray I",
        "difficulty": "Easy"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/maximum-product-subarray/"
  },
  {
    "id": "maximum-number-of-vowels-in-a-substring-of-given-length",
    "number": 1456,
    "title": "Maximum Number of Vowels in a Substring of Given Length",
    "slug": "maximum-number-of-vowels-in-a-substring-of-given-length",
    "difficulty": "Medium",
    "categories": [
      "Strings",
      "Sliding Window"
    ],
    "addedDate": "2027-01-02",
    "visualizerUrl": "/visualizers/max_vowels_substring_sliding_window_visualizer.html",
    "solutions": [
      {
        "id": "sliding-window",
        "label": "Sliding Window (Fixed Size k)",
        "badge": "Optimal · O(n)",
        "approach": "Count vowels in the initial window [0..k-1] and set max = count. Slide one character right for i = k..n-1: decrement count if the outgoing character s.charAt(i - k) is a vowel, increment count if the incoming character s.charAt(i) is a vowel, and update max = Math.max(max, count).",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/max_vowels_substring_sliding_window_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Count First Window [0..k-1]",
            "description": "Scan indices 0 to k - 1 calling isVowel(s.charAt(i)) and increment count for each vowel.",
            "stateSnapshot": "for (int i = 0; i < k; i++) if (isVowel(s.charAt(i))) count++;",
            "highlight": "Init Window"
          },
          {
            "step": 2,
            "title": "Seed Best Answer",
            "description": "Initialize max = count from the first length-k substring.",
            "stateSnapshot": "int max = count;",
            "highlight": "Seed Max"
          },
          {
            "step": 3,
            "title": "Slide Window by One Step",
            "description": "For i = k..n-1, subtract the outgoing s[i - k] if vowel and add the incoming s[i] if vowel.",
            "stateSnapshot": "if (isVowel(s.charAt(i - k))) count--; if (isVowel(s.charAt(i))) count++;",
            "highlight": "Slide"
          },
          {
            "step": 4,
            "title": "Update Maximum & Return",
            "description": "Update max = Math.max(max, count) on each slide and return max after n - 1.",
            "stateSnapshot": "max = Math.max(max, count); return max;",
            "highlight": "Result"
          }
        ]
      },
      {
        "id": "brute-force",
        "label": "Brute Force (Recount Every Window)",
        "badge": "Brute Force · O(n × k)",
        "approach": "For every starting index i = 0..n-k, reset count = 0 and scan the full length-k window j = i..i+k-1 calling isVowel(s.charAt(j)). Update max = Math.max(max, count) after finishing each window.",
        "timeComplexity": "O(n * k)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/max_vowels_substring_bruteforce_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Initialize Global Maximum",
            "description": "Start with max = 0 before checking any substrings of length k.",
            "stateSnapshot": "int max = 0;",
            "highlight": "Init"
          },
          {
            "step": 2,
            "title": "Pick Window Start Index i",
            "description": "Loop i from 0 to s.length() - k and reset count = 0 for each window.",
            "stateSnapshot": "for (int i = 0; i <= s.length() - k; i++) { int count = 0;",
            "highlight": "Window Start"
          },
          {
            "step": 3,
            "title": "Recount Vowels in [i..i+k-1]",
            "description": "Scan j = i..i+k-1 calling isVowel(s.charAt(j)) and increment count on matches.",
            "stateSnapshot": "for (int j = i; j < i + k; j++) if (isVowel(s.charAt(j))) count++;",
            "highlight": "Count"
          },
          {
            "step": 4,
            "title": "Update Maximum & Return",
            "description": "Record max = Math.max(max, count) after each window and return max.",
            "stateSnapshot": "max = Math.max(max, count); return max;",
            "highlight": "Result"
          }
        ]
      }
    ],
    "description": "Given a string `s` and an integer `k`, return the **maximum number of vowel letters** in any contiguous substring of `s` with length `k`. Vowel letters in English are `'a'`, `'e'`, `'i'`, `'o'`, and `'u'`.",
    "inputFormat": "A lowercase English string `s` and an integer window size `k` (`1 <= k <= s.length()`).",
    "outputFormat": "An integer representing the maximum number of vowels in any substring of `s` of length `k`.",
    "constraints": [
      "1 <= s.length <= 10^5",
      "s consists of lowercase English letters",
      "1 <= k <= s.length"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "s = \"abciiidef\", k = 3",
        "output": "3",
        "explanation": "The substring \"iii\" contains 3 vowel letters.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "s = \"aeiou\", k = 2",
        "output": "2",
        "explanation": "Any substring of length 2 contains 2 vowels.",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "s = \"leetcode\", k = 3",
        "output": "2",
        "explanation": "\"lee\", \"eet\", and \"ode\" contain 2 vowels.",
        "type": "official"
      }
    ],
    "approach": "Because the substring length `k` is **fixed**, consecutive windows `[i - k .. i - 1]` and `[i - k + 1 .. i]` overlap on `k - 1` characters. Instead of recounting all `k` letters each time, maintain a running vowel `count`: subtract the outgoing character `s[i - k]` if it is a vowel and add the incoming character `s[i]` if it is a vowel, keeping `max = Math.max(max, count)`.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Build First Window",
        "description": "Count vowels across s[0..k-1] and initialize max = count."
      },
      {
        "step": 2,
        "title": "Remove Outgoing Character",
        "description": "If s.charAt(i - k) is a vowel, decrement count."
      },
      {
        "step": 3,
        "title": "Add Incoming Character",
        "description": "If s.charAt(i) is a vowel, increment count."
      },
      {
        "step": 4,
        "title": "Track Best Window",
        "description": "Update max = Math.max(max, count) on each slide and return max."
      }
    ],
    "timeComplexity": "O(n)",
    "timeComplexityExplanation": "Evaluates the first k characters once, then performs exactly 2 isVowel() checks per slide across the remaining n - k characters (k + 2(n - k) = 2n - k total checks).",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Uses only scalar counters (count, max, i) and character comparisons — zero auxiliary arrays or substrings.",
    "keyObservations": [
      "Sliding from window [i - k .. i - 1] to [i - k + 1 .. i] preserves k - 1 inner characters unchanged.",
      "Total isVowel() calls drop from k(n - k + 1) in Brute Force down to k + 2(n - k) in Sliding Window.",
      "If count ever equals k, the maximum possible answer has already been reached."
    ],
    "importantPattern": "Fixed-Size Sliding Window (Additive/Subtractive State)",
    "commonMistakes": [
      "Using i < s.length() - k instead of i <= s.length() - k in Brute Force, skipping the last window.",
      "Forgetting to subtract the outgoing character s.charAt(i - k) when sliding right.",
      "Creating new substring objects inside the loop instead of indexing with s.charAt()."
    ],
    "optimalApproach": "Fixed-size sliding window updating count with outgoing s[i - k] and incoming s[i] runs in O(n) time and O(1) space.",
    "relatedProblems": [
      {
        "number": 643,
        "title": "Maximum Average Subarray I",
        "difficulty": "Easy"
      },
      {
        "number": 438,
        "title": "Find All Anagrams in a String",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/maximum-number-of-vowels-in-a-substring-of-given-length/"
  },
  {
    "id": "maximum-points-you-can-obtain-from-cards",
    "number": 1423,
    "title": "Maximum Points You Can Obtain from Cards",
    "slug": "maximum-points-you-can-obtain-from-cards",
    "difficulty": "Medium",
    "categories": [
      "Arrays",
      "Sliding Window",
      "Prefix Sum"
    ],
    "addedDate": "2027-01-02",
    "visualizerUrl": "/visualizers/max_points_cards_sliding_window_visualizer.html",
    "solutions": [
      {
        "id": "sliding-window",
        "label": "Sliding Window (Left-to-Right Swap)",
        "badge": "Optimal · O(k)",
        "approach": "Start by taking the first k cards from the left (leftSum) and record max = leftSum. Then trade 1 left card out for 1 right card in for i = k - 1 down to 0: leftSum -= cardPoints[i], rightSum += cardPoints[right], right--, and update max = Math.max(max, leftSum + rightSum).",
        "timeComplexity": "O(k)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/max_points_cards_sliding_window_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Take Initial Left Hand",
            "description": "Sum the first k cards into leftSum and initialize max = leftSum and right = n - 1.",
            "stateSnapshot": "for (int i = 0; i < k; i++) leftSum += cardPoints[i]; max = leftSum; right = n - 1;",
            "highlight": "Init"
          },
          {
            "step": 2,
            "title": "Swap Out Leftmost Kept Card",
            "description": "Remove cardPoints[i] from leftSum as i steps from k - 1 down to 0.",
            "stateSnapshot": "leftSum -= cardPoints[i];",
            "highlight": "Remove Left"
          },
          {
            "step": 3,
            "title": "Swap In Rightmost Available Card",
            "description": "Add cardPoints[right] into rightSum and decrement right.",
            "stateSnapshot": "rightSum += cardPoints[right]; right--;",
            "highlight": "Add Right"
          },
          {
            "step": 4,
            "title": "Update Best Score",
            "description": "Compare leftSum + rightSum against max after each split and return max.",
            "stateSnapshot": "max = Math.max(max, leftSum + rightSum); return max;",
            "highlight": "Result"
          }
        ]
      },
      {
        "id": "brute-force",
        "label": "Brute Force (Recompute Every Split)",
        "badge": "Brute Force · O(k²)",
        "approach": "Try every valid split count leftCount = 0..k. For each split, recompute leftSum from index 0..leftCount-1 and rightSum from the last k - leftCount elements, then update max = Math.max(max, leftSum + rightSum).",
        "timeComplexity": "O(k^2)",
        "spaceComplexity": "O(1)",
        "visualizerUrl": "/visualizers/max_points_cards_bruteforce_visualizer.html",
        "flowSteps": [
          {
            "step": 1,
            "title": "Choose Split Count",
            "description": "Iterate leftCount from 0 to k, defining rightCount = k - leftCount.",
            "stateSnapshot": "for (int leftCount = 0; leftCount <= k; leftCount++)",
            "highlight": "Split"
          },
          {
            "step": 2,
            "title": "Sum Left Prefix",
            "description": "Loop i = 0..leftCount-1 to recompute leftSum from scratch.",
            "stateSnapshot": "for (int i = 0; i < leftCount; i++) leftSum += cardPoints[i];",
            "highlight": "Left Sum"
          },
          {
            "step": 3,
            "title": "Sum Right Suffix",
            "description": "Loop j = 0..rightCount-1 to recompute rightSum from the right end.",
            "stateSnapshot": "for (int j = 0; j < k - leftCount; j++) rightSum += cardPoints[n - 1 - j];",
            "highlight": "Right Sum"
          },
          {
            "step": 4,
            "title": "Track Global Maximum",
            "description": "Update max = Math.max(max, leftSum + rightSum) and return max.",
            "stateSnapshot": "max = Math.max(max, leftSum + rightSum); return max;",
            "highlight": "Result"
          }
        ]
      }
    ],
    "description": "There are several cards **arranged in a row**, and each card has an associated number of points given in the integer array `cardPoints`. In one step, you can take one card from the **beginning** or from the **end** of the row. You must take exactly `k` cards. Return the **maximum score** you can obtain.",
    "inputFormat": "An integer array `cardPoints` of length `n` and an integer `k` (`1 <= k <= n`).",
    "outputFormat": "An integer representing the maximum total points obtainable by taking `k` cards from either end.",
    "constraints": [
      "1 <= cardPoints.length <= 10^5",
      "1 <= cardPoints[i] <= 10^4",
      "1 <= k <= cardPoints.length"
    ],
    "examples": [
      {
        "exampleNumber": 1,
        "input": "cardPoints = [1, 2, 3, 4, 5, 6, 1], k = 3",
        "output": "12",
        "explanation": "Take the three cards on the right: 1 + 6 + 5 = 12.",
        "type": "official"
      },
      {
        "exampleNumber": 2,
        "input": "cardPoints = [2, 2, 2], k = 2",
        "output": "4",
        "explanation": "Regardless of which two cards you take, the score is always 4.",
        "type": "official"
      },
      {
        "exampleNumber": 3,
        "input": "cardPoints = [9, 7, 7, 9, 7, 7, 9], k = 7",
        "output": "55",
        "explanation": "You must take all 7 cards, giving the sum of the entire array (55).",
        "type": "official"
      }
    ],
    "approach": "Taking `k` cards from either end is equivalent to choosing `leftCount` cards from the front and `k - leftCount` cards from the back (for `0 <= leftCount <= k`). Start with all `k` cards from the front (`leftSum`), then slide the split one card at a time in `O(1)` per swap: subtract `cardPoints[i]` from the left and add `cardPoints[right]` from the right, updating `max` at every split.",
    "flowSteps": [
      {
        "step": 1,
        "title": "Build Initial k-Left Hand",
        "description": "Sum cardPoints[0..k-1] into leftSum and set max = leftSum."
      },
      {
        "step": 2,
        "title": "Trade One Left for One Right",
        "description": "For i = k - 1 down to 0, subtract cardPoints[i] from leftSum and add cardPoints[right] to rightSum."
      },
      {
        "step": 3,
        "title": "Advance Right Pointer",
        "description": "Decrement right after adding cardPoints[right] so the two ends never collide even when k == n."
      },
      {
        "step": 4,
        "title": "Return Best Split Score",
        "description": "Track max = Math.max(max, leftSum + rightSum) across all k + 1 splits and return max."
      }
    ],
    "timeComplexity": "O(k)",
    "timeComplexityExplanation": "Loop 1 reads k cards once, and Loop 2 performs k constant-time swaps (1 subtraction + 1 addition each) = 3k reads/updates, which is O(k) and never touches the middle n - 2k cards.",
    "spaceComplexity": "O(1)",
    "spaceComplexityExplanation": "Maintains only primitive scalar variables (n, leftSum, rightSum, max, right, i) with zero auxiliary arrays.",
    "keyObservations": [
      "Every valid sequence of k picks from either end reduces to some split (L left prefix cards + (k - L) right suffix cards).",
      "Re-summing every split takes k(k + 1) additions (O(k^2)); sliding one swap at a time reduces this to 3k = O(k) updates.",
      "Even when k == n, pointer i (k - 1 down to 0) and pointer right (n - 1 down to 0) visit disjoint roles cleanly."
    ],
    "importantPattern": "Fixed-Size Split / End-to-End Sliding Window",
    "commonMistakes": [
      "Forgetting to include the all-left split (init max = leftSum before the swap loop).",
      "Resetting leftSum or rightSum inside the swap loop instead of maintaining running totals.",
      "Using a greedy rule (always picking the larger visible end), which fails when a high-value card sits behind a smaller card."
    ],
    "optimalApproach": "Initialize leftSum with the first k cards and perform k O(1) left-for-right swaps to evaluate all k + 1 splits in O(k) time and O(1) space.",
    "relatedProblems": [
      {
        "number": 643,
        "title": "Maximum Average Subarray I",
        "difficulty": "Easy"
      },
      {
        "number": 1456,
        "title": "Maximum Number of Vowels in a Substring of Given Length",
        "difficulty": "Medium"
      }
    ],
    "leetcodeUrl": "https://leetcode.com/problems/maximum-points-you-can-obtain-from-cards/"
  }
];
