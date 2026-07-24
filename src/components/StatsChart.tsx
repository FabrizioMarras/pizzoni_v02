'use client'

import { useMemo, useState } from 'react'
import { FiCalendar, FiCamera, FiMapPin, FiMessageSquare, FiStar } from 'react-icons/fi'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'

export type MetricKey = 'reviews' | 'events' | 'photos' | 'pizzerias' | 'feedback'

export interface StatsMember {
  id: string
  name: string | null
  avatarUrl: string | null
  metrics: Record<MetricKey, number>
}

interface StatsChartProps {
  members: StatsMember[]
  currentUserId: string
}

const METRICS: { key: MetricKey; label: string; icon: React.ReactNode }[] = [
  { key: 'reviews', label: 'Recensioni', icon: <FiStar className="h-3.5 w-3.5" /> },
  { key: 'events', label: 'Eventi', icon: <FiCalendar className="h-3.5 w-3.5" /> },
  { key: 'photos', label: 'Foto', icon: <FiCamera className="h-3.5 w-3.5" /> },
  { key: 'pizzerias', label: 'Pizzerie proposte', icon: <FiMapPin className="h-3.5 w-3.5" /> },
  { key: 'feedback', label: 'Feedback', icon: <FiMessageSquare className="h-3.5 w-3.5" /> },
]

export default function StatsChart({ members, currentUserId }: StatsChartProps) {
  const [metric, setMetric] = useState<MetricKey>('reviews')

  const ranked = useMemo(
    () => [...members].sort((a, b) => b.metrics[metric] - a.metrics[metric]),
    [members, metric]
  )

  const maxValue = Math.max(1, ...ranked.map((member) => member.metrics[metric]))

  return (
    <section className="glass-card space-y-4 p-6">
      <div>
        <h2 className="text-3xl">I Pizzoni a Confronto</h2>
        <p className="page-subtitle">Scegli una metrica per vedere chi è in testa.</p>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        {METRICS.map((option) => (
          <Button
            key={option.key}
            type="button"
            onClick={() => setMetric(option.key)}
            variant={metric === option.key ? 'primary' : 'secondary'}
            className="px-3 py-1.5"
            icon={option.icon}
          >
            {option.label}
          </Button>
        ))}
      </div>

      <div className="space-y-2.5">
        {ranked.map((member) => {
          const value = member.metrics[metric]
          const widthPercent = Math.max(4, (value / maxValue) * 100)
          const isCurrentUser = member.id === currentUserId

          return (
            <div key={member.id} className="flex items-center gap-3">
              <div className="flex w-32 min-w-0 shrink-0 items-center gap-2 sm:w-40">
                <Avatar name={member.name} avatarUrl={member.avatarUrl} size="sm" />
                <span className={`min-w-0 truncate text-sm ${isCurrentUser ? 'font-semibold text-[var(--olive)]' : 'text-[var(--ink)]'}`}>
                  {member.name ?? 'Membro'}
                  {isCurrentUser && ' (tu)'}
                </span>
              </div>
              <div className="h-6 flex-1 rounded-full bg-[var(--surface-soft)]">
                <div
                  className={`flex h-full items-center justify-end rounded-full pr-2 transition-[width] duration-300 ${
                    isCurrentUser
                      ? 'bg-[linear-gradient(120deg,var(--olive)_0%,var(--olive-soft)_100%)]'
                      : 'bg-[linear-gradient(120deg,var(--terracotta)_0%,var(--terracotta-deep)_100%)]'
                  }`}
                  style={{ width: `${widthPercent}%`, minWidth: '1.75rem' }}
                >
                  <span className="text-xs font-semibold tabular-nums whitespace-nowrap text-white">{value}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
