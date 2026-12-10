import { ReactNode, useId, useRef, type RefObject } from 'react'
import { X } from 'lucide-react'
import { useFocusTrap } from '@/hooks/useFocusTrap'

export interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: ReactNode
  triggerRef?: RefObject<HTMLElement | null>
}

export function Modal({ isOpen, onClose, title, children, triggerRef }: ModalProps) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDivElement | null>(null)

  useFocusTrap(isOpen, dialogRef, onClose, triggerRef)

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative w-full max-w-lg bg-surface rounded-t-2xl sm:rounded-xl shadow-xl border-t sm:border border-border z-10 max-h-[85dvh] sm:max-h-[90vh] flex flex-col overflow-hidden transform transition-all animate-in slide-in-from-bottom sm:slide-in-from-bottom-0 sm:fade-in sm:zoom-in-95 focus:outline-none"
      >
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center bg-surface-subtle border-b border-border-subtle shrink-0">
          <div className="w-10 h-1 bg-border rounded-full" />
        </div>
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface-subtle shrink-0">
          <h3 id={titleId} className="font-semibold text-foreground text-lg">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="text-foreground-muted hover:text-foreground transition-colors p-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto text-foreground flex-1">{children}</div>
      </div>
    </div>
  )
}
