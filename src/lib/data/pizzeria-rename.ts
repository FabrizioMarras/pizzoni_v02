import type { SupabaseClient } from '@supabase/supabase-js'

// Returns an error message, or null when the pizzeria was renamed.
export async function renamePizzeria(supabase: SupabaseClient, id: string, name: string): Promise<string | null> {
  const { error } = await supabase.rpc('rename_pizzeria', { p_pizzeria_id: id, p_name: name.trim() })
  if (!error) return null
  if (error.message.includes('not_allowed')) return 'Può cambiare il nome solo un admin, chi ha aggiunto la pizzeria o chi ha creato l’evento.'
  return error.message
}
