'use client'

import { useMemo, useState } from 'react'
import { FiMail, FiSend, FiTrash2, FiX } from 'react-icons/fi'
import { formatDateTimeLabel } from '@/lib/date-format'
import { supabase } from '@/lib/supabase'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import { useToast } from '@/components/ui/ToastProvider'

interface Invite {
  id: string
  email: string
  accepted_at: string | null
}

interface MemberProfile {
  email: string | null
  name: string | null
  avatar_url: string | null
}

interface InviteManagerProps {
  initialInvites: Invite[]
  initialProfiles: MemberProfile[]
}

function normalizeEmail(value: string | null) {
  return value?.trim().toLowerCase() ?? ''
}

export default function InviteManager({ initialInvites, initialProfiles }: InviteManagerProps) {
  const [email, setEmail] = useState('')
  const [invites, setInvites] = useState<Invite[]>(initialInvites)
  const [submitting, setSubmitting] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Invite | null>(null)
  const [deleting, setDeleting] = useState(false)
  const toast = useToast()

  const profilesByEmail = useMemo(
    () => new Map(initialProfiles.map((profile) => [normalizeEmail(profile.email), profile])),
    [initialProfiles]
  )

  const loadInvites = async () => {
    const { data, error } = await supabase.from('invites').select('id, email, accepted_at').order('created_at', { ascending: false })
    if (!error) setInvites(data ?? [])
  }

  const createInvite = async (event: React.FormEvent) => {
    event.preventDefault()
    setSubmitting(true)

    const normalized = email.trim().toLowerCase()

    const { error } = await supabase.from('invites').upsert({ email: normalized }, { onConflict: 'email' })

    setSubmitting(false)

    if (error) {
      toast.error(error.message)
      return
    }

    setEmail('')
    toast.success(`Invito preparato per ${normalized}`)
    void loadInvites()
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)

    const { error } = await supabase.from('invites').delete().eq('id', deleteTarget.id)

    setDeleting(false)

    if (error) {
      toast.error(error.message)
      return
    }

    toast.success('Invito rimosso.')
    setDeleteTarget(null)
    void loadInvites()
  }

  return (
    <section className="glass-card space-y-4 p-6">
      <h2 className="text-3xl">Inviti Admin</h2>
      <form onSubmit={createInvite} className="flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="field-input"
          placeholder="member@example.com"
          required
        />
        <Button
          type="submit"
          disabled={submitting}
          variant="primary"
          className="px-4 py-2 text-sm"
          icon={<FiSend className="h-4 w-4" />}
        >
          {submitting ? 'Aggiunta...' : 'Invita'}
        </Button>
      </form>
      <ul className="space-y-2">
        {invites.map((invite) => {
          const profile = invite.accepted_at ? profilesByEmail.get(normalizeEmail(invite.email)) : undefined

          return (
            <li key={invite.id} className="surface-card flex items-start justify-between gap-3 px-3 py-2 text-sm text-[var(--ink)]">
              <div className="min-w-0 flex-1">
                {profile ? (
                  <div className="flex items-center gap-2">
                    <Avatar name={profile.name} email={invite.email} avatarUrl={profile.avatar_url} size="sm" />
                    <div className="min-w-0">
                      <div className="truncate font-medium">{profile.name ?? invite.email}</div>
                      <div className="truncate text-xs text-[var(--ink-soft)]">{invite.email}</div>
                    </div>
                  </div>
                ) : (
                  <div className="font-medium">
                    <FiMail className="mr-1 inline h-4 w-4" />
                    {invite.email}
                  </div>
                )}
                <div className="mt-1 text-[var(--ink-soft)]">
                  {invite.accepted_at ? `Accettato: ${formatDateTimeLabel(invite.accepted_at)}` : 'In attesa'}
                </div>
              </div>

              {!invite.accepted_at && (
                <Button
                  type="button"
                  onClick={() => setDeleteTarget(invite)}
                  variant="secondary"
                  className="shrink-0 p-1.5"
                  aria-label="Rimuovi invito"
                  icon={<FiTrash2 className="h-3.5 w-3.5" />}
                />
              )}
            </li>
          )
        })}
      </ul>

      <Modal open={deleteTarget !== null} onClose={() => setDeleteTarget(null)} title="Rimuovi invito">
        <p className="text-sm text-[var(--ink)]">
          Rimuovere l&apos;invito per <strong>{deleteTarget?.email}</strong>? Non potrà più registrarsi finché non lo inviti di nuovo.
        </p>
        <div className="mt-4 flex gap-2">
          <Button
            type="button"
            onClick={() => void confirmDelete()}
            disabled={deleting}
            variant="unstyled"
            className="rounded-full bg-[rgba(var(--terracotta-rgb),0.85)] px-4 py-2 text-sm text-white"
            icon={<FiTrash2 className="h-4 w-4" />}
          >
            {deleting ? 'Rimozione...' : 'Sì, rimuovi'}
          </Button>
          <Button type="button" onClick={() => setDeleteTarget(null)} variant="secondary" className="px-4 py-2 text-sm" icon={<FiX className="h-4 w-4" />}>
            Annulla
          </Button>
        </div>
      </Modal>
    </section>
  )
}
