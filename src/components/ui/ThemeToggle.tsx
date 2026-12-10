import { Sun, Moon, Monitor } from 'lucide-react'
import { useThemeStore, ThemeMode } from '@/stores/themeStore'

export function ThemeToggle() {
  const { theme, setTheme } = useThemeStore()

  const options: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
    { value: 'light', label: 'Terang', icon: Sun },
    { value: 'dark', label: 'Gelap', icon: Moon },
    { value: 'system', label: 'Sistem', icon: Monitor },
  ]

  return (
    <div
      role="group"
      aria-label="Pilihan tema tampilan"
      className="flex items-center rounded-lg border border-border bg-surface-subtle p-0.5 shrink-0"
    >
      {options.map(({ value, label, icon: Icon }) => {
        const isActive = theme === value
        return (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            aria-pressed={isActive}
            aria-label={`Mode tampilan ${label}`}
            className={`flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              isActive
                ? 'bg-surface text-foreground shadow-2xs font-semibold'
                : 'text-foreground-muted hover:text-foreground'
            }`}
            title={`Mode tampilan ${label}`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline whitespace-nowrap">{label}</span>
          </button>
        )
      })}
    </div>
  )
}
