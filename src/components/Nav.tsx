'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import type { IconType } from 'react-icons'
import {
  FiBarChart2,
  FiBookOpen,
  FiCalendar,
  FiHome,
  FiLogOut,
  FiMapPin,
  FiMenu,
  FiMessageSquare,
  FiMoreHorizontal,
  FiUser,
  FiX,
} from 'react-icons/fi'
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

// Stessa gerarchia di importanza usata in MobileBottomNav.tsx, riusata qui per
// decidere quali voci restano sempre visibili nella barra desktop e quali
// finiscono dietro il pulsante "•••" nelle larghezze intermedie (768-1023px),
// prima che ci sia spazio per mostrarle tutte inline.
const PRIORITY_HREFS = new Set(['/', '/eventi', '/pizzerie', '/statistiche'])
const priorityItems = items.filter((item) => PRIORITY_HREFS.has(item.href))
const moreItems = items.filter((item) => !PRIORITY_HREFS.has(item.href))

function TopNavLink({ href, label, icon: Icon, active }: { href: string; label: string; icon: IconType; active: boolean }) {
  return (
    <Link
      href={href}
      className={`top-nav-link inline-flex items-center gap-1.5 leading-none ${active ? 'bg-[rgba(var(--terracotta-rgb),0.16)] text-[var(--ink)]' : ''}`}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className="leading-none">{label}</span>
    </Link>
  )
}

export default function Nav() {
  const router = useRouter()
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)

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

        <div className="hidden items-center gap-2 text-sm md:flex">
          {priorityItems.map((item) => (
            <TopNavLink key={item.href} href={item.href} label={item.label} icon={item.icon} active={pathname === item.href} />
          ))}

          <div className="hidden items-center gap-2 lg:flex">
            {moreItems.map((item) => (
              <TopNavLink key={item.href} href={item.href} label={item.label} icon={item.icon} active={pathname === item.href} />
            ))}
          </div>

          <div className="relative lg:hidden">
            <Button
              type="button"
              onClick={() => setMoreOpen((current) => !current)}
              variant="secondary"
              className="px-3 py-1.5 text-sm"
              aria-label="Altre pagine"
              icon={<FiMoreHorizontal className="h-4 w-4" />}
            />

            {moreOpen && typeof document !== 'undefined' && createPortal(
              <div className="fixed inset-0 z-30" onClick={() => setMoreOpen(false)} />,
              document.body
            )}

            {moreOpen && (
              <>
                <div className="absolute right-0 top-full z-40 mt-2 w-52 space-y-1 rounded-2xl border border-[var(--panel-border)] bg-[var(--panel)] p-2 shadow-[0_14px_34px_rgba(var(--ink-rgb),0.16)] backdrop-blur">
                  {moreItems.map((item) => {
                    const active = pathname === item.href
                    const Icon = item.icon
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMoreOpen(false)}
                        className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm ${
                          active ? 'bg-[rgba(var(--terracotta-rgb),0.16)] text-[var(--ink)]' : 'text-[var(--ink-soft)] hover:bg-[rgba(var(--terracotta-rgb),0.08)]'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    )
                  })}
                </div>
              </>
            )}
          </div>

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

      {mobileOpen && typeof document !== 'undefined' && createPortal(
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
        </div>,
        document.body
      )}
    </nav>
  )
}
