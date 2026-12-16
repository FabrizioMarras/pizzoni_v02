'use client'

import { FiCopy, FiMoreHorizontal } from 'react-icons/fi'
import { FaWhatsapp } from 'react-icons/fa'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import { useToast } from '@/components/ui/ToastProvider'
import { buttonBaseClass, buttonVariantClass, cx } from '@/components/ui/button-style'

export interface ShareTarget {
  heading: string
  text: string
  path: string
}

interface ShareModalProps {
  target: ShareTarget | null
  onClose: () => void
}

export default function ShareModal({ target, onClose }: ShareModalProps) {
  const toast = useToast()

  // Opened only by a click, so from here on we are always in the browser.
  if (!target) return null

  const url = `${window.location.origin}${target.path}`

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url)
      toast.success('Link copiato.')
      onClose()
    } catch {
      toast.error('Impossibile copiare il link.')
    }
  }

  const systemShare = async () => {
    try {
      await navigator.share({ text: target.text, url })
      onClose()
    } catch (error) {
      // AbortError means the user closed the share sheet: not a failure.
      if (error instanceof DOMException && error.name === 'AbortError') return
      toast.error('Condivisione non riuscita.')
    }
  }

  return (
    <Modal open onClose={onClose} title={target.heading}>
      <div className="space-y-3">
        <p className="text-sm text-[var(--ink-soft)]">{target.text}</p>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${target.text}\n${url}`)}`}
          target="_blank"
          rel="noreferrer"
          className={cx(buttonBaseClass, buttonVariantClass.secondary, 'w-full px-4 py-3 text-sm')}
        >
          <FaWhatsapp className="h-4 w-4 shrink-0" />
          WhatsApp
        </a>
        <Button onClick={() => void copyLink()} variant="secondary" className="w-full px-4 py-3 text-sm" icon={<FiCopy className="h-4 w-4" />}>
          Copia link
        </Button>
        {typeof navigator.share === 'function' && (
          <Button onClick={() => void systemShare()} variant="secondary" className="w-full px-4 py-3 text-sm" icon={<FiMoreHorizontal className="h-4 w-4" />}>
            Altre app
          </Button>
        )}
      </div>
    </Modal>
  )
}
