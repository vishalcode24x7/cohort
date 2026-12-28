export function formatScore(value) {
  const num = Number(value ?? 0)
  if (Number.isNaN(num)) return '0'
  return Number.isInteger(num) ? String(num) : num.toFixed(1)
}

export function formatScoreFixed(value) {
  const num = Number(value ?? 0)
  return Number.isNaN(num) ? '0.0' : num.toFixed(1)
}

export function summarizePrompt(prompt) {
  const cleaned = String(prompt ?? '').trim().replace(/\s+/g, ' ')
  if (!cleaned) return 'New Battle'
  const capitalized = cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
  return capitalized.length > 36 ? `${capitalized.slice(0, 36)}…` : capitalized
}

export function clampScore(value) {
  const num = Number(value)
  if (Number.isNaN(num)) return 0
  return Math.max(0, Math.min(10, num))
}

export function normalizeBattleResponse(raw, fallbackProblem = '') {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Empty or invalid response payload from server.')
  }

  if (typeof raw.solution_1 !== 'string' || typeof raw.solution_2 !== 'string') {
    throw new Error('Response is missing solution_1 or solution_2 strings.')
  }

  if (!raw.judge || typeof raw.judge !== 'object') {
    throw new Error('Response is missing judge evaluation object.')
  }

  return {
    problem: typeof raw.problem === 'string' && raw.problem.trim() ? raw.problem : fallbackProblem,
    solution_1: raw.solution_1,
    solution_2: raw.solution_2,
    judge: {
      solution_1_score: clampScore(raw.judge.solution_1_score),
      solution_2_score: clampScore(raw.judge.solution_2_score),
      solution_1_reasoning: String(raw.judge.solution_1_reasoning ?? 'No reasoning provided.'),
      solution_2_reasoning: String(raw.judge.solution_2_reasoning ?? 'No reasoning provided.'),
    },
  }
}

export function computeVerdict(judge) {
  const s1 = clampScore(judge?.solution_1_score)
  const s2 = clampScore(judge?.solution_2_score)
  const delta = Math.abs(Number((s1 - s2).toFixed(1)))

  if (s1 > s2) {
    return {
      winner: 'solution_1',
      label: 'Solution 1',
      delta,
      s1,
      s2,
      s1Percent: s1 * 10,
      s2Percent: s2 * 10,
      summaryText: `Recommended: Solution 1 (+${formatScore(delta)} pts)`,
      shortText: `Winner: Solution 1 (${formatScore(s1)} vs ${formatScore(s2)})`,
    }
  }

  if (s2 > s1) {
    return {
      winner: 'solution_2',
      label: 'Solution 2',
      delta,
      s1,
      s2,
      s1Percent: s1 * 10,
      s2Percent: s2 * 10,
      summaryText: `Recommended: Solution 2 (+${formatScore(delta)} pts)`,
      shortText: `Winner: Solution 2 (${formatScore(s2)} vs ${formatScore(s1)})`,
    }
  }

  return {
    winner: 'tie',
    label: 'Tie',
    delta: 0,
    s1,
    s2,
    s1Percent: s1 * 10,
    s2Percent: s2 * 10,
    summaryText: `Tie Verdict (${formatScore(s1)} vs ${formatScore(s2)})`,
    shortText: `Tie: ${formatScore(s1)} vs ${formatScore(s2)}`,
  }
}
