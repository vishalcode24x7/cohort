import { useEffect, useRef } from 'react'
import { ArrowUp, Square } from 'lucide-react'
import { ARENA_MODES } from '../state/arenaTypes'

export default function Composer({ value, onChange, onSubmit, onCancel, disabled, mode }) {
  const textareaRef = useRef(null)

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    const nextHeight = Math.min(el.scrollHeight, 136)
    el.style.height = `${nextHeight}px`
    el.style.overflowY = el.scrollHeight > 136 ? 'auto' : 'hidden'
  }, [value])

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      if (value.trim() && !disabled) {
        onSubmit()
      }
    }
  }

  const canSend = value.trim().length > 0 && !disabled

  return (
    <div className="shrink-0 w-full bg-arena-bg/70 backdrop-blur-2xl border-t border-white/[0.08] px-3 sm:px-6 lg:px-8 pt-3 [padding-bottom:max(0.75rem,env(safe-area-inset-bottom))] z-20">
      <div className="max-w-[1160px] mx-auto">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (canSend) onSubmit()
          }}
          className="rounded-2xl sm:rounded-xl bg-arena-card/85 border border-white/10 focus-within:border-indigo-400/60 focus-within:ring-2 focus-within:ring-indigo-500/20 p-2 sm:p-2.5 shadow-[0_-8px_36px_-20px_rgba(99,102,241,0.35)] transition"
        >
          <div className="flex items-end gap-2 sm:gap-3">
            <textarea
              ref={textareaRef}
              rows={1}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={disabled}
              placeholder="Ask a prompt to compare two AI..."
              className="w-full bg-transparent border-0 outline-none focus:outline-none focus:ring-0 text-white placeholder:text-slate-500 placeholder:truncate text-[14px] resize-none py-2 px-2.5 max-h-[136px] leading-relaxed overflow-y-hidden disabled:opacity-60"
            />

            {disabled ? (
              <button
                type="button"
                onClick={onCancel}
                aria-label="Cancel evaluation"
                className="shrink-0 w-10 h-10 sm:w-9 sm:h-9 rounded-full sm:rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-200 flex items-center justify-center hover:bg-rose-500/30 transition cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!canSend}
                aria-label="Send prompt"
                className={`shrink-0 w-10 h-10 sm:w-9 sm:h-9 rounded-full sm:rounded-lg flex items-center justify-center transition ${
                  canSend
                    ? 'bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-500 text-white hover:brightness-110 shadow-[0_0_20px_-4px_rgba(99,102,241,0.85)] cursor-pointer'
                    : 'bg-white/[0.06] text-slate-500 cursor-not-allowed'
                }`}
              >
                <ArrowUp className="w-5 h-5 sm:w-4 sm:h-4 stroke-[2.25]" />
              </button>
            )}
          </div>

          <div className="hidden sm:flex items-center justify-between px-2.5 pt-1.5 border-t border-white/[0.07] mt-1.5 text-[11px] font-medium">
            <span className="text-slate-500">Enter to send · Shift + Enter for new line</span>
            <span className="text-slate-300 flex items-center gap-1.5">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  mode === ARENA_MODES.LIVE
                    ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)]'
                    : 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]'
                }`}
              />
              {mode === ARENA_MODES.LIVE ? 'Live API Mode' : 'Sample Mode'} · Dual Model + Judge
            </span>
          </div>
        </form>
      </div>
    </div>
  )
}
