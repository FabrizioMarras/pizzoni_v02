'use client'

import { useSyncExternalStore } from 'react'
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
  // On the server it counts as seen, so it never flashes for who closed it.
  const seen = useSyncExternalStore(subscribe, isSeen, () => true)
  const pathname = usePathname()

  if (seen || pathname === '/accedi' || pathname.startsWith('/auth/')) return null

  return (
    <aside
      aria-label="Novità di Pizzoni"
      className="pointer-events-auto rounded-2xl border border-[var(--panel-border)] bg-[var(--surface-solid)] px-4 py-3 text-sm text-[var(--ink)] shadow-[0_10px_24px_rgba(var(--scrim-rgb),0.28)]"
    >
      <div className="flex items-center justify-between gap-2">
        <p>
          <span className="font-semibold">🍕 Novità</span>
          <span className="ml-2 text-xs text-[var(--ink-soft)]">scorri per leggere tutto</span>
        </p>
        <Button onClick={markSeen} variant="unstyled" className="-mr-2 shrink-0 p-2 text-[var(--ink-soft)]" aria-label="Chiudi novità" icon={<FiX className="h-4 w-4" />} />
      </div>
      {/* Focusable, so it can also be scrolled from the keyboard. */}
      <ul tabIndex={0} aria-label="Elenco novità" className="mt-1 max-h-[38vh] space-y-2.5 overflow-y-auto overscroll-contain pr-1 pb-2">
        {WHATS_NEW.items.map((item) => (
          <li key={item.title}>
            <p className="font-semibold">{item.title}</p>
            <p className="text-[13px] leading-snug text-[var(--ink-soft)]">{item.text}</p>
          </li>
        ))}
      </ul>
    </aside>
  )
}
