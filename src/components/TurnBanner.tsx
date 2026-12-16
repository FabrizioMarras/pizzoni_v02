import { FiUser } from 'react-icons/fi'
import { formatTurnMonth, type EventTurn } from '@/lib/event-turns'
import type { PollMember } from '@/lib/data/event-votes-client'

interface TurnBannerProps {
  turns: EventTurn[]
  members: PollMember[]
  userId: string
  currentMonth: string
}

export default function TurnBanner({ turns, members, userId, currentMonth }: TurnBannerProps) {
  const [first, second] = turns
  if (!first) return null

  const who = (turn: EventTurn) =>
    turn.user_id === userId ? 'te' : (members.find((member) => member.id === turn.user_id)?.name ?? 'un membro')
  const hasStarted = first.month === currentMonth

  return (
    <section className="glass-card flex items-center gap-3 p-4 text-sm text-[var(--ink)]">
      <FiUser className="h-5 w-5 shrink-0 text-[var(--terracotta)]" />
      <div>
        <p>
          {hasStarted ? formatTurnMonth(first.month) : `Da ${formatTurnMonth(first.month).toLowerCase()}`}: tocca a{' '}
          <strong>{who(first)}</strong>
        </p>
        <p className="text-xs text-[var(--ink-soft)]">
          {!hasStarted && 'Fino ad allora chiunque può creare la votazione. '}
          {second && `${formatTurnMonth(second.month)}: ${second.user_id === userId ? 'tu' : who(second)}`}
        </p>
      </div>
    </section>
  )
}
