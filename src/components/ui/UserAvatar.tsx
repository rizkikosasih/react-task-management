import { useState } from 'react'
import { User as UserIcon } from 'lucide-react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export interface UserAvatarProps {
  name?: string | null
  avatarUrl?: string | null
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function UserAvatar({ name, avatarUrl, size = 'md', className }: UserAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  const sizeClasses = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-9 h-9 text-sm',
    lg: 'w-12 h-12 text-base',
  }

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  }

  const showImage = Boolean(avatarUrl && failedUrl !== avatarUrl)

  return (
    <div
      className={twMerge(
        clsx(
          'rounded-full bg-surface-subtle text-foreground flex items-center justify-center font-bold border border-border overflow-hidden shrink-0',
          sizeClasses[size],
          className
        )
      )}
    >
      {showImage ? (
        <img
          src={avatarUrl ?? undefined}
          alt={name ? `Avatar ${name}` : 'Avatar pengguna'}
          onError={() => setFailedUrl(avatarUrl ?? null)}
          className="w-full h-full object-cover"
        />
      ) : (
        <UserIcon className={iconSizes[size]} aria-hidden="true" />
      )}
    </div>
  )
}
