'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { IconType } from 'react-icons'
import { FiBarChart2, FiCalendar, FiHome, FiMapPin } from 'react-icons/fi'

const items = [
  { href: '/', label: 'Classifica', icon: FiHome },
  { href: '/eventi', label: 'Eventi', icon: FiCalendar },
  { href: '/pizzerie', label: 'Pizzerie', icon: FiMapPin },
  { href: '/statistiche', label: 'Statistiche', icon: FiBarChart2 },
] satisfies Array<{ href: string; label: string; icon: IconType }>

export default function MobileBottomNav() {
  const pathname = usePathname()

  if (pathname === '/accedi' || pathname.startsWith('/auth/')) return null

  return (
    <nav className="bottom-nav md:hidden">
      <div className="flex items-stretch justify-between px-1 pt-1.5">
        {items.map((item) => {
          const active = pathname === item.href
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-medium ${
                active ? 'text-[var(--terracotta)]' : 'text-[var(--ink-soft)]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
