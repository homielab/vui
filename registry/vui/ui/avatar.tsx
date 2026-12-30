'use client'

import { Children, useCallback, useState, type ComponentProps, type ReactNode } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { avatarText } from '@/registry/vui/lib/messages'
import { chuDau } from '@/registry/vui/lib/vi'
import { cx } from '@/registry/vui/lib/vui'

const HUES = ['son', 'cham', 'lua', 'sen', 'vang', 'bich', 'gach', 'ngoc', 'then'] as const
const PIXELS = { sm: 28, md: 40, lg: 64 } as const

/**
 * Initials for a Vietnamese name. People are called by their given name,
 * which comes last: "Nguyễn Văn An" → "A". With two letters, the family
 * name joins it: "NA". The same function as `chuDau` of `lib/vi`.
 */
export const initials = chuDau

/** The same name always gets the same hue. */
export function hueFor(name: string) {
  let h = 0
  for (const c of name) h = (h * 31 + c.codePointAt(0)!) >>> 0
  return HUES[h % HUES.length]
}

export interface AvatarProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** The person's full name: used for initials, colour and the alt text. */
  name: string
  /** A photo; if it fails to load, the initials show instead. */
  src?: string
  /** In place of the initials: an icon or an emoji, for a team, a bot or a place. `name` still names it and picks the hue. */
  icon?: ReactNode
  size?: keyof typeof PIXELS
  letters?: 1 | 2
  /** Hidden from screen readers when the name is already written beside it. */
  decorative?: boolean
  /** `loading` of the photo. Default 'lazy'. */
  loading?: 'lazy' | 'eager'
}

export function Avatar({ name, src, icon, size = 'md', letters = 1, decorative, loading = 'lazy', className, ...props }: AvatarProps) {
  const [failed, setFailed] = useState<string>()
  const photo = src && failed !== src
  const px = PIXELS[size]
  // A server-rendered photo can fail before React hydrates and listens for onError
  const checkLoaded = useCallback(
    (img: HTMLImageElement | null) => {
      if (img?.complete && img.naturalWidth === 0) setFailed(src)
    },
    [src],
  )
  return (
    <span
      className={cx('vui-avatar', className)}
      data-size={size === 'md' ? undefined : size}
      data-hue={photo ? undefined : hueFor(name)}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative ? true : undefined}
      {...props}>
      {photo ? <img ref={checkLoaded} src={src} alt='' width={px} height={px} loading={loading} decoding='async' onError={() => setFailed(src)} /> : (icon ?? initials(name, letters))}
    </span>
  )
}

export interface AvatarGroupProps extends ComponentProps<'span'> {
  /** Shows "+N" for the rest. */
  max?: number
  /** One size for the whole row, the "+N" included; it wins over the size of an avatar inside. */
  size?: keyof typeof PIXELS
  /** Screen-reader text for the "+N", e.g. 'và 3 người khác' ('and 3 others' in English), the default. */
  moreLabel?: (n: number) => string
}

export function AvatarGroup({ max = 4, size, moreLabel, children, className, ...props }: AvatarGroupProps) {
  const words = avatarText[useVuiLocale() ?? 'vi']
  const all = Children.toArray(children)
  const shown = all.slice(0, Math.max(0, max))
  const rest = all.length - shown.length
  return (
    <span className={cx('vui-avatar-group', className)} data-size={size} {...props}>
      {shown}
      {rest > 0 && (
        <span className='vui-avatar' data-more role='img' aria-label={(moreLabel ?? words.more)(rest)}>
          +{rest}
        </span>
      )}
    </span>
  )
}
