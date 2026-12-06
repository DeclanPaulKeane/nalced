import { useMemo, useState } from 'react'
import { Check, Copy, Download } from 'lucide-react'
import { copyText, cn, download } from '@/lib/utils'
import { toast } from './toast'

type Lang = 'json' | 'bash' | 'python' | 'js' | 'yaml' | 'text'
const KW: Record<string, string[]> = {
  python: ['import', 'from', 'def', 'return', 'async', 'await', 'with', 'as', 'for', 'in', 'if', 'else', 'print', 'class', 'None', 'True', 'False', 'asyncio'],
  js: ['import', 'from', 'const', 'let', 'await', 'async', 'return', 'new', 'for', 'of', 'if', 'else', 'function', 'null', 'true', 'false', 'console'],
  bash: ['curl', 'export', 'echo'],
  yaml: [], json: [], text: [],
}

function highlightLine(line: string, lang: Lang): React.ReactNode[] {
  const out: React.ReactNode[] = []
  const kws = KW[lang] ?? []
  const re = lang === 'json'
    ? /("(?:[^"\\]|\\.)*")(\s*:)?|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|\b(true|false|null)\b|([{}\[\],])/g
    : /(#.*$|\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][\w-]*)|(\s+|.)/g
  let m: RegExpExecArray | null
  let i = 0
  let last = 0
  if (lang === 'json') {
    while ((m = re.exec(line))) {
      if (m.index > last) out.push(line.slice(last, m.index))
      if (m[1] !== undefined) out.push(<span key={i++} className={m[2] ? 'tok-key' : 'tok-str'}>{m[1]}</span>, m[2] ? <span key={i++} className="tok-pun">{m[2]}</span> : null)
      else if (m[3] !== undefined) out.push(<span key={i++} className="tok-num">{m[3]}</span>)
      else if (m[4] !== undefined) out.push(<span key={i++} className="tok-lit">{m[4]}</span>)
      else out.push(<span key={i++} className="tok-pun">{m[5]}</span>)
      last = m.index + m[0].length
    }
    if (last < line.length) out.push(line.slice(last))
    return out
  }
  while ((m = re.exec(line))) {
    if (m[1]) out.push(<span key={i++} className="tok-com">{m[1]}</span>)
    else if (m[2]) out.push(<span key={i++} className="tok-str">{m[2]}</span>)
    else if (m[3]) out.push(<span key={i++} className="tok-num">{m[3]}</span>)
    else if (m[4]) out.push(kws.includes(m[4]) ? <span key={i++} className="tok-kw">{m[4]}</span> : lang === 'yaml' && line.slice(m.index + m[4].length).startsWith(':') ? <span key={i++} className="tok-key">{m[4]}</span> : m[4])
    else out.push(m[5])
    if (m[0] === '') break
  }
  return out
}

export function CodeBlock({ code, lang = 'text', title, className, maxHeight, filename, noCopy }: { code: string; lang?: Lang; title?: string; className?: string; maxHeight?: number; filename?: string; noCopy?: boolean }) {
  const [copied, setCopied] = useState(false)
  const lines = useMemo(() => code.split('\n'), [code])
  const rendered = useMemo(() => lines.map((l) => highlightLine(l, lang)), [lines, lang])
  const onCopy = async () => {
    if (await copyText(code)) { setCopied(true); setTimeout(() => setCopied(false), 1400) } else toast('Copy is blocked by the browser', 'bad')
  }
  return (
    <div className={cn('overflow-hidden rounded-lg border border-border bg-bg', className)}>
      {(title || !noCopy) && (
        <div className="flex h-9 items-center justify-between border-b border-border bg-surface px-3">
          <span className="mono text-[11.5px] text-muted">{title ?? lang}</span>
          <div className="flex items-center gap-1">
            {filename && <button onClick={() => download(filename, code)} className="flex h-6 items-center gap-1 rounded px-1.5 text-[11.5px] text-muted hover:bg-raised hover:text-fg" aria-label="Download"><Download className="h-3 w-3" />Download</button>}
            {!noCopy && <button onClick={onCopy} className="flex h-6 items-center gap-1 rounded px-1.5 text-[11.5px] text-muted hover:bg-raised hover:text-fg" aria-label="Copy code">{copied ? <Check className="h-3 w-3 text-ok" /> : <Copy className="h-3 w-3" />}{copied ? 'Copied' : 'Copy'}</button>}
          </div>
        </div>
      )}
      <pre className="overflow-auto p-3.5 text-[12px] leading-[1.65]" style={maxHeight ? { maxHeight } : undefined}><code>{rendered.map((r, i) => <div key={i} className="min-h-[1.65em] whitespace-pre">{r.length ? r : ' '}</div>)}</code></pre>
    </div>
  )
}

export function CopyButton({ text, label = 'Copy', className }: { text: string; label?: string; className?: string }) {
  const [ok, setOk] = useState(false)
  return (
    <button onClick={async () => { if (await copyText(text)) { setOk(true); toast(`${label === 'Copy' ? 'Copied' : label + ' copied'}`); setTimeout(() => setOk(false), 1200) } else toast('Copy is blocked by the browser', 'bad') }}
      className={cn('inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-raised px-2 text-xs hover:bg-border/60', className)}>
      {ok ? <Check className="h-3 w-3 text-ok" /> : <Copy className="h-3 w-3" />}{label}
    </button>
  )
}
