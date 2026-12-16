'use client'

import { useEffect } from 'react'

export default function ServiceWorkerRegister() {
  useEffect(() => {
    // Added by the splash page (public/avvio.html): not part of the real address.
    const url = new URL(window.location.href)
    if (url.searchParams.has('avvio')) {
      url.searchParams.delete('avvio')
      window.history.replaceState(null, '', url)
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
    }
  }, [])

  return null
}
