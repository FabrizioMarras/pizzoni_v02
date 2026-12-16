import Nav from '@/components/Nav'
import InviteManager from '@/components/InviteManager'
import MemberManager, { type Member } from '@/components/MemberManager'
import ProfileEditor from '@/components/ProfileEditor'
import TurnManager from '@/components/TurnManager'
import { getCurrentUserProfile } from '@/lib/auth'
import { getGoogleAvatarUrl } from '@/lib/avatar'
import { addMonths, fetchEventTurns, getCurrentTurnMonth, type EventTurn } from '@/lib/event-turns'
import { createSupabaseServerClient } from '@/lib/supabase-server'

interface InviteRow {
  id: string
  email: string
  accepted_at: string | null
}

export default async function ProfilePage() {
  const { user, profile } = await getCurrentUserProfile()

  if (!user || !profile) {
    return (
      <div className="app-shell">
        <Nav />
        <main className="page-wrap">
          <div className="glass-card p-6 text-[var(--ink-soft)]">Impossibile caricare il profilo.</div>
        </main>
      </div>
    )
  }

  let initialInvites: InviteRow[] = []
  let initialMembers: Member[] = []
  let turns: EventTurn[] = []
  if (profile.is_admin) {
    const supabase = await createSupabaseServerClient()
    const [{ data: inviteRows }, { data: memberRows }] = await Promise.all([
      supabase.from('invites').select('id, email, accepted_at').order('created_at', { ascending: false }).returns<InviteRow[]>(),
      supabase.from('profiles').select('id, email, name, avatar_url').eq('is_member', true).order('name', { ascending: true }).returns<Member[]>(),
    ])
    initialInvites = inviteRows ?? []
    initialMembers = memberRows ?? []
    turns = await fetchEventTurns(supabase, initialMembers.length)
  }

  // One full round, in turn order. Alphabetical until an admin saves an order.
  const turnOrder = turns.length
    ? turns.flatMap((turn) => initialMembers.find((member) => member.id === turn.user_id) ?? [])
    : initialMembers

  return (
    <div className="app-shell">
      <Nav />
      <main className="page-wrap space-y-6">
        <h1 className="page-title">Profilo</h1>
        <ProfileEditor name={profile.name ?? ''} avatarUrl={profile.avatar_url ?? ''} googleAvatarUrl={getGoogleAvatarUrl(user)} />
        {profile.is_admin && <MemberManager initialMembers={initialMembers} currentUserId={user.id} />}
        {profile.is_admin && (
          <TurnManager
            // Start over from the saved state whenever it changes on the server.
            key={JSON.stringify([turnOrder.map((member) => member.id), turns[0]?.month])}
            initialOrder={turnOrder}
            firstMonth={turns[0]?.month ?? addMonths(getCurrentTurnMonth(), 1)}
            isActive={turns.length > 0}
          />
        )}
        {profile.is_admin && <InviteManager initialInvites={initialInvites} />}
      </main>
    </div>
  )
}
