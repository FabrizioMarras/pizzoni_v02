import Nav from '@/components/Nav'
import PizzeriaManager from '@/components/PizzeriaManager'
import { getCurrentUserProfile } from '@/lib/auth'
import { mapRowsToPizzerias } from '@/lib/data/pizzeria-mapper'
import { PIZZERIA_WITH_VISITS_SELECT } from '@/lib/data/pizzeria-queries'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import type { PizzeriaRow } from '@/lib/types/pizzeria'

export default async function PizzeriasPage() {
  const supabase = await createSupabaseServerClient()
  const [{ data }, { user, profile }] = await Promise.all([
    supabase
      .from('pizzerias')
      .select(PIZZERIA_WITH_VISITS_SELECT)
      .order('created_at', { ascending: false })
      .returns<PizzeriaRow[]>(),
    getCurrentUserProfile(),
  ])
  const initialPizzerias = mapRowsToPizzerias(data ?? [], { visitMode: 'all' })

  return (
    <div className="app-shell">
      <Nav />
      <main className="page-wrap">
        <h1 className="page-title">Pizzerie</h1>
        <PizzeriaManager initialPizzerias={initialPizzerias} userId={user?.id ?? ''} isAdmin={Boolean(profile?.is_admin)} />
      </main>
    </div>
  )
}
