import { motion } from 'framer-motion'
import { Gavel, CheckCircle2, Scale, Timer } from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
} from 'recharts'
import { formatScore, formatScoreFixed } from '../api/validators'
import { useVerdict } from '../hooks/useVerdict'

function ScoreTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const item = payload[0].payload
  return (
    <div className="rounded-lg border border-white/15 bg-arena-elevated/95 px-3 py-2 shadow-xl backdrop-blur-xl text-xs">
      <p className="font-semibold text-white">{item.name}</p>
      <p className="text-slate-300 tabular-nums mt-0.5">
        Score: <span className="font-bold text-amber-300">{formatScoreFixed(item.score)}</span> / 10
      </p>
    </div>
  )
}

export default function JudgeVerdictCard({ judge, meta, id }) {
  const verdict = useVerdict(judge)

  const chartData = [
    {
      name: 'Solution 1',
      score: verdict.s1,
      label: `${formatScoreFixed(verdict.s1)} / 10`,
      gradientId: 'sol1Grad',
    },
    {
      name: 'Solution 2',
      score: verdict.s2,
      label: `${formatScoreFixed(verdict.s2)} / 10`,
      gradientId: 'sol2Grad',
    },
  ]

  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: 0.14 }}
      className="relative min-w-0 w-full rounded-2xl bg-arena-card/80 backdrop-blur-xl border border-amber-400/30 shadow-[0_0_50px_-20px_rgba(245,158,11,0.45)] overflow-hidden scroll-mt-24"
    >
      {/* Amber/Gold Left Accent Bar */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-amber-300 via-amber-500 to-orange-500" />

      <div className="p-4 pl-5 sm:p-6 sm:pl-7 flex flex-col gap-5">
        {/* Header Row */}
        <div className="flex items-start sm:items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400/25 to-orange-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0 shadow-[0_0_20px_-6px_rgba(251,191,36,0.65)]">
              <Gavel className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-white tracking-tight leading-snug">
                Judge Recommendation
              </h2>
              <p className="text-xs text-slate-400 flex items-center gap-2 flex-wrap">
                <span>Evaluated on correctness, efficiency &amp; clarity</span>
                {meta?.latencyMs ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-200/80 bg-amber-500/10 border border-amber-400/20 px-1.5 py-0.5 rounded">
                    <Timer className="w-3 h-3" />
                    {(meta.latencyMs / 1000).toFixed(2)}s
                  </span>
                ) : null}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500/20 to-orange-500/15 border border-amber-400/40 text-amber-200 text-xs font-semibold shadow-[0_0_20px_-8px_rgba(251,191,36,0.5)]">
            {verdict.winner === 'tie' ? (
              <Scale className="w-3.5 h-3.5 text-amber-300" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
            )}
            {verdict.summaryText}
          </span>
        </div>

        {/* Recharts Horizontal Score Comparison Chart */}
        <div className="rounded-xl bg-arena-code/85 border border-white/[0.08] px-3 sm:px-4 pt-3 pb-2">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5 px-1">
            <span>Score Comparison (0 – 10)</span>
            <span className="text-amber-300 tabular-nums">
              {verdict.winner === 'tie' ? 'EVEN' : `Δ +${formatScore(verdict.delta)} pts`}
            </span>
          </div>

          <div className="h-[108px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 4, right: 64, left: 6, bottom: 4 }}
                barCategoryGap="26%"
              >
                <defs>
                  <linearGradient id="sol1Grad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#a78bfa" />
                  </linearGradient>
                  <linearGradient id="sol2Grad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#06b6d4" />
                    <stop offset="100%" stopColor="#34d399" />
                  </linearGradient>
                </defs>
                <XAxis type="number" domain={[0, 10]} hide />
                <YAxis
                  type="category"
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  width={76}
                  tick={{ fill: '#cbd5e1', fontSize: 12, fontWeight: 500 }}
                />
                <Tooltip content={<ScoreTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar
                  dataKey="score"
                  radius={[8, 8, 8, 8]}
                  background={{ fill: 'rgba(255,255,255,0.06)', radius: 8 }}
                  isAnimationActive
                  animationDuration={750}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={`url(#${entry.gradientId})`} />
                  ))}
                  <LabelList
                    dataKey="label"
                    position="right"
                    fill="#f8fafc"
                    fontSize={12}
                    fontWeight={600}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Two-Column Reasoning Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            className={`flex flex-col gap-2 rounded-xl p-4 border transition-colors ${
              verdict.winner === 'solution_1'
                ? 'bg-indigo-500/[0.08] border-indigo-400/35'
                : 'bg-arena-code/55 border-white/[0.08]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-indigo-300">
                Solution 1 Reasoning · {formatScore(verdict.s1)}/10
              </h3>
              {verdict.winner === 'solution_1' && (
                <span className="text-[11px] font-semibold text-emerald-300">Best Overall</span>
              )}
            </div>
            <p className="text-[13px] sm:text-[13.5px] text-slate-300 leading-relaxed">
              {judge?.solution_1_reasoning}
            </p>
          </div>

          <div
            className={`flex flex-col gap-2 rounded-xl p-4 border transition-colors ${
              verdict.winner === 'solution_2'
                ? 'bg-emerald-500/[0.08] border-emerald-400/35'
                : 'bg-arena-code/55 border-white/[0.08]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-cyan-300">
                Solution 2 Reasoning · {formatScore(verdict.s2)}/10
              </h3>
              {verdict.winner === 'solution_2' && (
                <span className="text-[11px] font-semibold text-emerald-300">Best Overall</span>
              )}
            </div>
            <p className="text-[13px] sm:text-[13.5px] text-slate-300 leading-relaxed">
              {judge?.solution_2_reasoning}
            </p>
          </div>
        </div>
      </div>
    </motion.section>
  )
}
