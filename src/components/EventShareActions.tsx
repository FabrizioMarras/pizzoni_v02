'use client'

import { useState } from 'react'
import { FiCalendar, FiCopy, FiDownload, FiMoreHorizontal, FiShare2 } from 'react-icons/fi'
import { FaWhatsapp } from 'react-icons/fa'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import { useToast } from '@/components/ui/ToastProvider'
import { buttonBaseClass, buttonVariantClass, cx } from '@/components/ui/button-style'
import { buildGoogleCalendarUrl, type CalendarEvent } from '@/lib/calendar'
import { formatDateLabel, formatDateTimeLabel } from '@/lib/date-format'

interface EventShareActionsProps {
  event: CalendarEvent
  canAddToCalendar: boolean
}

const optionClass = cx(buttonBaseClass, buttonVariantClass.secondary, 'w-full px-4 py-3 text-sm')

export default function EventShareActions({ event, canAddToCalendar }: EventShareActionsProps) {
  const [openPanel, setOpenPanel] = useState<'share' | 'calendar' | null>(null)
  const toast = useToast()

  const close = () => setOpenPanel(null)

  // Only read while a panel is open, i.e. always in the browser.
  const eventUrl = openPanel ? `${window.location.origin}/eventi/${event.id}` : ''
  const canUseSystemShare = openPanel === 'share' && typeof navigator.share === 'function'

  const when = event.scheduledAt ? formatDateTimeLabel(event.scheduledAt) : formatDateLabel(event.date)
  const shareText = `🍕 ${event.pizzeriaName} · ${when}`

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(eventUrl)
      toast.success('Link copiato.')
      close()
    } catch {
      toast.error('Impossibile copiare il link.')
    }
  }

  const systemShare = async () => {
    try {
      await navigator.share({ title: event.pizzeriaName, text: shareText, url: eventUrl })
      close()
    } catch (error) {
      // AbortError means the user closed the share sheet: not a failure.
      if (error instanceof DOMException && error.name === 'AbortError') return
      toast.error('Condivisione non riuscita.')
    }
  }

  return (
    <>
      <Button
        onClick={() => setOpenPanel('share')}
        variant="secondary"
        className="px-4 py-2 text-sm"
        icon={<FiShare2 className="h-4 w-4" />}
      >
        Condividi
      </Button>
      {canAddToCalendar && (
        <Button
          onClick={() => setOpenPanel('calendar')}
          variant="secondary"
          className="px-4 py-2 text-sm"
          icon={<FiCalendar className="h-4 w-4" />}
        >
          Aggiungi al calendario
        </Button>
      )}

      <Modal open={openPanel === 'share'} onClose={close} title="Condividi evento">
        <div className="space-y-3">
          <p className="text-sm text-[var(--ink-soft)]">{shareText}</p>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${shareText}\n${eventUrl}`)}`}
            target="_blank"
            rel="noreferrer"
            className={optionClass}
          >
            <FaWhatsapp className="h-4 w-4 shrink-0" />
            WhatsApp
          </a>
          <Button onClick={() => void copyLink()} variant="secondary" className="w-full px-4 py-3 text-sm" icon={<FiCopy className="h-4 w-4" />}>
            Copia link
          </Button>
          {canUseSystemShare && (
            <Button
              onClick={() => void systemShare()}
              variant="secondary"
              className="w-full px-4 py-3 text-sm"
              icon={<FiMoreHorizontal className="h-4 w-4" />}
            >
              Altre app
            </Button>
          )}
        </div>
      </Modal>

      <Modal open={openPanel === 'calendar'} onClose={close} title="Aggiungi al calendario">
        <div className="space-y-3">
          <p className="text-sm text-[var(--ink-soft)]">
            {shareText}
            {!event.scheduledAt && ' · Orario da confermare: verrà aggiunto come evento di tutto il giorno.'}
          </p>
          <a href={buildGoogleCalendarUrl(event, eventUrl)} target="_blank" rel="noreferrer" className={optionClass}>
            <FiCalendar className="h-4 w-4 shrink-0" />
            Google Calendar
          </a>
          <a href={`/api/calendar?id=${event.id}`} className={optionClass}>
            <FiDownload className="h-4 w-4 shrink-0" />
            Apple, Outlook e altri (.ics)
          </a>
        </div>
      </Modal>
    </>
  )
}
