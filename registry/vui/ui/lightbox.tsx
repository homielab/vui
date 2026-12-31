'use client'

import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { useState, type ComponentProps, type KeyboardEvent } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { lightboxText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  XIcon
} from '@/registry/vui/ui/icons'

export interface LightboxImage {
  src: string
  /** What the picture shows, for people who do not see it. */
  alt: string
  /** A smaller file for the thumbnail in an ImageGallery. */
  thumbnail?: string
  /** A line under the large picture. */
  caption?: string
}

export interface LightboxLabels {
  title?: string
  close?: string
  previous?: string
  next?: string
  open?: (alt: string) => string
  count?: (n: number, total: number) => string
}

export interface LightboxProps {
  images: LightboxImage[]
  /** The picture on show, or null when closed. */
  index: number | null
  onIndexChange: (index: number | null) => void
  labels?: LightboxLabels
}

/** Pictures one at a time over the whole window. ← → and the buttons move, Esc or a press beside the picture closes. */
export function Lightbox({
  images,
  index,
  onIndexChange,
  labels
}: LightboxProps) {
  const words = { ...lightboxText[useVuiLocale() ?? 'vi'], ...labels }
  // The last picture stays while the box fades away
  const [kept, setKept] = useState(0)
  if (index !== null && index !== kept) setKept(index)
  const at = Math.min(Math.max(index ?? kept, 0), images.length - 1)
  const image = images[at] as LightboxImage | undefined
  const many = images.length > 1
  const go = (by: number) =>
    onIndexChange((at + by + images.length) % images.length)

  function handleKeyDown(event: KeyboardEvent) {
    if (!many || event.altKey || event.ctrlKey || event.metaKey) return
    const back =
      getComputedStyle(event.currentTarget).direction === 'rtl'
        ? 'ArrowRight'
        : 'ArrowLeft'
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      go(event.key === back ? -1 : 1)
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      onIndexChange(event.key === 'Home' ? 0 : images.length - 1)
    }
  }

  return (
    <BaseDialog.Root
      open={index !== null && image !== undefined}
      onOpenChange={(open) => !open && onIndexChange(null)}>
      <BaseDialog.Portal>
        <BaseDialog.Popup
          className='vui-lightbox'
          data-theme='dark'
          onKeyDown={handleKeyDown}>
          <BaseDialog.Title className='vui-sr-only'>
            {words.title}
          </BaseDialog.Title>
          {image && (
            <figure
              // The empty room around the picture closes the box
              onClick={(event) =>
                event.target === event.currentTarget && onIndexChange(null)
              }>
              <img key={image.src} src={image.src} alt={image.alt} />
              {image.caption && <figcaption>{image.caption}</figcaption>}
            </figure>
          )}
          <span className='vui-lightbox-count' role='status'>
            {many && words.count(at + 1, images.length)}
          </span>
          {many && (
            <>
              <button
                type='button'
                className='vui-lightbox-button'
                data-side='start'
                aria-label={words.previous}
                onClick={() => go(-1)}>
                <ChevronLeftIcon />
              </button>
              <button
                type='button'
                className='vui-lightbox-button'
                data-side='end'
                aria-label={words.next}
                onClick={() => go(1)}>
                <ChevronRightIcon />
              </button>
            </>
          )}
          <BaseDialog.Close
            className='vui-lightbox-button'
            data-side='close'
            aria-label={words.close}>
            <XIcon />
          </BaseDialog.Close>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}

export interface ImageGalleryProps extends Omit<
  ComponentProps<'ul'>,
  'children'
> {
  images: LightboxImage[]
  labels?: LightboxLabels
}

/** Thumbnails that open in a Lightbox. */
export function ImageGallery({
  images,
  labels,
  className,
  ...props
}: ImageGalleryProps) {
  const words = { ...lightboxText[useVuiLocale() ?? 'vi'], ...labels }
  const [index, setIndex] = useState<number | null>(null)
  return (
    <>
      <ul className={cx('vui-image-gallery', className)} {...props}>
        {images.map((image, at) => (
          <li key={image.src}>
            <button
              type='button'
              aria-label={words.open(image.alt)}
              aria-haspopup='dialog'
              onClick={() => setIndex(at)}>
              <img src={image.thumbnail ?? image.src} alt='' loading='lazy' />
            </button>
          </li>
        ))}
      </ul>
      <Lightbox
        images={images}
        index={index}
        onIndexChange={setIndex}
        labels={labels}
      />
    </>
  )
}
