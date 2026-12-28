import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Swords,
  Plus,
  History,
  Zap,
  FlaskConical,
  Trash2,
  X,
  Settings2,
  Activity,
} from 'lucide-react'
import { formatScore } from '../api/validators'
import { selectLastVerdictForBattle } from '../state/arenaSelectors'
import { ARENA_MODES } from '../state/arenaTypes'

function SidebarBody({
  battles,
  activeBattleId,
  onSelectBattle,
  onNewBattle,
  onDeleteBattle,
  mode,
  onChangeMode,
  apiUrl,
  onChangeApiUrl,
  lastMetric,
  onCloseMobile,
}) {
  const [showApiConfig, setShowApiConfig] = useState(false)

  return (
    <div className="flex flex-col justify-between h-full w-full p-4 bg-arena-surface/85 backdrop-blur-2xl">
      {/* Top */}
      <div className="flex flex-col gap-5 min-h-0 flex-1">
        {/* Brand */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500/30 via-violet-500/20 to-cyan-500/25 border border-indigo-400/35 flex items-center justify-center text-indigo-200 shrink-0 shadow-[0_0_24px_-6px_rgba(99,102,241,0.65)]">
              <Swords className="w-4 h-4" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[15px] font-bold bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent tracking-tight leading-tight truncate">
                AI Battle Arena
              </span>
              <span className="text-[11px] font-medium text-slate-400 truncate">
                Dual Model + Judge
              </span>
            </div>
          </div>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close menu"
              className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* New Battle CTA */}
        <button
          type="button"
          onClick={() => {
            onNewBattle()
            onCloseMobile?.()
          }}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 text-white text-[13.5px] font-semibold py-2.5 px-4 rounded-xl shadow-[0_8px_24px_-10px_rgba(99,102,241,0.75)] hover:brightness-110 active:scale-[0.985] transition cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Battle</span>
          <span className="hidden md:inline-block ml-auto text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/25 text-white/85">
            ⌘K
          </span>
        </button>

        {/* History */}
        <div className="flex flex-col gap-1 min-h-0 flex-1 overflow-y-auto pr-0.5 [scrollbar-width:thin] [scrollbar-color:#262d48_transparent]">
          <span className="px-2.5 pb-1.5 text-[10.5px] font-semibold text-slate-500 uppercase tracking-widest">
            History
          </span>

          {battles.length === 0 ? (
            <p className="px-2.5 py-2 text-xs text-slate-500 italic">No battles yet.</p>
          ) : (
            battles.map((battle) => {
              const isActive = battle.id === activeBattleId
              const verdict = selectLastVerdictForBattle(battle)

              return (
                <div
                  key={battle.id}
                  className={`group flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-xl border transition cursor-pointer ${
                    isActive
                      ? 'bg-indigo-500/15 border-indigo-400/30 text-white'
                      : 'border-transparent text-slate-400 hover:bg-white/[0.05] hover:text-slate-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectBattle(battle.id)
                      onCloseMobile?.()
                    }}
                    className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <History
                      className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-300' : 'opacity-70'}`}
                    />
                    <span className="text-[13px] font-medium truncate">{battle.title}</span>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    {verdict && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold tabular-nums ${
                          isActive
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/25'
                            : 'bg-white/[0.06] text-slate-300 group-hover:hidden'
                        }`}
                      >
                        {formatScore(verdict.s1)}:{formatScore(verdict.s2)}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onDeleteBattle(battle.id)
                      }}
                      aria-label={`Delete ${battle.title}`}
                      className="hidden group-hover:inline-flex p-1 rounded-md hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="pt-4 border-t border-white/[0.08] flex flex-col gap-2.5">
        {lastMetric && (
          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.07] text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-slate-400">
              <Activity className="w-3 h-3 text-emerald-400" />
              Last run
            </span>
            <span
              className={`font-mono font-medium tabular-nums ${
                lastMetric.ok ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {(lastMetric.durationMs / 1000).toFixed(2)}s
            </span>
          </div>
        )}

        {mode === ARENA_MODES.LIVE && showApiConfig && (
          <div className="p-2.5 rounded-xl bg-arena-code/90 border border-white/10 space-y-1.5">
            <label
              htmlFor="arena-api-url"
              className="text-[11px] font-medium text-slate-300 block"
            >
              POST Endpoint URL
            </label>
            <input
              id="arena-api-url"
              type="url"
              value={apiUrl}
              onChange={(e) => onChangeApiUrl(e.target.value)}
              placeholder="http://localhost:3000/api/battle"
              className="w-full px-2.5 py-1.5 rounded-lg bg-arena-surface border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
        )}

        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] text-slate-400">
            {mode === ARENA_MODES.LIVE ? 'Backend API' : 'Instant sample replies'}
          </span>
          {mode === ARENA_MODES.LIVE && (
            <button
              type="button"
              onClick={() => setShowApiConfig((prev) => !prev)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-300 hover:text-cyan-200 cursor-pointer"
            >
              <Settings2 className="w-3 h-3" />
              Endpoint
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-arena-code/90 border border-white/10">
          <button
            type="button"
            onClick={() => onChangeMode(ARENA_MODES.LIVE)}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              mode === ARENA_MODES.LIVE
                ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Live</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onChangeMode(ARENA_MODES.SAMPLE)
              setShowApiConfig(false)
            }}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              mode === ARENA_MODES.SAMPLE
                ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/30'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Sample</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Sidebar({ mobileOpen, onCloseMobile, ...rest }) {
  return (
    <>
      <aside className="hidden md:flex fixed left-0 top-0 h-dvh w-[264px] border-r border-white/[0.08] z-30">
        <SidebarBody {...rest} />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/65 backdrop-blur-sm"
              onClick={onCloseMobile}
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative w-[280px] max-w-[85vw] h-full border-r border-white/10 z-10 shadow-2xl"
            >
              <SidebarBody {...rest} onCloseMobile={onCloseMobile} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
