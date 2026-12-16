'use client'

import { useEffect, useRef, useSyncExternalStore } from 'react'
import { usePathname } from 'next/navigation'
import { FiX } from 'react-icons/fi'
import Button from '@/components/ui/Button'
import { WHATS_NEW } from '@/lib/whats-new'

const STORAGE_KEY = 'pizzoni:novita'
const listeners = new Set<() => void>()
// Keeps it closed for this visit when the browser refuses to store anything.
let closedId: string | null = null

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function isSeen() {
  if (closedId === WHATS_NEW.id) return true
  try {
    return window.localStorage.getItem(STORAGE_KEY) === WHATS_NEW.id
  } catch {
    return false
  }
}

function markSeen() {
  closedId = WHATS_NEW.id
  try {
    window.localStorage.setItem(STORAGE_KEY, WHATS_NEW.id)
  } catch {
    // Private mode or storage full: closedId is enough for now.
  }
  listeners.forEach((listener) => listener())
}

export default function WhatsNewBanner() {
  const panelRef = useRef<HTMLDivElement>(null)
  // On the server it counts as seen, so it never flashes for who closed it.
  const seen = useSyncExternalStore(subscribe, isSeen, () => true)
  const pathname = usePathname()

  const isOpen = !seen && pathname !== '/accedi' && !pathname.startsWith('/auth/')

  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panelRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') markSeen()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    // Tapping outside does not close it: it opens only once, so a stray tap
    // would make the news disappear for good.
    <div className="fixed inset-0 z-[95] flex items-center justify-center bg-[rgba(var(--scrim-rgb),0.6)] p-4 backdrop-blur-md">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="novita-title"
        tabIndex={-1}
        className="flex max-h-[min(78vh,640px)] w-full max-w-md flex-col rounded-2xl border border-[var(--panel-border)] bg-[var(--surface-solid)] text-[var(--ink)] shadow-[0_18px_42px_rgba(var(--scrim-rgb),0.45)] outline-none"
      >
        <div className="flex items-start justify-between gap-3 px-6 pt-5 pb-3">
          <div>
            <h2 id="novita-title" className="text-3xl">
              🍕 Novità
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">Scorri per leggere tutto.</p>
          </div>
          <Button onClick={markSeen} variant="secondary" className="shrink-0 p-2.5" aria-label="Chiudi novità" icon={<FiX className="h-5 w-5" />} />
        </div>
        {/* Focusable, so it can also be scrolled from the keyboard. */}
        <ul tabIndex={0} aria-label="Elenco novità" className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain border-t border-[var(--panel-border)] px-6 py-4">
          {WHATS_NEW.items.map((item) => (
            <li key={item.title}>
              <p className="font-semibold">{item.title}</p>
              <p className="text-sm leading-snug text-[var(--ink-soft)]">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
