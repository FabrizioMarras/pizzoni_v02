'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { IconType } from 'react-icons'
import { FiBarChart2, FiBookOpen, FiCalendar, FiHome, FiLogOut, FiMapPin, FiMenu, FiMessageSquare, FiUser, FiX } from 'react-icons/fi'
import { supabase } from '@/lib/supabase'
import Button from '@/components/ui/Button'

const items = [
  { href: '/', label: 'Classifica', icon: FiHome },
  { href: '/pizzerie', label: 'Pizzerie', icon: FiMapPin },
  { href: '/eventi', label: 'Eventi', icon: FiCalendar },
  { href: '/statistiche', label: 'Statistiche', icon: FiBarChart2 },
  { href: '/feedback', label: 'Feedback', icon: FiMessageSquare },
  { href: '/guida', label: 'Guida', icon: FiBookOpen },
  { href: '/profilo', label: 'Profilo', icon: FiUser },
] satisfies Array<{ href: string; label: string; icon: IconType }>

export default function Nav() {
  const router = useRouter()
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    if (!mobileOpen) {
      document.body.style.overflow = ''
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [mobileOpen])

  const logout = async () => {
    await supabase.auth.signOut()
    setMobileOpen(false)
    router.push('/accedi')
  }

  return (
    <nav className="top-nav">
      <div className="mx-auto flex w-[min(1180px,100%-1.5rem)] flex-wrap items-center justify-between gap-3 py-3">
        <Link href="/" className="font-semibold tracking-tight text-[var(--ink)]">
          <span className="text-xl">🍕</span>
          <span className="ml-2 text-2xl" style={{ fontFamily: 'var(--font-display)' }}>Pizzoni</span>
        </Link>

        <Button
          type="button"
          onClick={() => setMobileOpen(true)}
          variant="secondary"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm md:hidden"
          aria-label="Apri menu"
          icon={<FiMenu className="h-4 w-4" />}
        >
          Menu
        </Button>

        <div className="hidden flex-wrap items-center gap-2 text-sm md:flex">
          {items.map((item) => {
            const active = pathname === item.href
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`top-nav-link inline-flex items-center gap-1.5 leading-none ${active ? 'bg-[rgba(var(--terracotta-rgb),0.16)] text-[var(--ink)]' : ''}`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="leading-none">{item.label}</span>
              </Link>
            )
          })}
          <Button
            onClick={logout}
            variant="secondary"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm leading-none"
            icon={<FiLogOut className="h-4 w-4" />}
          >
            <span className="leading-none">Esci</span>
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-[90] flex min-h-screen flex-col bg-[rgba(var(--page-cream-rgb),0.98)] px-5 pb-8 pt-6 md:hidden">
          <div className="mb-6 flex items-center justify-between">
            <Link href="/" onClick={() => setMobileOpen(false)} className="font-semibold tracking-tight text-[var(--ink)]">
              <span className="text-xl">🍕</span>
              <span className="ml-2 text-2xl" style={{ fontFamily: 'var(--font-display)' }}>Pizzoni</span>
            </Link>
            <Button
              type="button"
              onClick={() => setMobileOpen(false)}
              variant="secondary"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm"
              aria-label="Chiudi menu"
              icon={<FiX className="h-4 w-4" />}
            >
              Chiudi
            </Button>
          </div>

          <div className="flex flex-1 flex-col gap-2">
            {items.map((item) => {
              const active = pathname === item.href
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`inline-flex items-center gap-3 rounded-2xl px-4 py-3 text-base ${
                    active ? 'bg-[rgba(var(--terracotta-rgb),0.16)] text-[var(--ink)]' : 'bg-[var(--surface-soft)] text-[var(--ink-soft)]'
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </div>

          <Button
            onClick={logout}
            variant="primary"
            className="mt-6 inline-flex items-center justify-center gap-2 px-4 py-3 text-base"
            icon={<FiLogOut className="h-5 w-5" />}
          >
            Esci
          </Button>
        </div>
      )}
    </nav>
  )
}
