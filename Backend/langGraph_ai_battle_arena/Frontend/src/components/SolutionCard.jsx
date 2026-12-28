import { motion } from 'framer-motion'
import { Trophy, Scale, Sparkles } from 'lucide-react'
import { formatScore } from '../api/validators'
import MarkdownRenderer from './MarkdownRenderer'

export default function SolutionCard({
  variant = 'solution_1',
  content,
  score,
  isWinner,
  isTie,
}) {
  const isOne = variant === 'solution_1'
  const label = isOne ? 'Solution 1' : 'Solution 2'

  const outerAccent = isWinner
    ? isOne
      ? 'border-indigo-400/50 shadow-[0_0_45px_-16px_rgba(99,102,241,0.55)]'
      : 'border-emerald-400/50 shadow-[0_0_45px_-16px_rgba(16,185,129,0.5)]'
    : 'border-white/10 hover:border-white/20'

  const topBarGradient = isOne
    ? 'from-indigo-500 via-violet-500 to-fuchsia-400'
    : 'from-cyan-400 via-teal-400 to-emerald-400'

  const pillClasses = isOne
    ? 'bg-indigo-500/15 border-indigo-400/35 text-indigo-200'
    : 'bg-cyan-500/15 border-cyan-400/35 text-cyan-200'

  const dotClasses = isOne
    ? 'bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.9)]'
    : 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)]'

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1], delay: isOne ? 0.02 : 0.09 }}
      className={`relative min-w-0 w-full rounded-2xl bg-arena-card/75 backdrop-blur-xl border overflow-hidden flex flex-col transition-colors ${outerAccent}`}
    >
      {/* Gradient top hairline */}
      <div className={`h-[2px] w-full bg-gradient-to-r ${topBarGradient} ${isWinner ? 'opacity-100' : 'opacity-40'}`} />

      <div className="p-4 sm:p-6 flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between gap-2.5 flex-wrap pb-3.5 border-b border-white/[0.08]">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold tracking-wide ${pillClasses}`}
            >
              <span className={`w-2 h-2 rounded-full ${dotClasses}`} />
              {label}
            </span>

            {isWinner && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[11px] font-bold tracking-wider uppercase shadow-[0_0_16px_-4px_rgba(52,211,153,0.45)]">
                <Trophy className="w-3 h-3" />
                Winner
              </span>
            )}

            {isTie && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-[11px] font-bold tracking-wider uppercase">
                <Scale className="w-3 h-3" />
                Tie
              </span>
            )}
          </div>

          <div
            className={`flex items-baseline gap-1 px-3 py-1 rounded-xl border shrink-0 ${
              isWinner
                ? 'bg-emerald-500/10 border-emerald-400/35'
                : 'bg-arena-code/80 border-white/10'
            }`}
          >
            {isWinner && <Sparkles className="w-3 h-3 text-emerald-300 self-center mr-0.5" />}
            <span
              className={`text-base font-bold tabular-nums ${
                isWinner ? 'text-emerald-300' : 'text-white'
              }`}
            >
              {formatScore(score)}
            </span>
            <span className="text-[11px] font-medium text-slate-400">/ 10</span>
          </div>
        </div>

        {/* Markdown Body */}
        <div className="min-w-0 overflow-hidden">
          <MarkdownRenderer content={content} />
        </div>
      </div>
    </motion.article>
  )
}
