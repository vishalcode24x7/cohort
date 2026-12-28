import { motion } from 'framer-motion'
import { Menu, Plus, Swords } from 'lucide-react'
import './App.css'
import ArenaBackdrop from '../components/ArenaBackdrop'
import Sidebar from '../components/Sidebar'
import BattleTurn from '../components/BattleTurn'
import Composer from '../components/Composer'
import EmptyState from '../components/EmptyState'
import ToastHost from '../components/ToastHost'
import { useArenaState } from '../hooks/useArena'
import { useBattleActions } from '../hooks/useBattleActions'
import { useAutoScroll } from '../hooks/useAutoScroll'
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts'
import {
  selectActiveBattle,
  selectBackdropStage,
  selectIsEvaluating,
} from '../state/arenaSelectors'
import { ARENA_MODES, DESKTOP_VIEWS } from '../state/arenaTypes'

const VIEW_TABS = [
  { id: DESKTOP_VIEWS.SPLIT, label: 'Side-by-Side' },
  { id: DESKTOP_VIEWS.UNIFIED, label: 'Unified' },
  { id: DESKTOP_VIEWS.JUDGE, label: 'Judge Only' },
]

export default function App() {
  const state = useArenaState()
  const { scrollRef, scrollToBottom, scrollToTop } = useAutoScroll()
  const actions = useBattleActions(scrollToBottom)

  const activeBattle = selectActiveBattle(state)
  const isEvaluating = selectIsEvaluating(state)
  const backdropStage = selectBackdropStage(state)

  useKeyboardShortcuts({
    onNewBattle: actions.createNewBattle,
    onEscape: () => actions.setMobileMenu(false),
  })

  return (
    <div className="relative min-h-dvh h-dvh w-full text-slate-100 flex overflow-hidden">
      {/* Live Interactive Three.js WebGL Backdrop */}
      <ArenaBackdrop stage={backdropStage} />

      {/* Middleware-driven Toast Notifications */}
      <ToastHost toast={state.toast} onDismiss={actions.dismissToast} />

      {/* Sidebar (Desktop Fixed + Mobile Slide-over Drawer) */}
      <Sidebar
        battles={state.battles}
        activeBattleId={state.activeBattleId}
        onSelectBattle={(id) => {
          actions.selectBattle(id)
          scrollToTop()
        }}
        onNewBattle={actions.createNewBattle}
        onDeleteBattle={actions.deleteBattle}
        mode={state.mode}
        onChangeMode={actions.setMode}
        apiUrl={state.apiUrl}
        onChangeApiUrl={actions.setApiUrl}
        lastMetric={state.lastMetric}
        mobileOpen={state.mobileMenuOpen}
        onCloseMobile={() => actions.setMobileMenu(false)}
      />

      {/* Main Content Shell */}
      <div className="relative z-10 md:pl-[264px] flex-1 min-w-0 h-dvh flex flex-col">
        {/* Top Bar */}
        <header className="shrink-0 w-full bg-arena-bg/65 backdrop-blur-2xl border-b border-white/[0.08] z-20">
          {/* Desktop Header */}
          <div className="hidden md:flex justify-between items-center gap-4 px-6 lg:px-8 h-14 max-w-[1160px] mx-auto w-full">
            <div className="flex items-center gap-3 min-w-0">
              <h1 className="text-[14px] font-semibold text-white truncate">
                {activeBattle ? activeBattle.title : 'New Battle'}
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${
                  isEvaluating
                    ? backdropStage === 'judging'
                      ? 'bg-amber-500/15 border-amber-400/35 text-amber-200'
                      : 'bg-indigo-500/15 border-indigo-400/35 text-indigo-200'
                    : activeBattle
                      ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                      : 'bg-white/[0.05] border-white/10 text-slate-300'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isEvaluating
                      ? backdropStage === 'judging'
                        ? 'bg-amber-400 animate-pulse'
                        : 'bg-indigo-400 animate-pulse'
                      : activeBattle
                        ? 'bg-emerald-400'
                        : 'bg-slate-400'
                  }`}
                />
                {isEvaluating
                  ? backdropStage === 'judging'
                    ? 'Judging'
                    : 'Generating'
                  : activeBattle
                    ? 'Completed'
                    : 'Ready'}
              </span>
            </div>

            <nav className="flex items-center gap-1 shrink-0" aria-label="View layout">
              {VIEW_TABS.map((tab) => {
                const active = state.desktopView === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => actions.setDesktopView(tab.id)}
                    className={`relative px-3 h-14 flex items-center text-[12.5px] font-medium transition cursor-pointer ${
                      active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {active && (
                      <motion.span
                        layoutId="desktop-view-indicator"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute bottom-0 left-2 right-2 h-[2px] rounded-full bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400"
                      />
                    )}
                  </button>
                )
              })}
            </nav>
          </div>

          {/* Mobile Compact Header */}
          <div className="flex md:hidden items-center justify-between gap-2 px-3 h-14">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => actions.setMobileMenu(true)}
                aria-label="Open history menu"
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500/30 to-cyan-500/25 border border-indigo-400/35 flex items-center justify-center text-indigo-200 shrink-0">
                <Swords className="w-3.5 h-3.5" />
              </div>
              <span className="text-[14px] font-bold bg-gradient-to-r from-white to-cyan-200 bg-clip-text text-transparent tracking-tight truncate">
                AI Arena
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  actions.setMode(
                    state.mode === ARENA_MODES.SAMPLE ? ARENA_MODES.LIVE : ARENA_MODES.SAMPLE
                  )
                }
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/10 text-[11px] font-medium text-slate-200 cursor-pointer"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    state.mode === ARENA_MODES.LIVE ? 'bg-cyan-400' : 'bg-amber-400'
                  }`}
                />
                {state.mode === ARENA_MODES.LIVE ? 'Live' : 'Sample'}
              </button>
              <button
                type="button"
                onClick={actions.createNewBattle}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-indigo-500/85 to-violet-500/85 text-xs font-semibold text-white cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                New
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Thread */}
        <main
          ref={scrollRef}
          className="flex-1 overflow-y-auto overflow-x-hidden px-3 sm:px-6 lg:px-8 py-5 sm:py-6 [scrollbar-width:thin] [scrollbar-color:#262d48_transparent]"
        >
          <div className="max-w-[1160px] mx-auto min-h-full flex flex-col">
            {!activeBattle ? (
              <EmptyState onSelectPrompt={actions.submitPrompt} />
            ) : (
              <div className="flex flex-col gap-10 pb-6">
                {activeBattle.turns.map((turn) => (
                  <BattleTurn
                    key={turn.id}
                    turn={turn}
                    desktopView={state.desktopView}
                    onRetrySample={actions.retryInSampleMode}
                    onCancel={actions.cancelEvaluation}
                  />
                ))}
              </div>
            )}
          </div>
        </main>

        {/* Sticky Bottom Composer */}
        <Composer
          value={state.promptInput}
          onChange={actions.setPromptInput}
          onSubmit={actions.submitPrompt}
          onCancel={actions.cancelEvaluation}
          disabled={state.isSending}
          mode={state.mode}
        />
      </div>
    </div>
  )
}
