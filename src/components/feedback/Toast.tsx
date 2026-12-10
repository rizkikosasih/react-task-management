import { AlertCircle, CheckCircle2, X } from 'lucide-react'
import { clsx } from 'clsx'

export interface ToastProps {
  type?: 'success' | 'error'
  message: string
  onClose?: () => void
}

export function Toast({ type = 'success', message, onClose }: ToastProps) {
  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={clsx(
        'flex items-center gap-3 p-4 rounded-lg border text-sm shadow-sm transition-all',
        type === 'success'
          ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-800'
          : 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/70 dark:text-rose-200 dark:border-rose-800'
      )}
    >
      {type === 'success' ? (
        <CheckCircle2
          className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0"
          aria-hidden="true"
        />
      ) : (
        <AlertCircle
          className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0"
          aria-hidden="true"
        />
      )}
      <span className="flex-1 font-medium">{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pesan"
          className="text-foreground-muted hover:text-foreground transition-colors p-0.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
