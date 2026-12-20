'use client'

import { useId, type ComponentProps, type CSSProperties } from 'react'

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
  /** Name of a picture's radio: (2, 3, 'mép mái') => 'Ảnh 2 trên 3: mép mái'. */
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
  pickLabel = (n, total, name) => `Ảnh ${n} trên ${total}${name ? `: ${name}` : ''}`,
  className,
  style,
  ...props
}: HoverGalleryProps) {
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
          aria-label={pickLabel(index + 1, shown.length, image.name)}
          defaultChecked={index === 0}
        />
      ))}
      {shown.map(({ name: _name, alt, ...image }, index) => (
        <img key={index} alt={alt} {...image} />
      ))}
    </div>
  )
}
