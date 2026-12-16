'use client'

import { useEffect, useState } from 'react'
import { FiRefreshCw, FiX } from 'react-icons/fi'
import Button from '@/components/ui/Button'

const CHECK_INTERVAL_MS = 10 * 60 * 1000

export default function UpdatePrompt() {
  const [newVersion, setNewVersion] = useState<string | null>(null)
  const [dismissedVersion, setDismissedVersion] = useState<string | null>(null)

  useEffect(() => {
    const check = async () => {
      if (document.visibilityState !== 'visible') return
      try {
        const response = await fetch('/api/version', { cache: 'no-store' })
        if (!response.ok) return
        const { version } = (await response.json()) as { version?: string }
        setNewVersion(version && version !== process.env.NEXT_PUBLIC_APP_VERSION ? version : null)
      } catch {
        // Offline: try again at the next check.
      }
    }

    // Coming back to an app left open in the background is the usual case.
    document.addEventListener('visibilitychange', check)
    const interval = window.setInterval(check, CHECK_INTERVAL_MS)
    return () => {
      document.removeEventListener('visibilitychange', check)
      window.clearInterval(interval)
    }
  }, [])

  if (!newVersion || newVersion === dismissedVersion) return null

  return (
    <div
      role="status"
      className="fixed inset-x-3 bottom-20 z-[110] mx-auto flex max-w-md items-center gap-2 rounded-2xl border border-[var(--panel-border)] bg-[var(--surface-solid)] px-4 py-3 text-sm text-[var(--ink)] shadow-[0_10px_24px_rgba(var(--scrim-rgb),0.28)] md:bottom-6"
    >
      <span className="min-w-0 flex-1">Nuova versione disponibile</span>
      <Button onClick={() => window.location.reload()} variant="primary" className="shrink-0 px-3 py-1.5 text-xs" icon={<FiRefreshCw className="h-3.5 w-3.5" />}>
        Aggiorna
      </Button>
      <Button
        onClick={() => setDismissedVersion(newVersion)}
        variant="unstyled"
        className="shrink-0 p-1.5 text-[var(--ink-soft)]"
        aria-label="Più tardi"
        icon={<FiX className="h-4 w-4" />}
      />
    </div>
  )
}
