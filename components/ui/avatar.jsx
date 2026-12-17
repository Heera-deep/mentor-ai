import { Avatar as AvatarPrimitive } from 'radix-ui';
import { cn } from '@/utils/cn';

export function Avatar({ className, src, alt = 'User', fallback = 'U' }) {
  return (
    <AvatarPrimitive.Root
      className={cn(
        'relative flex h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[var(--border-subtle)] bg-teal-500/15',
        className
      )}
    >
      {src ? (
        <AvatarPrimitive.Image
          src={src}
          alt={alt}
          className="aspect-square h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : null}
      <AvatarPrimitive.Fallback
        delayMs={src ? 300 : 0}
        className="flex h-full w-full items-center justify-center text-xs font-semibold text-teal-600 dark:text-teal-300"
      >
        {fallback}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}