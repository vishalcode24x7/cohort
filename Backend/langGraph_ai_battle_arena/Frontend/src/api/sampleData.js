export const FACTORIAL_BATTLE_DATA = {
  problem: 'write an code for factorial function in js',
  solution_1:
    'Certainly! Below is a simple implementation of a factorial function in JavaScript. This function calculates the factorial of a given non-negative integer `n`.\n\n```javascript\nfunction factorial(n) {\n    if (n < 0) {\n        throw new Error("Factorial is not defined for negative numbers.");\n    }\n    if (n === 0 || n === 1) {\n        return 1;\n    }\n    let result = 1;\n    for (let i = 2; i <= n; i++) {\n        result *= i;\n    }\n    return result;\n}\n\n// Example usage:\nconsole.log(factorial(5)); // Output: 120\nconsole.log(factorial(0)); // Output: 1\nconsole.log(factorial(1)); // Output: 1\n```\n\n### Explanation:\n- **Input Validation**: The function first checks if the input `n` is negative. If it is, an error is thrown because the factorial is not defined for negative numbers.\n- **Base Case**: If `n` is 0 or 1, the function returns 1, since the factorial of 0 and 1 is 1.\n- **Iterative Calculation**: For `n > 1`, the function initializes `result` to 1 and then iterates from 2 to `n`, multiplying `result` by each integer in this range.\n\n### Recursive Version:\nIf you prefer a recursive implementation, here it is:\n\n```javascript\nfunction factorialRecursive(n) {\n    if (n < 0) {\n        throw new Error("Factorial is not defined for negative numbers.");\n    }\n    if (n === 0 || n === 1) {\n        return 1;\n    }\n    return n * factorialRecursive(n - 1);\n}\n\n// Example usage:\nconsole.log(factorialRecursive(5)); // Output: 120\nconsole.log(factorialRecursive(0)); // Output: 1\nconsole.log(factorialRecursive(1)); // Output: 1\n```\n\n### Explanation:\n- **Base Case**: Similar to the iterative version, if `n` is 0 or 1, the function returns 1.\n- **Recursive Step**: For `n > 1`, the function calls itself with `n-1` and multiplies the result by `n`.\n\nBoth versions are correct and can be used depending on your preference or specific requirements.',
  solution_2:
    'Certainly! Here’s a simple implementation of a factorial function in JavaScript using both iterative and recursive approaches.\n\n### Iterative Approach\n\n```javascript\nfunction factorialIterative(n) {\n    if (n < 0) return "Factorial is not defined for negative numbers";\n    let result = 1;\n    for (let i = 2; i <= n; i++) {\n        result *= i;\n    }\n    return result;\n}\n\n// Example usage\nconsole.log(factorialIterative(5)); // Output: 120\n```\n\n### Recursive Approach\n\n```javascript\nfunction factorialRecursive(n) {\n    if (n < 0) return "Factorial is not defined for negative numbers";\n    if (n === 0 || n === 1) return 1;\n    return n * factorialRecursive(n - 1);\n}\n\n// Example usage\nconsole.log(factorialRecursive(5)); // Output: 120\n```\n\n### Explanation:\n- **Iterative Approach**: This function uses a loop to multiply numbers from 2 up to `n`, storing the result in the variable `result`.\n- **Recursive Approach**: This function calls itself with `n-1` until it reaches the base case (either 0 or 1), at which point it returns `1`.\n\nYou can use either of these functions depending on your preference!',
  judge: {
    solution_1_score: 10,
    solution_2_score: 8.5,
    solution_1_reasoning:
      'Solution 1 provides both iterative and recursive implementations with clear explanations and examples. It uses idiomatic JavaScript error handling by throwing an Error for negative inputs rather than returning a string, which prevents unexpected bugs in mathematical calculations downstream.',
    solution_2_reasoning:
      'Solution 2 also provides both iterative and recursive implementations with clear explanations. However, returning a string error message instead of throwing an Error or returning NaN/undefined is poor practice in JavaScript for mathematical utility functions.',
  },
}

export const DEBOUNCE_BATTLE_DATA = {
  problem: 'create a custom useDebounce hook in React',
  solution_1: `Here is a basic \`useDebounce\` hook in React:

\`\`\`javascript
import { useState, useEffect } from "react";

export function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
\`\`\`

### Explanation:
- Updates \`debouncedValue\` only after \`delay\` milliseconds have passed without \`value\` changing.
- Cleans up the timeout whenever dependencies change.`,
  solution_2: `Here is a production-ready \`useDebounce\` hook with a sensible default delay and usage example:

\`\`\`javascript
import { useEffect, useState } from "react";

export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedValue(value);
    }, Math.max(0, delay));

    return () => clearTimeout(timeoutId);
  }, [value, delay]);

  return debouncedValue;
}

// Example usage:
// const debouncedQuery = useDebounce(query, 350);
// useEffect(() => { fetchResults(debouncedQuery); }, [debouncedQuery]);
\`\`\`

### Key Improvements:
- **Default Delay**: Defaults to \`300ms\` so callers can omit the second argument.
- **Safety Guard**: Clamps negative delays using \`Math.max(0, delay)\`.
- **Clear Cleanup**: Cancels pending timers on unmount and rapid input changes.`,
  judge: {
    solution_1_score: 8.5,
    solution_2_score: 9.5,
    solution_1_reasoning:
      'Solution 1 delivers a concise, accurate implementation with proper effect cleanup. It lacks a default delay and a practical usage example showing how consumers integrate it in a component.',
    solution_2_reasoning:
      'Solution 2 provides the same clean hook core plus a sensible default delay, negative-delay protection, and a realistic search-input usage pattern, making it immediately ready for real React apps.',
  },
}

export const INITIAL_BATTLES = [
  {
    id: 'battle-factorial-js',
    title: 'Factorial function in JS',
    createdAt: '2026-12-28T09:30:00.000Z',
    turns: [
      {
        id: 'turn-factorial-1',
        status: 'complete',
        meta: { mode: 'sample', latencyMs: 1180 },
        ...FACTORIAL_BATTLE_DATA,
      },
    ],
  },
  {
    id: 'battle-debounce-react',
    title: 'useDebounce hook in React',
    createdAt: '2026-12-28T09:15:00.000Z',
    turns: [
      {
        id: 'turn-debounce-1',
        status: 'complete',
        meta: { mode: 'sample', latencyMs: 1040 },
        ...DEBOUNCE_BATTLE_DATA,
      },
    ],
  },
]

export const SUGGESTED_PROMPTS = [
  'write an code for factorial function in js',
  'create a custom useDebounce hook in React',
  'write a binary search function in Python',
  'SQL query to find the top 3 salaries per department',
]

export function generateSampleBattle(problem) {
  const lower = problem.toLowerCase()

  if (lower.includes('factorial')) {
    return { ...FACTORIAL_BATTLE_DATA, problem }
  }

  if (lower.includes('debounce')) {
    return { ...DEBOUNCE_BATTLE_DATA, problem }
  }

  if (lower.includes('binary search')) {
    return {
      problem,
      solution_1: `Below is a clean iterative binary search in Python with type hints and clear complexity notes.

\`\`\`python
def binary_search(arr: list[int], target: int) -> int:
    left, right = 0, len(arr) - 1

    while left <= right:
        mid = left + (right - left) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1

    return -1

# Example usage:
print(binary_search([1, 3, 5, 7, 9], 7))  # Output: 3
\`\`\`

### Explanation:
- **Safe Midpoint**: \`left + (right - left) // 2\` avoids overflow habits from other languages.
- **Complexity**: Runs in **O(log n)** time and **O(1)** space.`,
      solution_2: `Here is a concise recursive binary search in Python:

\`\`\`python
def binary_search(arr, target, low=0, high=None):
    if high is None:
        high = len(arr) - 1
    if low > high:
        return -1

    mid = (low + high) // 2
    if arr[mid] == target:
        return mid
    elif arr[mid] < target:
        return binary_search(arr, target, mid + 1, high)
    else:
        return binary_search(arr, target, low, mid - 1)
\`\`\`

### Explanation:
- Splits the search range recursively until finding \`target\` or exhausting the interval.`,
      judge: {
        solution_1_score: 9.5,
        solution_2_score: 8,
        solution_1_reasoning:
          'Solution 1 uses an iterative approach achieving O(1) auxiliary space, includes type annotations, avoids recursion depth limits on large arrays, and provides a clear usage example.',
        solution_2_reasoning:
          'Solution 2 is mathematically correct and readable, but recursion uses O(log n) stack frames and risks hitting Python recursion limits for huge lists. It also omits type hints and examples.',
      },
    }
  }

  if (lower.includes('sql') || lower.includes('salar')) {
    return {
      problem,
      solution_1: `Use \`DENSE_RANK()\` inside a CTE so employees tied for a top salary are all preserved cleanly:

\`\`\`sql
WITH ranked_salaries AS (
  SELECT
    id,
    name,
    department_id,
    salary,
    DENSE_RANK() OVER (
      PARTITION BY department_id
      ORDER BY salary DESC
    ) AS salary_rank
  FROM employees
)
SELECT id, name, department_id, salary
FROM ranked_salaries
WHERE salary_rank <= 3
ORDER BY department_id, salary DESC;
\`\`\`

### Explanation:
- **Handles Ties Properly**: \`DENSE_RANK()\` ensures tied top earners are included without skipping rank numbers.
- **Readable CTE**: Separates ranking logic from filtering.`,
      solution_2: `Here is a query using \`ROW_NUMBER()\` to pick up to 3 earners per department:

\`\`\`sql
SELECT id, name, department_id, salary
FROM (
  SELECT
    id,
    name,
    department_id,
    salary,
    ROW_NUMBER() OVER (
      PARTITION BY department_id
      ORDER BY salary DESC
    ) AS rn
  FROM employees
) t
WHERE rn <= 3;
\`\`\`

### Explanation:
- Always returns at most 3 rows per department using a subquery.`,
      judge: {
        solution_1_score: 9.5,
        solution_2_score: 8,
        solution_1_reasoning:
          'Solution 1 correctly selects DENSE_RANK() for "top 3 salaries" semantics, handles salary ties cleanly, uses a readable CTE, and includes deterministic ordering.',
        solution_2_reasoning:
          'Solution 2 is valid SQL, but ROW_NUMBER() arbitrarily drops tied salaries inside the top 3. It also lacks an outer ORDER BY clause.',
      },
    }
  }

  return {
    problem,
    solution_1: `Here is a structured, production-minded approach to **"${problem}"**:

\`\`\`javascript
/**
 * Reference solution template with explicit validation.
 */
function solve(input) {
  if (input == null) {
    throw new Error("Input must not be null or undefined.");
  }

  return {
    prompt: "${problem.replace(/"/g, '\\"')}",
    status: "solved",
    timestamp: new Date().toISOString(),
  };
}
\`\`\`

### Highlights:
- **Input Validation**: Fails loudly with a clear \`Error\` instead of propagating invalid state.
- **Predictable Contract**: Returns a consistent structured shape that is easy to test.
- **Next Step**: Switch to **Live** mode in the sidebar to query your LangGraph backend directly.`,
    solution_2: `Here is a concise quick-start answer for **"${problem}"**:

\`\`\`javascript
const solve = (input) => ({
  result: input ?? "default",
  ok: true,
});
\`\`\`

### Summary:
- Keeps the implementation minimal and readable.
- Uses nullish coalescing (\`??\`) as a fallback instead of throwing an error.`,
    judge: {
      solution_1_score: 9,
      solution_2_score: 7.5,
      solution_1_reasoning:
        'Solution 1 gives a more explicit, maintainable structure with proper validation and clear documentation explaining trade-offs. (Generated in Sample Mode — switch to Live Mode for real LangGraph models.)',
      solution_2_reasoning:
        'Solution 2 is concise and easy to scan, but silently falls back on missing input instead of validating assumptions, which can hide bugs in production code.',
    },
  }
}
