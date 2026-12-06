import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react'

interface T { id: number; text: string; tone: 'ok' | 'bad' | 'info' }
let items: T[] = []
const subs = new Set<() => void>()
let n = 0
export function toast(text: string, tone: T['tone'] = 'ok') {
  const t = { id: ++n, text, tone }
  items = [...items, t]
  subs.forEach((s) => s())
  setTimeout(() => { items = items.filter((x) => x.id !== t.id); subs.forEach((s) => s()) }, 3200)
}
export function Toaster() {
  const [, force] = useState(0)
  useEffect(() => { const s = () => force((x) => x + 1); subs.add(s); return () => { subs.delete(s) } }, [])
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex flex-col gap-2" role="status" aria-live="polite">
      <AnimatePresence>
        {items.map((t) => (
          <motion.div key={t.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
            className="pointer-events-auto flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-[13px] shadow-lg shadow-black/20">
            {t.tone === 'ok' ? <CheckCircle2 className="h-4 w-4 text-ok" /> : t.tone === 'bad' ? <AlertTriangle className="h-4 w-4 text-bad" /> : <Info className="h-4 w-4 text-accent" />}
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
