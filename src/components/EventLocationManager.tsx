'use client'

import { useEffect, useMemo, useState } from 'react'
import { FiCheck, FiEdit2, FiMapPin, FiNavigation, FiRotateCcw } from 'react-icons/fi'
import { createPizzeria, type ExistingPizzeria } from '@/lib/data/event-votes-client'
import { renamePizzeria } from '@/lib/data/pizzeria-rename'
import { normalizeKey, suggestPizzeriaName } from '@/lib/pizzeria-name'
import { supabase } from '@/lib/supabase'
import { getCurrentPosition, searchPlaces, type PlaceSuggestion } from '@/lib/places'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import { useToast } from '@/components/ui/ToastProvider'

interface CurrentPizzeria {
  id: string
  name: string
  location: string
  city: string
}

interface EventLocationManagerProps {
  visitId: string
  currentPizzeria: CurrentPizzeria
  initialPizzerias: ExistingPizzeria[]
  canManage: boolean
}

// What will be saved: a pizzeria already in the app, or a new place from Google.
type Selection = { kind: 'existing'; pizzeria: CurrentPizzeria } | { kind: 'google'; place: PlaceSuggestion }

const MAX_EXISTING_RESULTS = 4

function findMatchingPizzeria(pizzerias: ExistingPizzeria[], place: PlaceSuggestion) {
  if (place.id) {
    const byPlaceId = pizzerias.find((pizzeria) => pizzeria.google_place_id === place.id)
    if (byPlaceId) return byPlaceId
  }

  const name = normalizeKey(place.name)
  const city = normalizeKey(place.city)
  const address = normalizeKey(place.address)
  if (!name || !city) return null

  // Same name in the same city can be different pizzerias (different branches),
  // so the address must also match to be considered the same place.
  return (
    pizzerias.find(
      (pizzeria) =>
        normalizeKey(pizzeria.name) === name &&
        normalizeKey(pizzeria.city) === city &&
        normalizeKey(pizzeria.location) === address
    ) ?? null
  )
}

const resultClass =
  'block w-full rounded-xl border border-[var(--panel-border)] bg-[var(--surface-solid)] px-3 py-2 text-left text-sm'

export default function EventLocationManager({ visitId, currentPizzeria, initialPizzerias, canManage }: EventLocationManagerProps) {
  const [open, setOpen] = useState(false)
  const [selection, setSelection] = useState<Selection>({ kind: 'existing', pizzeria: currentPizzeria })
  const [name, setName] = useState(currentPizzeria.name)
  const [query, setQuery] = useState('')
  const [googleResults, setGoogleResults] = useState<PlaceSuggestion[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [geo, setGeo] = useState<{ latitude: number; longitude: number } | null>(null)
  const [geoLoading, setGeoLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const toast = useToast()

  useEffect(() => {
    const trimmed = query.trim()
    if (!open || trimmed.length < 2) return

    let cancelled = false
    const timeout = window.setTimeout(() => {
      setSearchLoading(true)
      void searchPlaces({ query: trimmed, latitude: geo?.latitude, longitude: geo?.longitude })
        .then((results) => {
          if (!cancelled) setGoogleResults(results)
        })
        .catch((error: unknown) => {
          if (cancelled) return
          toast.error(error instanceof Error ? error.message : 'Ricerca Google non disponibile.')
          setGoogleResults([])
        })
        .finally(() => {
          if (!cancelled) setSearchLoading(false)
        })
    }, 300)

    return () => {
      cancelled = true
      window.clearTimeout(timeout)
    }
  }, [open, query, geo, toast])

  const existingResults = useMemo(() => {
    const key = normalizeKey(query)
    if (key.length < 2) return []
    return initialPizzerias
      .filter((pizzeria) => normalizeKey(`${pizzeria.name} ${pizzeria.city} ${pizzeria.location}`).includes(key))
      .slice(0, MAX_EXISTING_RESULTS)
  }, [initialPizzerias, query])

  if (!canManage) return null

  const clearSearch = () => {
    setQuery('')
    setGoogleResults([])
    setSearchLoading(false)
  }

  const selectExisting = (pizzeria: CurrentPizzeria) => {
    setSelection({ kind: 'existing', pizzeria })
    setName(suggestPizzeriaName(pizzeria.name, pizzeria.location))
    clearSearch()
  }

  const selectGooglePlace = (place: PlaceSuggestion) => {
    const existing = findMatchingPizzeria(initialPizzerias, place)
    if (existing) {
      selectExisting(existing)
      return
    }
    setSelection({ kind: 'google', place })
    setName(suggestPizzeriaName(place.name, place.address))
    clearSearch()
  }

  const resetToCurrent = () => {
    setSelection({ kind: 'existing', pizzeria: currentPizzeria })
    setName(currentPizzeria.name)
    clearSearch()
  }

  const closeModal = () => {
    setOpen(false)
    resetToCurrent()
  }

  const enableGeolocation = async () => {
    setGeoLoading(true)
    try {
      setGeo(await getCurrentPosition())
      toast.success('Geolocalizzazione attiva: risultati ordinati vicino a te.')
    } catch (error) {
      toast.warning(error instanceof Error ? error.message : 'Geolocalizzazione non disponibile.')
    } finally {
      setGeoLoading(false)
    }
  }

  const address = selection.kind === 'existing' ? selection.pizzeria.location : selection.place.address
  const isCurrent = selection.kind === 'existing' && selection.pizzeria.id === currentPizzeria.id
  const trimmedName = name.trim()
  const isRename = selection.kind === 'existing' && trimmedName !== selection.pizzeria.name
  const hasChanges = !isCurrent || isRename

  // Returns the id of the pizzeria to use, or null after showing an error.
  const resolvePizzeriaId = async (): Promise<string | null> => {
    if (selection.kind === 'existing') {
      if (isRename) {
        const renameError = await renamePizzeria(supabase, selection.pizzeria.id, trimmedName)
        if (renameError) {
          toast.error(renameError)
          return null
        }
      }
      return selection.pizzeria.id
    }

    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      toast.error('Non hai effettuato l’accesso.')
      return null
    }

    const { place } = selection
    const { data: created, error } = await createPizzeria(supabase, {
      name: trimmedName,
      location: place.address.trim(),
      city: place.city.trim(),
      google_place_id: place.id || null,
      google_maps_uri: place.mapsUri || null,
      google_photo_name: place.photoName || null,
      latitude: place.latitude,
      longitude: place.longitude,
      created_by: user.id,
    })

    if (error || !created) {
      toast.error(error?.message ?? 'Impossibile creare la pizzeria.')
      return null
    }
    return created.id
  }

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!trimmedName || !hasChanges) return

    setSaving(true)
    const targetId = await resolvePizzeriaId()
    if (!targetId) {
      setSaving(false)
      return
    }

    if (targetId !== currentPizzeria.id) {
      const { error } = await supabase.from('visits').update({ pizzeria_id: targetId }).eq('id', visitId)
      if (error) {
        setSaving(false)
        toast.error(error.message)
        return
      }
    }

    window.location.reload()
  }

  const isSearching = query.trim().length >= 2
  const newGoogleResults = googleResults.filter((place) => {
    const match = findMatchingPizzeria(initialPizzerias, place)
    return !match || !existingResults.some((pizzeria) => pizzeria.id === match.id)
  })

  return (
    <>
      <Button
        type="button"
        onClick={() => setOpen(true)}
        variant="secondary"
        className="px-4 py-2 text-sm"
        icon={<FiEdit2 className="h-4 w-4" />}
      >
        Modifica pizzeria
      </Button>

      <Modal open={open} onClose={closeModal} title="Modifica pizzeria">
        <form onSubmit={save} className="space-y-5">
          <div className="space-y-3">
            <label className="block">
              <span className="label-text">Nome</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Scrivi il nome della pizzeria"
                className="field-input"
                required
              />
            </label>
            {!trimmedName && (
              <p className="text-xs text-[var(--terracotta)]">Per questo indirizzo non c’è un nome: scrivilo tu.</p>
            )}
            <div>
              <span className="label-text">Indirizzo</span>
              <p className="flex items-start gap-2 text-sm text-[var(--ink)]">
                <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-soft)]" />
                {address}
              </p>
            </div>
            {!isCurrent && (
              <Button
                type="button"
                onClick={resetToCurrent}
                variant="secondary"
                className="px-3 py-1.5 text-xs"
                icon={<FiRotateCcw className="h-3.5 w-3.5" />}
              >
                Torna a {currentPizzeria.name}
              </Button>
            )}
            {isRename && trimmedName && (
              <p className="text-xs text-[var(--ink-soft)]">Il nuovo nome si vedrà ovunque nell’app.</p>
            )}
          </div>

          <div className="space-y-2 rounded-xl bg-[var(--surface-soft)] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[var(--ink)]">Cambia posto</span>
              <Button
                type="button"
                onClick={() => void enableGeolocation()}
                disabled={geoLoading}
                variant="secondary"
                className="px-3 py-1 text-xs"
                icon={<FiNavigation className="h-3.5 w-3.5" />}
              >
                {geoLoading ? 'Attivo...' : geo ? 'Posizione attiva' : 'Vicino a me'}
              </Button>
            </div>
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                if (event.target.value.trim().length < 2) setGoogleResults([])
              }}
              // Enter would submit the form with the previous pizzeria.
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.preventDefault()
              }}
              placeholder="Cerca per nome o indirizzo"
              aria-label="Cerca un’altra pizzeria"
              className="field-input"
            />
            {isSearching && (
              <div className="max-h-72 space-y-2 overflow-auto">
                {existingResults.map((pizzeria) => (
                  <button key={pizzeria.id} type="button" onClick={() => selectExisting(pizzeria)} className={resultClass}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--ink)]">{pizzeria.name}</span>
                      <span className="shrink-0 text-xs text-[var(--olive)]">Già in Pizzoni</span>
                    </div>
                    <div className="text-xs text-[var(--ink-soft)]">{pizzeria.location}</div>
                  </button>
                ))}
                {newGoogleResults.map((place) => (
                  <button key={place.id} type="button" onClick={() => selectGooglePlace(place)} className={resultClass}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--ink)]">{place.name}</span>
                      <span className="shrink-0 text-xs text-[var(--ink-soft)]">Google</span>
                    </div>
                    <div className="text-xs text-[var(--ink-soft)]">{place.address}</div>
                  </button>
                ))}
                {searchLoading && <p className="text-xs text-[var(--ink-soft)]">Ricerca in corso...</p>}
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={saving || !trimmedName || !hasChanges}
              variant="primary"
              className="px-4 py-2 text-sm"
              icon={<FiCheck className="h-4 w-4" />}
            >
              {saving ? 'Salvataggio...' : 'Salva'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
