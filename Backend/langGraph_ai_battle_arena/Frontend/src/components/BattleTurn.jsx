import { useState } from 'react'
import { motion } from 'framer-motion'
import { Trophy, ArrowDown, Scale, AlertTriangle, Loader2, Square } from 'lucide-react'
import { computeVerdict, formatScore } from '../api/validators'
import { DESKTOP_VIEWS } from '../state/arenaTypes'
import SolutionCard from './SolutionCard'
import JudgeVerdictCard from './JudgeVerdictCard'

function EvaluatingSkeleton({ stage, onCancel }) {
  const isJudging = stage === 'judging'

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-5"
    >
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-medium backdrop-blur-xl ${
            isJudging
              ? 'bg-amber-500/15 border-amber-400/35 text-amber-200'
              : 'bg-indigo-500/15 border-indigo-400/35 text-indigo-200'
          }`}
        >
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>
            {isJudging
              ? 'AI Judge evaluating correctness & clarity...'
              : 'Generating Solution 1 & Solution 2 in parallel...'}
          </span>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-slate-300 hover:bg-rose-500/15 hover:border-rose-400/35 hover:text-rose-200 transition cursor-pointer"
        >
          <Square className="w-3 h-3 fill-current" />
          Cancel
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        {[0, 1].map((idx) => (
          <div
            key={idx}
            className="rounded-2xl bg-arena-card/70 backdrop-blur-xl border border-white/10 p-5 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full animate-pulse ${
                    idx === 0 ? 'bg-indigo-400' : 'bg-cyan-400'
                  }`}
                />
                <span className="text-xs font-semibold text-slate-300">
                  Solution {idx + 1}
                </span>
              </div>
              <div className="w-16 h-6 rounded-lg bg-white/[0.06] animate-pulse" />
            </div>
            <div className="space-y-3">
              <div className="h-3.5 w-3/4 rounded bg-white/[0.06] animate-pulse" />
              <div className="h-3.5 w-full rounded bg-white/[0.05] animate-pulse" />
              <div className="h-28 w-full rounded-xl bg-arena-code/80 border border-white/[0.06] animate-pulse mt-2" />
              <div className="h-3.5 w-5/6 rounded bg-white/[0.05] animate-pulse" />
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-arena-card/70 backdrop-blur-xl border border-amber-400/20 border-l-4 border-l-amber-400/60 p-5 flex flex-col gap-3">
        <div className="h-4 w-48 rounded bg-amber-400/15 animate-pulse" />
        <div className="h-3 w-full rounded-full bg-white/[0.06] animate-pulse" />
        <div className="h-3.5 w-4/5 rounded bg-white/[0.05] animate-pulse" />
      </div>
    </motion.div>
  )
}

export default function BattleTurn({ turn, desktopView, onRetrySample, onCancel }) {
  const [mobileTab, setMobileTab] = useState('solution_1')
  const verdictId = `judge-${turn.id}`

  const handleJumpToVerdict = () => {
    const el = document.getElementById(verdictId)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-5 min-w-0 w-full">
      {/* User Prompt Bubble */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="flex justify-start md:justify-end"
      >
        <div className="flex items-start gap-3 w-full md:w-auto md:max-w-2xl rounded-2xl bg-gradient-to-br from-indigo-500/15 via-arena-card/85 to-arena-card/85 backdrop-blur-xl border border-indigo-400/25 px-4 py-3 sm:px-5 sm:py-3.5 shadow-[0_8px_32px_-16px_rgba(99,102,241,0.45)]">
          <div className="md:hidden w-7 h-7 rounded-full bg-indigo-500/25 border border-indigo-400/40 flex items-center justify-center text-indigo-200 text-xs font-bold shrink-0 mt-0.5">
            Y
          </div>
          <div className="flex flex-col gap-1 min-w-0 flex-1">
            <span className="text-[11px] font-semibold text-indigo-300/90 uppercase tracking-wider">
              You
            </span>
            <p className="text-[14px] text-white leading-relaxed break-words">{turn.problem}</p>
          </div>
          <div className="hidden md:flex w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 items-center justify-center text-white text-xs font-bold shrink-0 mt-0.5 shadow-md">
            Y
          </div>
        </div>
      </motion.div>

      {/* Evaluating Skeleton */}
      {turn.status === 'loading' && (
        <EvaluatingSkeleton stage={turn.stage} onCancel={onCancel} />
      )}

      {/* Error State */}
      {turn.status === 'error' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-arena-card/85 backdrop-blur-xl border border-rose-500/35 border-l-4 border-l-rose-500 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-white">Evaluation interrupted</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{turn.error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onRetrySample(turn.id, turn.problem)}
            className="shrink-0 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 text-xs font-semibold text-white hover:brightness-110 transition cursor-pointer"
          >
            Run in Sample Mode
          </button>
        </motion.div>
      )}

      {/* Completed Battle */}
      {turn.status === 'complete' &&
        (() => {
          const verdict = computeVerdict(turn.judge)
          const s1Winner = verdict.winner === 'solution_1'
          const s2Winner = verdict.winner === 'solution_2'
          const isTie = verdict.winner === 'tie'

          return (
            <>
              {/* Mobile Layout */}
              <div className="md:hidden flex flex-col gap-3">
                {/* Winner Banner */}
                <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-arena-card/80 backdrop-blur-xl border border-amber-400/35 shadow-[0_0_24px_-12px_rgba(251,191,36,0.5)]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
                      {isTie ? (
                        <Scale className="w-3.5 h-3.5" />
                      ) : (
                        <Trophy className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <span className="text-[12.5px] font-semibold text-white truncate">
                      {verdict.shortText}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleJumpToVerdict}
                    className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:text-amber-200 cursor-pointer"
                  >
                    <span>Verdict</span>
                    <ArrowDown className="w-3 h-3" />
                  </button>
                </div>

                {/* Animated Mobile Segmented Tabs */}
                <div className="grid grid-cols-3 rounded-xl bg-arena-surface/80 backdrop-blur-xl border border-white/10 p-1 gap-1">
                  {[
                    {
                      id: 'solution_1',
                      label: `Sol 1 · ${formatScore(verdict.s1)}`,
                      dot: 'bg-indigo-400',
                      activeText: 'text-indigo-200',
                    },
                    {
                      id: 'solution_2',
                      label: `Sol 2 · ${formatScore(verdict.s2)}`,
                      dot: 'bg-cyan-400',
                      activeText: 'text-cyan-200',
                    },
                    {
                      id: 'judge',
                      label: 'Judge',
                      dot: 'bg-amber-400',
                      activeText: 'text-amber-200',
                    },
                  ].map((tab) => {
                    const active = mobileTab === tab.id
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setMobileTab(tab.id)}
                        className={`relative flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                          active ? tab.activeText : 'text-slate-400'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId={`mobile-tab-pill-${turn.id}`}
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-lg bg-white/[0.08] border border-white/10"
                          />
                        )}
                        <span className={`relative w-1.5 h-1.5 rounded-full ${tab.dot}`} />
                        <span className="relative truncate">{tab.label}</span>
                      </button>
                    )
                  })}
                </div>

                {mobileTab === 'solution_1' && (
                  <SolutionCard
                    variant="solution_1"
                    content={turn.solution_1}
                    score={verdict.s1}
                    isWinner={s1Winner}
                    isTie={isTie}
                  />
                )}

                {mobileTab === 'solution_2' && (
                  <SolutionCard
                    variant="solution_2"
                    content={turn.solution_2}
                    score={verdict.s2}
                    isWinner={s2Winner}
                    isTie={isTie}
                  />
                )}

                <JudgeVerdictCard judge={turn.judge} meta={turn.meta} id={verdictId} />
              </div>

              {/* Desktop Layout */}
              <div className="hidden md:flex flex-col gap-5 min-w-0">
                {desktopView !== DESKTOP_VIEWS.JUDGE && (
                  <div
                    className={`grid gap-5 items-start min-w-0 ${
                      desktopView === DESKTOP_VIEWS.SPLIT
                        ? 'grid-cols-1 lg:grid-cols-2'
                        : 'grid-cols-1'
                    }`}
                  >
                    <SolutionCard
                      variant="solution_1"
                      content={turn.solution_1}
                      score={verdict.s1}
                      isWinner={s1Winner}
                      isTie={isTie}
                    />
                    <SolutionCard
                      variant="solution_2"
                      content={turn.solution_2}
                      score={verdict.s2}
                      isWinner={s2Winner}
                      isTie={isTie}
                    />
                  </div>
                )}

                <JudgeVerdictCard judge={turn.judge} meta={turn.meta} />
              </div>
            </>
          )
        })()}
    </div>
  )
}
