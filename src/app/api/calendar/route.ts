import { NextResponse } from 'next/server'
import { buildIcs } from '@/lib/calendar'
import { createSupabaseServerClient } from '@/lib/supabase-server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')

  if (!id) {
    return NextResponse.json({ error: 'ID mancante' }, { status: 400 })
  }

  const supabase = await createSupabaseServerClient()
  const { data: visit } = await supabase
    .from('visits')
    .select('id, date, scheduled_at, pizzerias(name, location, city)')
    .eq('id', id)
    .maybeSingle<{
      id: string
      date: string
      scheduled_at: string | null
      pizzerias:
        | {
            name: string
            location: string
            city: string
          }
        | {
            name: string
            location: string
            city: string
          }[]
    }>()

  if (!visit) {
    return NextResponse.json({ error: 'Visita non trovata' }, { status: 404 })
  }

  const pizzeria = Array.isArray(visit.pizzerias) ? visit.pizzerias[0] : visit.pizzerias
  if (!pizzeria) {
    return NextResponse.json({ error: 'Pizzeria non trovata per questa visita' }, { status: 404 })
  }

  const ics = buildIcs(
    {
      id: visit.id,
      date: visit.date,
      scheduledAt: visit.scheduled_at,
      pizzeriaName: pizzeria.name,
      address: pizzeria.location,
      city: pizzeria.city,
    },
    new URL(`/eventi/${visit.id}`, request.url).toString()
  )

  return new NextResponse(ics, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="pizzoni-${visit.id}.ics"`,
    },
  })
}
