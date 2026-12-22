'use client'

import { useId, type ComponentProps, type CSSProperties } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { hoverGalleryText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'

export interface HoverGalleryImage extends Omit<ComponentProps<'img'>, 'alt'> {
  src: string
  /** What the picture shows. */
  alt: string
  /** A few words for its radio, after "Ảnh 2 trên 3": 'mép mái'. */
  name?: string
}

export interface HoverGalleryProps extends Omit<ComponentProps<'div'>, 'children' | 'aria-label'> {
  /** What the pictures are of: 'Ảnh đình Bảng'. */
  label: string
  /** Two to six pictures; the first shows until another is chosen. */
  images: HoverGalleryImage[]
  /** Frame ratio, e.g. '16 / 9'. Default '4 / 3'. */
  ratio?: string
  /** Name of a picture's radio: (2, 3, 'mép mái') => 'Ảnh 2 trên 3: mép mái', the default ('Picture 2 of 3: …' in English). */
  pickLabel?: (n: number, total: number, name?: string) => string
}

/**
 * One frame, several pictures: the picture follows the pointer across the frame.
 * Each picture has a radio, so a tap or the arrow keys choose one too.
 */
export function HoverGallery({
  label,
  images,
  ratio,
  pickLabel,
  className,
  style,
  ...props
}: HoverGalleryProps) {
  const words = hoverGalleryText[useVuiLocale() ?? 'vi']
  const group = useId()
  const shown = images.slice(0, 6)
  return (
    <div
      role='radiogroup'
      aria-label={label}
      className={cx('vui-hover-gallery', className)}
      style={ratio ? ({ '--vui-hover-gallery-ratio': ratio, ...style } as CSSProperties) : style}
      {...props}>
      {shown.map((image, index) => (
        <input
          key={index}
          className='vui-hover-gallery-pick'
          type='radio'
          name={group}
          aria-label={(pickLabel ?? words.pick)(index + 1, shown.length, image.name)}
          defaultChecked={index === 0}
        />
      ))}
      {shown.map(({ name: _name, alt, ...image }, index) => (
        <img key={index} alt={alt} {...image} />
      ))}
    </div>
  )
}
