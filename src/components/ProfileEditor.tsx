'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FiCamera, FiRotateCcw, FiSave } from 'react-icons/fi'
import { isGoogleAvatarUrl, toAvatarUrl } from '@/lib/avatar'
import { uploadImageToCloudinary } from '@/lib/cloudinary'
import { supabase } from '@/lib/supabase'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import FileButton from '@/components/ui/FileButton'
import { useToast } from '@/components/ui/ToastProvider'

interface ProfileEditorProps {
  name: string
  avatarUrl: string
  googleAvatarUrl: string | null
}

const MAX_PHOTO_BYTES = 10 * 1024 * 1024

export default function ProfileEditor({ name, avatarUrl, googleAvatarUrl }: ProfileEditorProps) {
  const [formName, setFormName] = useState(name)
  const [currentAvatarUrl, setCurrentAvatarUrl] = useState(avatarUrl)
  const [saving, setSaving] = useState(false)
  const [savingPhoto, setSavingPhoto] = useState(false)
  const toast = useToast()
  const router = useRouter()

  // Returns an error message, or null when saved.
  const updateProfile = async (changes: { name?: string; avatar_url?: string }): Promise<string | null> => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return 'Non hai effettuato l’accesso.'

    const { error } = await supabase
      .from('profiles')
      .update({ ...changes, updated_at: new Date().toISOString() })
      .eq('id', user.id)
    return error?.message ?? null
  }

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    const error = await updateProfile({ name: formName.trim() })
    setSaving(false)

    if (error) toast.error(error)
    else toast.success('Profilo salvato.')
  }

  const savePhoto = async (getUrl: () => Promise<string>) => {
    setSavingPhoto(true)
    try {
      const url = await getUrl()
      const error = await updateProfile({ avatar_url: url })
      if (error) {
        toast.error(error)
        return
      }
      setCurrentAvatarUrl(url)
      toast.success('Foto aggiornata.')
      router.refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Errore caricamento foto.')
    } finally {
      setSavingPhoto(false)
    }
  }

  const onPhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    // Lets the same file be picked again after an error.
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.warning('Scegli un’immagine.')
      return
    }
    if (file.size > MAX_PHOTO_BYTES) {
      toast.warning('La foto è troppo grande: massimo 10 MB.')
      return
    }
    void savePhoto(async () => toAvatarUrl(await uploadImageToCloudinary(file, { folder: 'pizzoni/avatar' })))
  }

  const hasOwnPhoto = currentAvatarUrl !== '' && !isGoogleAvatarUrl(currentAvatarUrl)

  return (
    <form onSubmit={onSubmit} className="glass-card space-y-4 p-6">
      <h2 className="text-3xl">Il Mio Profilo</h2>
      <div className="flex items-center gap-4 rounded-xl bg-[var(--surface-soft)] p-3">
        {/* Remounts with the photo, so an earlier loading error does not stick. */}
        <Avatar key={currentAvatarUrl} name={formName} avatarUrl={currentAvatarUrl} size="lg" className="shrink-0" />
        <div className="flex flex-wrap gap-2">
          <FileButton onChange={onPhotoChange} disabled={savingPhoto} className="text-xs" icon={<FiCamera className="h-3.5 w-3.5" />}>
            {savingPhoto ? 'Caricamento...' : 'Cambia foto'}
          </FileButton>
          {hasOwnPhoto && googleAvatarUrl && (
            <Button
              onClick={() => void savePhoto(async () => googleAvatarUrl)}
              disabled={savingPhoto}
              variant="secondary"
              className="px-3 py-1.5 text-xs"
              icon={<FiRotateCcw className="h-3.5 w-3.5" />}
            >
              Usa foto Google
            </Button>
          )}
        </div>
      </div>
      <label className="block">
        <span className="label-text">Nome</span>
        <input value={formName} onChange={(event) => setFormName(event.target.value)} className="field-input" required />
      </label>
      <Button type="submit" disabled={saving} variant="primary" className="px-4 py-2 text-sm" icon={<FiSave className="h-4 w-4" />}>
        {saving ? 'Salvataggio...' : 'Salva Profilo'}
      </Button>
    </form>
  )
}
