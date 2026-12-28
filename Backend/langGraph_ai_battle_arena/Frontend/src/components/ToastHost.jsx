import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'

const TONE_MAP = {
  error: {
    box: 'border-rose-500/40 bg-rose-950/80 text-rose-100',
    icon: AlertCircle,
    iconColor: 'text-rose-400',
  },
  success: {
    box: 'border-emerald-500/40 bg-emerald-950/80 text-emerald-100',
    icon: CheckCircle2,
    iconColor: 'text-emerald-400',
  },
  info: {
    box: 'border-indigo-400/35 bg-arena-elevated/90 text-slate-100',
    icon: Info,
    iconColor: 'text-indigo-300',
  },
}

export default function ToastHost({ toast, onDismiss }) {
  return (
    <div className="pointer-events-none fixed top-16 right-4 z-50 flex flex-col gap-2 max-w-xs w-[calc(100%-2rem)]">
      <AnimatePresence mode="popLayout">
        {toast && (() => {
          const tone = TONE_MAP[toast.type] || TONE_MAP.info
          const Icon = tone.icon
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className={`pointer-events-auto flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 shadow-2xl backdrop-blur-xl text-xs font-medium ${tone.box}`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${tone.iconColor}`} />
              <span className="flex-1 leading-snug">{toast.message}</span>
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss notification"
                className="p-0.5 rounded text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )
        })()}
      </AnimatePresence>
    </div>
  )
}
