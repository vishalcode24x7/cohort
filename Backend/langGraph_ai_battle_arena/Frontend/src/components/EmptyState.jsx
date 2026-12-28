import { motion } from 'framer-motion'
import { Swords, Sparkles, ArrowRight } from 'lucide-react'
import { SUGGESTED_PROMPTS } from '../api/sampleData'

export default function EmptyState({ onSelectPrompt }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38 }}
      className="flex-1 flex flex-col items-center justify-center px-4 py-12 sm:py-16 text-center max-w-2xl mx-auto w-full"
    >
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500/30 via-violet-500/20 to-cyan-500/25 border border-indigo-400/35 flex items-center justify-center text-indigo-200 mb-6 shadow-[0_0_40px_-8px_rgba(99,102,241,0.75)] backdrop-blur-xl">
        <Swords className="w-7 h-7" />
      </div>

      <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3 bg-gradient-to-r from-white via-indigo-200 to-cyan-200 bg-clip-text text-transparent">
        Start a new AI Battle
      </h2>
      <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed max-w-lg mb-9">
        Pit two AI models head-to-head on any coding or reasoning prompt and receive a scored
        recommendation from the Judge.
      </p>

      <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
        {SUGGESTED_PROMPTS.map((prompt, index) => (
          <motion.button
            key={prompt}
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 + index * 0.05 }}
            onClick={() => onSelectPrompt(prompt)}
            className="group flex items-start justify-between gap-3 p-4 rounded-xl bg-arena-card/75 backdrop-blur-xl border border-white/10 hover:border-indigo-400/45 hover:bg-arena-elevated/80 hover:shadow-[0_0_28px_-12px_rgba(99,102,241,0.55)] transition cursor-pointer"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <span className="text-[13px] text-slate-300 group-hover:text-white leading-snug">
                {prompt}
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-300 shrink-0 mt-0.5 transition-transform group-hover:translate-x-0.5" />
          </motion.button>
        ))}
      </div>
    </motion.div>
  )
}
