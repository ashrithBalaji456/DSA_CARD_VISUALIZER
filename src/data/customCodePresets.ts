import type { ArrayDisplayMode, JavaVersionOption, StructureLens } from '../types/customVisualizer';

export interface CodePreset {
  id: string;
  title: string;
  badge: string;
  description: string;
  javaVersion: JavaVersionOption;
  testArgs?: string;
  recommendedArrayDisplay: ArrayDisplayMode;
  recommendedLens?: StructureLens;
  code: string;
}

export const CUSTOM_CODE_PRESETS: CodePreset[] = [
  {
    id: 'sorting-bars-boxes',
    title: 'Bubble / Selection Sort (Bars + Swaps)',
    badge: 'Bars + Boxes',
    description: 'Watch proportional bars & indexed boxes animate swaps with i/j pointers.',
    javaVersion: 'auto',
    recommendedArrayDisplay: 'bars-boxes',
    code: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[] arr = {64, 25, 12, 42, 11, 50, 31};
        int n = arr.length;
        for (int i = 0; i < n - 1; i++) {
            int minIdx = i;
            for (int j = i + 1; j < n; j++) {
                if (arr[j] < arr[minIdx]) {
                    minIdx = j;
                }
            }
            int temp = arr[minIdx];
            arr[minIdx] = arr[i];
            arr[i] = temp;
        }
        System.out.println("Sorted: " + Arrays.toString(arr));
    }
}`,
  },
  {
    id: 'binary-search-pointers',
    title: 'Binary Search (Pointers + Array)',
    badge: 'Pointers',
    description: 'Tracks low, mid, and high pointer arrows across sorted array boxes.',
    javaVersion: 'auto',
    recommendedArrayDisplay: 'boxes',
    code: `public class Main {
    static int binarySearch(int[] nums, int target) {
        int low = 0, high = nums.length - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) low = mid + 1;
            else high = mid - 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] nums = {2, 5, 8, 12, 16, 23, 38, 56, 72};
        int idx = binarySearch(nums, 23);
        System.out.println("Found 23 at index: " + idx);
    }
}`,
  },
  {
    id: 'recursion-tree-memo',
    title: 'Fibonacci + Memoization (Recursion Tree)',
    badge: 'Recursion Tree',
    description: 'Builds the live recursion call tree with return values & Memo Hit detection.',
    javaVersion: 'auto',
    recommendedArrayDisplay: 'boxes',
    code: `import java.util.*;

public class Main {
    static int fib(int n, Map<Integer, Integer> memo) {
        if (n <= 1) return n;
        if (memo.containsKey(n)) {
            return memo.get(n);
        }
        int left = fib(n - 1, memo);
        int right = fib(n - 2, memo);
        int ans = left + right;
        memo.put(n, ans);
        return ans;
    }

    public static void main(String[] args) {
        Map<Integer, Integer> memo = new HashMap<>();
        int res = fib(5, memo);
        System.out.println("fib(5) = " + res);
    }
}`,
  },
  {
    id: 'linked-list-reverse',
    title: 'Reverse Linked List (Node Pointers)',
    badge: 'Linked List',
    description: 'Visualizes ListNode next references and prev/curr/head pointer badges.',
    javaVersion: 'auto',
    recommendedArrayDisplay: 'boxes',
    code: `public class Main {
    static class ListNode {
        int val;
        ListNode next;
        ListNode(int v) { val = v; }
    }

    static ListNode reverse(ListNode head) {
        ListNode prev = null;
        ListNode curr = head;
        while (curr != null) {
            ListNode nextTemp = curr.next;
            curr.next = prev;
            prev = curr;
            curr = nextTemp;
        }
        return prev;
    }

    public static void main(String[] args) {
        ListNode head = new ListNode(10);
        head.next = new ListNode(20);
        head.next.next = new ListNode(30);
        head.next.next.next = new ListNode(40);
        ListNode rev = reverse(head);
        System.out.println("New head = " + rev.val);
    }
}`,
  },
  {
    id: 'binary-tree-dfs',
    title: 'Binary Tree Max Depth (Tree + Recursion)',
    badge: 'Binary Tree',
    description: 'Renders custom TreeNode hierarchy alongside live DFS recursion tree.',
    javaVersion: 'auto',
    recommendedArrayDisplay: 'boxes',
    code: `public class Main {
    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int v) { val = v; }
    }

    static int maxDepth(TreeNode node) {
        if (node == null) return 0;
        int l = maxDepth(node.left);
        int r = maxDepth(node.right);
        return 1 + Math.max(l, r);
    }

    public static void main(String[] args) {
        TreeNode root = new TreeNode(1);
        root.left = new TreeNode(2);
        root.right = new TreeNode(3);
        root.left.left = new TreeNode(4);
        root.left.right = new TreeNode(5);
        System.out.println("Depth = " + maxDepth(root));
    }
}`,
  },
  {
    id: 'graph-bfs',
    title: 'Graph BFS Traversal (Graph + Queue)',
    badge: 'Graph + Queue',
    description: 'Visualizes adjacency map as a Graph along with FIFO Queue and visited[].',
    javaVersion: 'auto',
    recommendedArrayDisplay: 'boxes',
    recommendedLens: 'graph',
    code: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Map<Integer, List<Integer>> adj = new HashMap<>();
        adj.put(0, Arrays.asList(1, 2));
        adj.put(1, Arrays.asList(0, 3, 4));
        adj.put(2, Arrays.asList(0, 4));
        adj.put(3, Arrays.asList(1, 5));
        adj.put(4, Arrays.asList(1, 2, 5));
        adj.put(5, Arrays.asList(3, 4));

        boolean[] visited = new boolean[6];
        Queue<Integer> q = new ArrayDeque<>();
        q.offer(0);
        visited[0] = true;

        while (!q.isEmpty()) {
            int u = q.poll();
            System.out.print(u + " ");
            for (int v : adj.getOrDefault(u, List.of())) {
                if (!visited[v]) {
                    visited[v] = true;
                    q.offer(v);
                }
            }
        }
    }
}`,
  },
  {
    id: 'dp-table-2d',
    title: 'Unique Paths 2D DP Grid',
    badge: '2D DP Table',
    description: '2D int[][] table highlighting active (r, c) cell & transition dependencies.',
    javaVersion: 'auto',
    recommendedArrayDisplay: 'boxes',
    recommendedLens: 'dp-table',
    code: `public class Main {
    public static void main(String[] args) {
        int m = 3, n = 4;
        int[][] dp = new int[m][n];
        for (int i = 0; i < m; i++) dp[i][0] = 1;
        for (int j = 0; j < n; j++) dp[0][j] = 1;
        for (int i = 1; i < m; i++) {
            for (int j = 1; j < n; j++) {
                dp[i][j] = dp[i - 1][j] + dp[i][j - 1];
            }
        }
        System.out.println("Paths = " + dp[m - 1][n - 1]);
    }
}`,
  },
  {
    id: 'stack-brackets',
    title: 'Balanced Parentheses (Stack + HashMap)',
    badge: 'Stack LIFO',
    description: 'LIFO Stack vessel + HashMap lookup pairs.',
    javaVersion: 'auto',
    recommendedArrayDisplay: 'boxes',
    code: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        String s = "{[()]}";
        Stack<Character> stack = new Stack<>();
        Map<Character, Character> pairs = new HashMap<>();
        pairs.put(')', '(');
        pairs.put(']', '[');
        pairs.put('}', '{');

        boolean valid = true;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (pairs.containsValue(c)) {
                stack.push(c);
            } else if (stack.isEmpty() || stack.pop() != pairs.get(c)) {
                valid = false;
                break;
            }
        }
        System.out.println("Valid = " + (valid && stack.isEmpty()));
    }
}`,
  },
  {
    id: 'heap-dsu-bars',
    title: 'Union-Find (DSU) & Min-Heap',
    badge: 'DSU / Heap',
    description: 'Switch between Array, DSU Forest, Binary Heap Tree, and Bars+Boxes.',
    javaVersion: 'auto',
    recommendedArrayDisplay: 'boxes',
    code: `import java.util.*;

public class Main {
    static int find(int[] parent, int x) {
        if (parent[x] != x) parent[x] = find(parent, parent[x]);
        return parent[x];
    }

    public static void main(String[] args) {
        int[] parent = {0, 1, 2, 3, 4};
        parent[1] = 0;
        parent[2] = 0;
        parent[4] = 3;
        parent[3] = 2;
        int root = find(parent, 4);

        PriorityQueue<Integer> pq = new PriorityQueue<>();
        pq.add(15); pq.add(4); pq.add(9); pq.add(2);
        int smallest = pq.poll();
        System.out.println("Root=" + root + ", Min=" + smallest);
    }
}`,
  },
  {
    id: 'java21-solution-snippet',
    title: 'LeetCode Solution Snippet (Java 17/21)',
    badge: 'Solution Wrapper',
    description: 'Paste a Solution method without main() — auto-detects version & test args.',
    javaVersion: 'auto',
    testArgs: 'nums = [2, 7, 11, 15], target = 9',
    recommendedArrayDisplay: 'bars-boxes',
    code: `import java.util.*;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        var map = new HashMap<Integer, Integer>();
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (map.containsKey(need)) {
                return new int[]{map.get(need), i};
            }
            map.put(nums[i], i);
        }
        return new int[]{-1, -1};
    }
}`,
  },
  {
    id: 'crash-debugger-demo',
    title: 'Runtime Bug Debugger (Out-Of-Bounds Demo)',
    badge: 'Crash Replay',
    description: 'Replays all valid steps right up to the crash line and shows exact exception.',
    javaVersion: 'auto',
    recommendedArrayDisplay: 'bars-boxes',
    code: `public class Main {
    public static void main(String[] args) {
        int[] arr = {10, 20, 30, 40};
        int sum = 0;
        // Intentional bug: i <= arr.length goes 1 past the last index!
        for (int i = 0; i <= arr.length; i++) {
            sum += arr[i];
        }
        System.out.println("Sum = " + sum);
    }
}`,
  },
];
