import { Component } from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'

/**
 * Middleware-layer React ErrorBoundary isolating unexpected UI crashes.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    }
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('[Arena ErrorBoundary]', error, info)
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' })
    this.props.onReset?.()
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children
    }

    return (
      <div className="min-h-dvh w-full bg-arena-bg text-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl bg-arena-card/90 border border-rose-500/30 p-6 text-center space-y-4 shadow-2xl backdrop-blur-xl">
          <div className="w-12 h-12 mx-auto rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-lg font-semibold text-white">Something went wrong</h1>
            <p className="text-xs text-slate-400 leading-relaxed">{this.state.message}</p>
          </div>
          <button
            type="button"
            onClick={this.handleReset}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-sm font-medium hover:brightness-110 transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Recover Workspace
          </button>
        </div>
      </div>
    )
  }
}
