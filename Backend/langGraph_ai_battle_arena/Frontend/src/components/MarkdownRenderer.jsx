import { useMemo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import hljs from 'highlight.js/lib/core'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import python from 'highlight.js/lib/languages/python'
import sql from 'highlight.js/lib/languages/sql'
import json from 'highlight.js/lib/languages/json'
import bash from 'highlight.js/lib/languages/bash'
import css from 'highlight.js/lib/languages/css'
import xml from 'highlight.js/lib/languages/xml'
import java from 'highlight.js/lib/languages/java'
import cpp from 'highlight.js/lib/languages/cpp'
import go from 'highlight.js/lib/languages/go'
import rust from 'highlight.js/lib/languages/rust'
import { Check, Copy } from 'lucide-react'
import { useClipboard } from '../hooks/useClipboard'

hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('js', javascript)
hljs.registerLanguage('jsx', javascript)
hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('ts', typescript)
hljs.registerLanguage('tsx', typescript)
hljs.registerLanguage('python', python)
hljs.registerLanguage('py', python)
hljs.registerLanguage('sql', sql)
hljs.registerLanguage('json', json)
hljs.registerLanguage('bash', bash)
hljs.registerLanguage('sh', bash)
hljs.registerLanguage('css', css)
hljs.registerLanguage('html', xml)
hljs.registerLanguage('xml', xml)
hljs.registerLanguage('java', java)
hljs.registerLanguage('cpp', cpp)
hljs.registerLanguage('c', cpp)
hljs.registerLanguage('go', go)
hljs.registerLanguage('rust', rust)

// Pure Tailwind syntax-highlighting token color map (zero custom CSS required)
const HLJS_TAILWIND_CLASSES = [
  'text-slate-100',
  '[&_.hljs-comment]:text-slate-500 [&_.hljs-comment]:italic',
  '[&_.hljs-quote]:text-slate-500 [&_.hljs-quote]:italic',
  '[&_.hljs-keyword]:text-violet-300 [&_.hljs-keyword]:font-medium',
  '[&_.hljs-selector-tag]:text-violet-300',
  '[&_.hljs-operator]:text-indigo-200',
  '[&_.hljs-title]:text-cyan-300',
  '[&_.hljs-function_.hljs-title]:text-cyan-300',
  '[&_.hljs-class_.hljs-title]:text-amber-200',
  '[&_.hljs-string]:text-emerald-300',
  '[&_.hljs-template-variable]:text-emerald-200',
  '[&_.hljs-number]:text-amber-300',
  '[&_.hljs-literal]:text-amber-300',
  '[&_.hljs-type]:text-amber-200',
  '[&_.hljs-built_in]:text-amber-300',
  '[&_.hljs-attr]:text-sky-300',
  '[&_.hljs-property]:text-sky-200',
  '[&_.hljs-variable]:text-slate-100',
  '[&_.hljs-params]:text-slate-200',
  '[&_.hljs-meta]:text-rose-300',
  '[&_.hljs-deletion]:text-rose-300',
  '[&_.hljs-addition]:text-emerald-300',
  '[&_.hljs-strong]:font-semibold',
  '[&_.hljs-emphasis]:italic',
].join(' ')

function CodeBlock({ className, children }) {
  const { copied, copy } = useClipboard()
  const rawCode = String(children).replace(/\n$/, '')
  const match = /language-(\w+)/.exec(className || '')
  const language = match ? match[1] : ''

  const highlighted = useMemo(() => {
    try {
      if (language && hljs.getLanguage(language)) {
        return hljs.highlight(rawCode, { language }).value
      }
      return hljs.highlightAuto(rawCode).value
    } catch {
      return rawCode
    }
  }, [rawCode, language])

  return (
    <div className="my-3.5 rounded-xl bg-arena-code/95 border border-white/10 overflow-hidden shadow-inner">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-white/[0.08] bg-white/[0.03]">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-rose-400/60" />
            <span className="w-2 h-2 rounded-full bg-amber-400/60" />
            <span className="w-2 h-2 rounded-full bg-emerald-400/60" />
          </span>
          <span className="font-mono text-[11px] font-medium text-slate-400 tracking-wide uppercase">
            {language || 'code'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => copy(rawCode)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <pre className="p-3.5 sm:p-4 overflow-x-auto font-mono text-[12.5px] sm:text-[13px] leading-relaxed [scrollbar-width:thin] [scrollbar-color:#2e3656_transparent]">
        <code
          className={`${HLJS_TAILWIND_CLASSES} block`}
          dangerouslySetInnerHTML={{ __html: highlighted }}
        />
      </pre>
    </div>
  )
}

export default function MarkdownRenderer({ content }) {
  return (
    <div className="text-[13.5px] sm:text-[14px] leading-[1.68] text-slate-300 space-y-3 break-words min-w-0">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => <p className="text-slate-300 leading-relaxed">{children}</p>,
          h1: ({ children }) => (
            <h1 className="text-lg font-semibold text-white pt-1">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-base font-semibold text-white pt-1">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-[14px] font-semibold text-slate-100 pt-1.5">{children}</h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-[13px] font-semibold text-slate-200 pt-1">{children}</h4>
          ),
          strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
          ul: ({ children }) => (
            <ul className="list-disc pl-5 space-y-1.5 text-[13px] sm:text-[13.5px] text-slate-300 marker:text-indigo-400">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-5 space-y-1.5 text-[13px] sm:text-[13.5px] text-slate-300 marker:text-cyan-400">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="leading-relaxed pl-0.5">{children}</li>,
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="text-cyan-300 underline underline-offset-2 hover:text-white"
            >
              {children}
            </a>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-indigo-400/70 pl-3.5 italic text-slate-300 bg-white/[0.02] py-1 rounded-r-md">
              {children}
            </blockquote>
          ),
          pre: ({ children }) => <>{children}</>,
          code: ({ className, children, ...props }) => {
            const isBlock = Boolean(className) || String(children).includes('\n')
            if (isBlock) {
              return <CodeBlock className={className}>{children}</CodeBlock>
            }
            return (
              <code
                className="font-mono text-[12px] px-1.5 py-0.5 rounded-md bg-indigo-500/15 text-indigo-200 border border-indigo-400/25 break-words"
                {...props}
              >
                {children}
              </code>
            )
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
