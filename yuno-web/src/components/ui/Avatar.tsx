import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface AvatarProps {
  src?: string
  fallback?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  status?: 'online' | 'offline' | 'away' | 'busy'
  blur?: boolean
  className?: string
}

const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ src, fallback, size = 'md', status, blur = false, className }, ref) => {
    const sizes = {
      sm: 'w-8 h-8 text-sm',
      md: 'w-10 h-10 text-base',
      lg: 'w-12 h-12 text-lg',
      xl: 'w-16 h-16 text-xl'
    }

    const statusColors = {
      online: 'bg-green-500',
      offline: 'bg-gray-400',
      away: 'bg-yellow-500',
      busy: 'bg-red-500'
    }

    return (
      <div ref={ref} className={cn('relative inline-block', className)}>
        <div
          className={cn(
            'rounded-full flex items-center justify-center overflow-hidden',
            sizes[size],
            blur && 'filter blur-sm',
            src ? 'bg-gray-200' : 'bg-gradient-to-br from-blue-500 to-purple-600'
          )}
        >
          {src ? (
            <img
              src={src}
              alt="Avatar"
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="font-semibold text-white">
              {fallback || '👤'}
            </span>
          )}
        </div>
        
        {status && (
          <div
            className={cn(
              'absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white',
              statusColors[status]
            )}
          />
        )}
      </div>
    )
  }
)

Avatar.displayName = 'Avatar'

export { Avatar }
