'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { FiArrowDown, FiArrowUp, FiCheck, FiMenu, FiPower, FiRotateCcw, FiX } from 'react-icons/fi'
import { formatTurnMonth } from '@/lib/event-turns'
import { supabase } from '@/lib/supabase'
import type { Member } from '@/components/MemberManager'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import { useToast } from '@/components/ui/ToastProvider'

interface TurnManagerProps {
  // Already in turn order: the first member has `firstMonth`.
  initialOrder: Member[]
  firstMonth: string
  isActive: boolean
}

function moveItem<T>(items: T[], from: number, to: number) {
  const next = [...items]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

function memberLabel(member: Member | undefined) {
  return member?.name ?? member?.email ?? 'Membro'
}

export default function TurnManager({ initialOrder, firstMonth, isActive }: TurnManagerProps) {
  const [order, setOrder] = useState<Member[]>(initialOrder)
  const [drag, setDrag] = useState<{ index: number; offset: number } | null>(null)
  const [confirmOff, setConfirmOff] = useState(false)
  const [saving, setSaving] = useState(false)
  // Moves can arrive faster than renders, so the live index is kept in a ref.
  const dragIndexRef = useRef(0)
  const rowRefs = useRef<(HTMLLIElement | null)[]>([])
  const toast = useToast()
  const router = useRouter()

  const hasChanges = order.some((member, index) => member.id !== initialOrder[index]?.id)
  const firstMonthLabel = formatTurnMonth(firstMonth)

  const move = (from: number, to: number) => {
    if (to < 0 || to >= order.length) return
    setOrder((current) => moveItem(current, from, to))
  }

  // While dragging, the name follows the finger and takes the slot it is over;
  // the numbered slots stay in place. Listeners are on the window
  // because the handle under the finger changes row during the drag.
  const isDragging = drag !== null
  const rowCount = order.length
  useEffect(() => {
    if (!isDragging) return

    const onMove = (event: PointerEvent) => {
      const rects = rowRefs.current.slice(0, rowCount).flatMap((row) => (row ? [row.getBoundingClientRect()] : []))
      if (rects.length === 0) return

      const from = dragIndexRef.current
      let target = rects.findIndex((rect) => event.clientY >= rect.top && event.clientY <= rect.bottom)
      if (event.clientY < rects[0].top) target = 0
      else if (event.clientY > rects[rects.length - 1].bottom) target = rects.length - 1
      else if (target === -1) target = from // in the gap between two rows

      if (target !== from) {
        dragIndexRef.current = target
        setOrder((current) => moveItem(current, from, target))
      }
      const rect = rects[target]
      setDrag({ index: target, offset: event.clientY - (rect.top + rect.height / 2) })
    }
    const onEnd = () => setDrag(null)

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onEnd)
    window.addEventListener('pointercancel', onEnd)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onEnd)
      window.removeEventListener('pointercancel', onEnd)
    }
  }, [isDragging, rowCount])

  const persist = async (userIds: string[], message: string) => {
    setSaving(true)
    const { error } = await supabase.rpc('save_event_turns', { p_user_ids: userIds })
    setSaving(false)

    if (error) {
      toast.error(
        error.message.includes('members_changed')
          ? 'Nel frattempo i membri sono cambiati: ricarica la pagina e riprova.'
          : error.message.includes('not_allowed')
            ? 'Solo un admin può cambiare i turni.'
            : error.message
      )
      return
    }

    setConfirmOff(false)
    toast.success(message)
    router.refresh()
  }

  return (
    <section className="glass-card space-y-4 p-6">
      <div>
        <h2 className="text-3xl">Turni</h2>
        <p className="page-subtitle mt-1">
          {isActive
            ? `Il primo sceglie a ${firstMonthLabel.toLowerCase()}, poi tocca al successivo, uno al mese. Finito il giro, si ricomincia.`
            : `Non attivi: chiunque può creare una votazione. Metti le persone in ordine e attiva: il primo sceglie a ${firstMonthLabel.toLowerCase()}, poi uno al mese.`}
        </p>
      </div>

      <ol className="space-y-2">
        {order.map((member, index) => {
          const isDragged = drag?.index === index

          return (
            <li
              // Slots are fixed and names move between them.
              key={index}
              ref={(row) => {
                rowRefs.current[index] = row
              }}
              className="flex items-center gap-2"
            >
              <span className="w-5 shrink-0 text-right text-sm font-semibold text-[var(--ink-soft)]">{index + 1}</span>
              <div
                className={`surface-card min-w-0 flex-1 px-2 py-2 text-sm text-[var(--ink)] ${isDragged ? 'relative z-10 border-[var(--terracotta)] shadow-lg' : ''}`}
                style={isDragged ? { transform: `translateY(${drag.offset}px)` } : undefined}
              >
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Trascina ${memberLabel(member)}`}
                    // Without this the browser scrolls the page instead of dragging.
                    className="shrink-0 cursor-grab touch-none p-2 text-[var(--ink-soft)] select-none active:cursor-grabbing"
                    onPointerDown={(event) => {
                      if (event.button !== 0) return
                      event.preventDefault()
                      dragIndexRef.current = index
                      setDrag({ index, offset: 0 })
                    }}
                  >
                    <FiMenu className="h-4 w-4" />
                  </button>
                  <Avatar name={member.name} email={member.email} avatarUrl={member.avatar_url} size="sm" />
                  <span className="min-w-0 flex-1 truncate font-medium">{memberLabel(member)}</span>
                  <Button
                    onClick={() => move(index, index - 1)}
                    disabled={index === 0}
                    variant="unstyled"
                    className="shrink-0 p-1.5 text-[var(--ink)] disabled:opacity-25"
                    aria-label={`Sposta su ${memberLabel(member)}`}
                    icon={<FiArrowUp className="h-4 w-4" />}
                  />
                  <Button
                    onClick={() => move(index, index + 1)}
                    disabled={index === order.length - 1}
                    variant="unstyled"
                    className="shrink-0 p-1.5 text-[var(--ink)] disabled:opacity-25"
                    aria-label={`Sposta giù ${memberLabel(member)}`}
                    icon={<FiArrowDown className="h-4 w-4" />}
                  />
                </div>
              </div>
            </li>
          )
        })}
      </ol>

      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => void persist(order.map((member) => member.id), 'Turni salvati.')}
          disabled={saving || (isActive && !hasChanges)}
          variant="primary"
          className="px-4 py-2 text-sm"
          icon={<FiCheck className="h-4 w-4" />}
        >
          {saving ? 'Salvataggio...' : isActive ? 'Salva turni' : 'Attiva turni'}
        </Button>
        {hasChanges && (
          <Button onClick={() => setOrder(initialOrder)} disabled={saving} variant="secondary" className="px-4 py-2 text-sm" icon={<FiRotateCcw className="h-4 w-4" />}>
            Annulla modifiche
          </Button>
        )}
        {isActive && !hasChanges && (
          <Button onClick={() => setConfirmOff(true)} disabled={saving} variant="secondary" className="px-4 py-2 text-sm" icon={<FiPower className="h-4 w-4" />}>
            Disattiva
          </Button>
        )}
      </div>

      <Modal open={confirmOff} onClose={() => setConfirmOff(false)} title="Disattiva turni">
        <p className="text-sm text-[var(--ink)]">Chiunque potrà creare una votazione e l’ordine salvato verrà cancellato. Le votazioni e gli eventi restano.</p>
        <div className="mt-4 flex gap-2">
          <Button
            onClick={() => void persist([], 'Turni disattivati.')}
            disabled={saving}
            variant="unstyled"
            className="rounded-full bg-[rgba(var(--terracotta-rgb),0.85)] px-4 py-2 text-sm text-white"
            icon={<FiPower className="h-4 w-4" />}
          >
            {saving ? 'Disattivazione...' : 'Sì, disattiva'}
          </Button>
          <Button onClick={() => setConfirmOff(false)} variant="secondary" className="px-4 py-2 text-sm" icon={<FiX className="h-4 w-4" />}>
            Annulla
          </Button>
        </div>
      </Modal>
    </section>
  )
}
