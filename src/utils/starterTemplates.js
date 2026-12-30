export const IDE_LANGUAGES = [
  { id: 'javascript', label: 'JavaScript', short: 'JS', engine: 'Local Sandbox', wandboxCompiler: null },
  { id: 'python', label: 'Python 3', short: 'PY', engine: 'Wandbox Python', wandboxCompiler: 'cpython-3.15.2' },
  { id: 'cpp', label: 'C++ 20', short: 'C++', engine: 'Wandbox GCC 13', wandboxCompiler: 'gcc-13.2.0' },
  { id: 'java', label: 'Java 21', short: 'Java', engine: 'Wandbox JDK 21', wandboxCompiler: 'openjdk-jdk-21+35' },
]

// Exact curated starter templates & sample stdin for popular interview questions
const CURATED_SAMPLES = {
  'Two Sum': {
    stdin: '2 7 11 15\n9',
    javascript: `// Two Sum — Hash Map O(n) time, O(n) space
function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}

const nums = (readLine() || '2 7 11 15').trim().split(/\\s+/).map(Number);
const target = Number(readLine() || '9');
console.log('Indices:', JSON.stringify(twoSum(nums, target)));`,
    python: `# Two Sum — Hash Map O(n) time, O(n) space
import sys

def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []

lines = sys.stdin.read().strip().splitlines()
nums = list(map(int, (lines[0] if lines else '2 7 11 15').split()))
target = int(lines[1]) if len(lines) > 1 else 9
print('Indices:', two_sum(nums, target))`,
    cpp: `// Two Sum — Hash Map O(n) time, O(n) space
#include <iostream>
#include <sstream>
#include <vector>
#include <unordered_map>
using namespace std;

vector<int> twoSum(const vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < (int)nums.size(); i++) {
        int need = target - nums[i];
        if (seen.count(need)) return {seen[need], i};
        seen[nums[i]] = i;
    }
    return {};
}

int main() {
    string line;
    getline(cin, line);
    stringstream ss(line.empty() ? "2 7 11 15" : line);
    vector<int> nums;
    int x;
    while (ss >> x) nums.push_back(x);
    int target = 9;
    cin >> target;
    auto ans = twoSum(nums, target);
    cout << "Indices: [";
    for (size_t i = 0; i < ans.size(); i++) cout << (i ? ", " : "") << ans[i];
    cout << "]\\n";
    return 0;
}`,
    java: `// Two Sum — Hash Map O(n) time, O(n) space
import java.util.*;

class Main {
    static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (seen.containsKey(need)) return new int[]{seen.get(need), i};
            seen.put(nums[i], i);
        }
        return new int[]{};
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String line = sc.hasNextLine() ? sc.nextLine().trim() : "2 7 11 15";
        if (line.isEmpty()) line = "2 7 11 15";
        String[] parts = line.split("\\\\s+");
        int[] nums = new int[parts.length];
        for (int i = 0; i < parts.length; i++) nums[i] = Integer.parseInt(parts[i]);
        int target = sc.hasNextInt() ? sc.nextInt() : 9;
        System.out.println("Indices: " + Arrays.toString(twoSum(nums, target)));
    }
}`,
  },
  'Largest Element in an Array': {
    stdin: '3 10 4 28 7 19',
    javascript: `// Largest Element in an Array — O(n) time, O(1) space
function largestElement(arr) {
  let maxVal = -Infinity;
  for (const x of arr) {
    if (x > maxVal) maxVal = x;
  }
  return maxVal;
}

const arr = (readLine() || '3 10 4 28 7 19').trim().split(/\\s+/).map(Number);
console.log('Largest:', largestElement(arr));`,
    python: `# Largest Element in an Array — O(n) time, O(1) space
import sys

def largest_element(arr):
    max_val = arr[0]
    for x in arr[1:]:
        if x > max_val:
            max_val = x
    return max_val

raw = sys.stdin.read().strip() or '3 10 4 28 7 19'
arr = list(map(int, raw.split()))
print('Largest:', largest_element(arr))`,
    cpp: `#include <iostream>
#include <vector>
#include <climits>
using namespace std;

int main() {
    vector<int> arr;
    int x;
    while (cin >> x) arr.push_back(x);
    if (arr.empty()) arr = {3, 10, 4, 28, 7, 19};
    int best = INT_MIN;
    for (int v : arr) best = max(best, v);
    cout << "Largest: " << best << "\\n";
    return 0;
}`,
    java: `import java.util.*;

class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        List<Integer> arr = new ArrayList<>();
        while (sc.hasNextInt()) arr.add(sc.nextInt());
        if (arr.isEmpty()) arr = Arrays.asList(3, 10, 4, 28, 7, 19);
        int best = Integer.MIN_VALUE;
        for (int v : arr) best = Math.max(best, v);
        System.out.println("Largest: " + best);
    }
}`,
  },
  "Maximum Subarray Sum (Kadane's Algorithm)": {
    stdin: '-2 1 -3 4 -1 2 1 -5 4',
    javascript: `// Kadane's Algorithm — O(n) time, O(1) space
function maxSubArray(nums) {
  let curr = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    curr = Math.max(nums[i], curr + nums[i]);
    best = Math.max(best, curr);
  }
  return best;
}

const nums = (readLine() || '-2 1 -3 4 -1 2 1 -5 4').trim().split(/\\s+/).map(Number);
console.log('Max Subarray Sum:', maxSubArray(nums));`,
    python: `# Kadane's Algorithm — O(n) time, O(1) space
import sys

def max_sub_array(nums):
    curr = best = nums[0]
    for x in nums[1:]:
        curr = max(x, curr + x)
        best = max(best, curr)
    return best

raw = sys.stdin.read().strip() or '-2 1 -3 4 -1 2 1 -5 4'
nums = list(map(int, raw.split()))
print('Max Subarray Sum:', max_sub_array(nums))`,
    cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> nums;
    int x;
    while (cin >> x) nums.push_back(x);
    if (nums.empty()) nums = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
    int curr = nums[0], best = nums[0];
    for (size_t i = 1; i < nums.size(); i++) {
        curr = max(nums[i], curr + nums[i]);
        best = max(best, curr);
    }
    cout << "Max Subarray Sum: " << best << "\\n";
    return 0;
}`,
    java: `import java.util.*;

class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        List<Integer> nums = new ArrayList<>();
        while (sc.hasNextInt()) nums.add(sc.nextInt());
        if (nums.isEmpty()) nums = Arrays.asList(-2, 1, -3, 4, -1, 2, 1, -5, 4);
        int curr = nums.get(0), best = nums.get(0);
        for (int i = 1; i < nums.size(); i++) {
            curr = Math.max(nums.get(i), curr + nums.get(i));
            best = Math.max(best, curr);
        }
        System.out.println("Max Subarray Sum: " + best);
    }
}`,
  },
  'Valid Parentheses': {
    stdin: '({[]})',
    javascript: `// Valid Parentheses — Stack O(n) time, O(n) space
function isValid(s) {
  const stack = [];
  const pairs = { ')': '(', '}': '{', ']': '[' };
  for (const ch of s) {
    if (ch in pairs) {
      if (stack.pop() !== pairs[ch]) return false;
    } else if ('({['.includes(ch)) {
      stack.push(ch);
    }
  }
  return stack.length === 0;
}

const s = (readLine() || '({[]})').trim();
console.log(s, '=>', isValid(s));`,
    python: `# Valid Parentheses — Stack O(n) time, O(n) space
import sys

def is_valid(s):
    stack = []
    pairs = {')': '(', '}': '{', ']': '['}
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        elif ch in '({[':
            stack.append(ch)
    return not stack

s = sys.stdin.read().strip() or '({[]})'
print(s, '=>', is_valid(s))`,
    cpp: `#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool isValid(const string& s) {
    stack<char> st;
    for (char ch : s) {
        if (ch == '(' || ch == '{' || ch == '[') st.push(ch);
        else if (ch == ')' || ch == '}' || ch == ']') {
            if (st.empty()) return false;
            char top = st.top(); st.pop();
            if ((ch == ')' && top != '(') || (ch == '}' && top != '{') || (ch == ']' && top != '[')) return false;
        }
    }
    return st.empty();
}

int main() {
    string s;
    if (!(cin >> s)) s = "({[]})";
    cout << s << " => " << (isValid(s) ? "true" : "false") << "\\n";
    return 0;
}`,
    java: `import java.util.*;

class Main {
    static boolean isValid(String s) {
        Deque<Character> st = new ArrayDeque<>();
        for (char ch : s.toCharArray()) {
            if (ch == '(' || ch == '{' || ch == '[') st.push(ch);
            else if (ch == ')' || ch == '}' || ch == ']') {
                if (st.isEmpty()) return false;
                char top = st.pop();
                if ((ch == ')' && top != '(') || (ch == '}' && top != '{') || (ch == ']' && top != '[')) return false;
            }
        }
        return st.isEmpty();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNext() ? sc.next() : "({[]})";
        System.out.println(s + " => " + isValid(s));
    }
}`,
  },
}

export function getDefaultStdin(question) {
  return CURATED_SAMPLES[question?.name]?.stdin ?? '5\n1 2 3 4 5'
}

export function getStarterCode(question, language) {
  const curated = CURATED_SAMPLES[question?.name]
  if (curated?.[language]) return curated[language]

  const title = question?.name || 'DSA Problem'
  const topic = question?.categoryName || 'DSA'
  const diff = question?.difficulty || 'Medium'
  const target = `${question?.time || 'O(n)'} time, ${question?.space || 'O(1)'} space`

  if (language === 'javascript') {
    return `// ${title} (${topic} • ${diff})
// Target complexity: ${target}

function solve(input) {
  // Write your solution here
  return \`Ready to solve: ${title} | Input: \${input.replace(/\\n/g, ' ')}\`;
}

const raw = input.trim();
console.log(solve(raw));`
  }

  if (language === 'python') {
    return `# ${title} (${topic} • ${diff})
# Target complexity: ${target}
import sys

def solve(raw_input: str):
    # Write your solution here
    return f"Ready to solve: ${title} | Input: {raw_input.replace(chr(10), ' ')}"

if __name__ == "__main__":
    data = sys.stdin.read().strip()
    print(solve(data))`
  }

  if (language === 'cpp') {
    return `// ${title} (${topic} • ${diff})
// Target complexity: ${target}
#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // Write your solution here
    string line;
    getline(cin, line);
    cout << "Ready to solve: ${title}" << (line.empty() ? "" : " | Input: " + line) << "\\n";
    return 0;
}`
  }

  // Java 21 (non-public Main class compiles cleanly on Wandbox)
  return `// ${title} (${topic} • ${diff})
// Target complexity: ${target}
import java.util.*;

class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String line = sc.hasNextLine() ? sc.nextLine() : "";
        // Write your solution here
        System.out.println("Ready to solve: ${title}" + (line.isEmpty() ? "" : " | Input: " + line));
    }
}`
}
