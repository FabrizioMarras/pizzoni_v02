'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FiUserMinus, FiX } from 'react-icons/fi'
import { supabase } from '@/lib/supabase'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import { useToast } from '@/components/ui/ToastProvider'

export interface Member {
  id: string
  email: string | null
  name: string | null
  avatar_url: string | null
}

interface MemberManagerProps {
  initialMembers: Member[]
  currentUserId: string
}

export default function MemberManager({ initialMembers, currentUserId }: MemberManagerProps) {
  const [members, setMembers] = useState<Member[]>(initialMembers)
  const [target, setTarget] = useState<Member | null>(null)
  const [removing, setRemoving] = useState(false)
  const toast = useToast()
  const router = useRouter()

  const targetLabel = target?.name ?? target?.email ?? 'questo membro'

  const confirmRemove = async () => {
    if (!target) return
    setRemoving(true)
    const { error } = await supabase.rpc('remove_member', { p_profile_id: target.id })
    setRemoving(false)

    if (error) {
      toast.error(error.message.includes('not_allowed') ? 'Solo un admin può rimuovere un membro.' : error.message)
      return
    }

    setMembers((current) => current.filter((member) => member.id !== target.id))
    setTarget(null)
    toast.success(`${targetLabel} non ha più accesso.`)
    // The turns section below depends on the member list.
    router.refresh()
  }

  return (
    <section className="glass-card space-y-4 p-6">
      <h2 className="text-3xl">Membri ({members.length})</h2>
      <ul className="space-y-2">
        {members.map((member) => (
          <li key={member.id} className="surface-card flex items-center justify-between gap-3 px-3 py-2 text-sm text-[var(--ink)]">
            <div className="flex min-w-0 items-center gap-2">
              <Avatar name={member.name} email={member.email} avatarUrl={member.avatar_url} size="sm" />
              <div className="min-w-0">
                <div className="truncate font-medium">
                  {member.name ?? member.email}
                  {member.id === currentUserId && ' (tu)'}
                </div>
                <div className="truncate text-xs text-[var(--ink-soft)]">{member.email}</div>
              </div>
            </div>
            {member.id !== currentUserId && (
              <Button
                type="button"
                onClick={() => setTarget(member)}
                variant="secondary"
                className="shrink-0 p-1.5"
                aria-label={`Rimuovi ${member.name ?? member.email ?? 'membro'}`}
                icon={<FiUserMinus className="h-3.5 w-3.5" />}
              />
            )}
          </li>
        ))}
      </ul>

      <Modal open={target !== null} onClose={() => setTarget(null)} title="Rimuovi membro">
        <div className="space-y-3 text-sm text-[var(--ink)]">
          <p>
            Rimuovere <strong>{targetLabel}</strong> dal gruppo?
          </p>
          <p>Non potrà più entrare nell’app e sparirà dalla votazione aperta e dagli eventi futuri.</p>
          <p>I suoi voti, le foto, le note e le presenze passate restano.</p>
          <p className="text-[var(--ink-soft)]">Per farlo tornare, invita di nuovo {target?.email ?? 'la sua email'}.</p>
        </div>
        <div className="mt-4 flex gap-2">
          <Button
            type="button"
            onClick={() => void confirmRemove()}
            disabled={removing}
            variant="unstyled"
            className="rounded-full bg-[rgba(var(--terracotta-rgb),0.85)] px-4 py-2 text-sm text-white"
            icon={<FiUserMinus className="h-4 w-4" />}
          >
            {removing ? 'Rimozione...' : 'Sì, rimuovi'}
          </Button>
          <Button type="button" onClick={() => setTarget(null)} variant="secondary" className="px-4 py-2 text-sm" icon={<FiX className="h-4 w-4" />}>
            Annulla
          </Button>
        </div>
      </Modal>
    </section>
  )
}
