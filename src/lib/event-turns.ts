import type { SupabaseClient } from '@supabase/supabase-js'

export interface EventTurn {
  month: string
  user_id: string
}

const MONTH_FORMATTER = new Intl.DateTimeFormat('it-IT', { timeZone: 'UTC', month: 'long' })
const CURRENT_MONTH_FORMATTER = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit' })

// Months are handled as their first day, "YYYY-MM-01", like in the DB.
export function getCurrentTurnMonth(now = new Date()) {
  return `${CURRENT_MONTH_FORMATTER.format(now).slice(0, 7)}-01`
}

export function addMonths(month: string, count: number) {
  const date = new Date(`${month}T00:00:00Z`)
  date.setUTCMonth(date.getUTCMonth() + count)
  return date.toISOString().slice(0, 10)
}

export function formatTurnMonth(month: string) {
  const label = MONTH_FORMATTER.format(new Date(`${month}T00:00:00Z`))
  return label.charAt(0).toUpperCase() + label.slice(1)
}

// Empty when turns are off: anyone can create a poll.
export async function fetchEventTurns(supabase: SupabaseClient, months: number): Promise<EventTurn[]> {
  const { data } = await supabase.rpc('event_turn_schedule', { p_months: Math.max(months, 1) })
  return (data as EventTurn[] | null) ?? []
}
