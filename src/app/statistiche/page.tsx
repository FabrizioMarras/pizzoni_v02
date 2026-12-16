import Link from 'next/link'
import { FiAward, FiMapPin } from 'react-icons/fi'
import Nav from '@/components/Nav'
import StatsChart, { type StatsMember } from '@/components/StatsChart'
import { formatDateLabel } from '@/lib/date-format'
import { firstOrThrow } from '@/lib/supabase-relations'
import { isCountedVote } from '@/lib/counted-votes'
import { createSupabaseServerClient } from '@/lib/supabase-server'

interface ProfileRow {
  id: string
  name: string | null
  avatar_url: string | null
}

interface PizzeriaRelation {
  name: string
  city: string
}

interface VisitCityRow {
  id: string
  pizzeria_id: string
  pizzerias: PizzeriaRelation | PizzeriaRelation[]
}

interface VisitRelation {
  id: string
  date: string
  scheduled_at: string | null
  visit_attendees: { user_id: string }[] | null
  pizzerias: PizzeriaRelation | PizzeriaRelation[]
}

interface ReviewStatsRow {
  user_id: string
  final_score: number | null
  visits: VisitRelation | VisitRelation[]
}

function countOccurrences(values: (string | null)[]) {
  const map = new Map<string, number>()
  for (const value of values) {
    if (!value) continue
    map.set(value, (map.get(value) ?? 0) + 1)
  }
  return map
}

export default async function StatistichePage() {
  const supabase = await createSupabaseServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const [
    { data: profiles },
    { data: attendeeRows },
    { data: reviewRows },
    { data: photoRows },
    { data: pizzeriaRows },
    { data: feedbackRows },
    { data: visitCityRows },
    { data: reviewStatsRows },
  ] = await Promise.all([
    supabase.from('profiles').select('id, name, avatar_url').eq('is_member', true).order('name', { ascending: true }).returns<ProfileRow[]>(),
    supabase.from('visit_attendees').select('user_id, visit_id').returns<{ user_id: string; visit_id: string }[]>(),
    supabase.from('reviews').select('user_id').returns<{ user_id: string }[]>(),
    supabase.from('photos').select('uploaded_by').returns<{ uploaded_by: string }[]>(),
    supabase.from('pizzerias').select('created_by').returns<{ created_by: string }[]>(),
    supabase.from('feedback').select('author_id').returns<{ author_id: string }[]>(),
    supabase.from('visits').select('id, pizzeria_id, pizzerias(name, city)').returns<VisitCityRow[]>(),
    supabase.from('reviews').select('user_id, final_score, visits(id, date, scheduled_at, visit_attendees(user_id), pizzerias(name, city))').returns<ReviewStatsRow[]>(),
  ])

  const eventsCount = countOccurrences((attendeeRows ?? []).map((row) => row.user_id))
  const reviewsCount = countOccurrences((reviewRows ?? []).map((row) => row.user_id))
  const photosCount = countOccurrences((photoRows ?? []).map((row) => row.uploaded_by))
  const pizzeriasCount = countOccurrences((pizzeriaRows ?? []).map((row) => row.created_by))
  const feedbackCount = countOccurrences((feedbackRows ?? []).map((row) => row.author_id))

  const members: StatsMember[] = (profiles ?? []).map((profile) => ({
    id: profile.id,
    name: profile.name,
    avatarUrl: profile.avatar_url,
    metrics: {
      events: eventsCount.get(profile.id) ?? 0,
      reviews: reviewsCount.get(profile.id) ?? 0,
      photos: photosCount.get(profile.id) ?? 0,
      pizzerias: pizzeriasCount.get(profile.id) ?? 0,
      feedback: feedbackCount.get(profile.id) ?? 0,
    },
  }))

  const visitToPizzeria = new Map<string, { pizzeriaId: string; name: string; city: string }>()
  const cityVisitCounts = new Map<string, number>()

  for (const row of visitCityRows ?? []) {
    const pizzeria = firstOrThrow(row.pizzerias)
    visitToPizzeria.set(row.id, { pizzeriaId: row.pizzeria_id, name: pizzeria.name, city: pizzeria.city })
    cityVisitCounts.set(pizzeria.city, (cityVisitCounts.get(pizzeria.city) ?? 0) + 1)
  }

  // "Pizzeria più visitata" conta le presenze totali (attendee-per-visita), non il
  // numero di occasioni: una pizzeria visitata una volta da 15 persone conta di più
  // di una visitata 5 volte da 2 persone.
  const pizzeriaAttendeeCounts = new Map<string, { name: string; city: string; count: number }>()

  for (const row of attendeeRows ?? []) {
    const info = visitToPizzeria.get(row.visit_id)
    if (!info) continue
    const existing = pizzeriaAttendeeCounts.get(info.pizzeriaId)
    if (existing) existing.count += 1
    else pizzeriaAttendeeCounts.set(info.pizzeriaId, { name: info.name, city: info.city, count: 1 })
  }

  const topPizzeria = [...pizzeriaAttendeeCounts.values()].sort((a, b) => b.count - a.count)[0] ?? null
  const topCityEntry = [...cityVisitCounts.entries()].sort((a, b) => b[1] - a[1])[0] ?? null

  const visitScores = new Map<string, { visitId: string; pizzeriaName: string; date: string; scheduledAt: string | null; scores: number[] }>()

  for (const row of reviewStatsRows ?? []) {
    const visit = firstOrThrow(row.visits)
    if (!isCountedVote(row, visit.visit_attendees)) continue
    const pizzeria = firstOrThrow(visit.pizzerias)
    const existing = visitScores.get(visit.id)
    if (existing) existing.scores.push(row.final_score)
    else visitScores.set(visit.id, { visitId: visit.id, pizzeriaName: pizzeria.name, date: visit.date, scheduledAt: visit.scheduled_at, scores: [row.final_score] })
  }

  // Richiede almeno 2 recensioni per essere eleggibile: una singola recensione
  // entusiasta non deve poter battere un evento votato da piu persone con una
  // media piu onesta ma leggermente piu bassa.
  const topEvent =
    [...visitScores.values()]
      .filter((entry) => entry.scores.length >= 2)
      .map((entry) => ({ ...entry, avgScore: entry.scores.reduce((sum, score) => sum + score, 0) / entry.scores.length }))
      .sort((a, b) => b.avgScore - a.avgScore)[0] ?? null

  return (
    <div className="app-shell">
      <Nav />
      <main className="page-wrap space-y-6">
        <h1 className="page-title">Statistiche</h1>

        <StatsChart members={members} currentUserId={user?.id ?? ''} />

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="surface-card space-y-1.5 p-5">
            <FiMapPin className="h-5 w-5 text-[var(--terracotta)]" />
            <p className="text-xs font-semibold tracking-[0.12em] text-[var(--ink-soft)] uppercase">Pizzeria più gettonata</p>
            {topPizzeria ? (
              <>
                <p className="text-xl text-[var(--ink)]">{topPizzeria.name}</p>
                <p className="text-sm text-[var(--ink-soft)]">
                  {topPizzeria.count} {topPizzeria.count === 1 ? 'partecipante' : 'partecipanti'} in totale · {topPizzeria.city}
                </p>
              </>
            ) : (
              <p className="text-sm text-[var(--ink-soft)]">Nessun dato.</p>
            )}
          </div>

          <div className="surface-card space-y-1.5 p-5">
            <FiMapPin className="h-5 w-5 text-[var(--olive)]" />
            <p className="text-xs font-semibold tracking-[0.12em] text-[var(--ink-soft)] uppercase">Città più visitata</p>
            {topCityEntry ? (
              <>
                <p className="text-xl text-[var(--ink)]">{topCityEntry[0]}</p>
                <p className="text-sm text-[var(--ink-soft)]">{topCityEntry[1]} {topCityEntry[1] === 1 ? 'visita' : 'visite'}</p>
              </>
            ) : (
              <p className="text-sm text-[var(--ink-soft)]">Nessun dato.</p>
            )}
          </div>

          <div className="surface-card space-y-1.5 p-5">
            <FiAward className="h-5 w-5 text-[var(--warning-deep)]" />
            <p className="text-xs font-semibold tracking-[0.12em] text-[var(--ink-soft)] uppercase">Evento con punteggio più alto</p>
            {topEvent ? (
              <>
                <Link href={`/eventi/${topEvent.visitId}`} className="block text-xl text-[var(--ink)] hover:text-[var(--terracotta)]">
                  {topEvent.pizzeriaName}
                </Link>
                <p className="text-sm text-[var(--ink-soft)]">
                  {topEvent.avgScore.toFixed(1)} · {formatDateLabel(topEvent.scheduledAt ?? `${topEvent.date}T12:00:00`)}
                </p>
              </>
            ) : (
              <p className="text-sm text-[var(--ink-soft)]">Nessun dato.</p>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
