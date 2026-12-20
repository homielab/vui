'use client'

import { Children, useEffect, useRef, useState, useSyncExternalStore, type ComponentProps, type CSSProperties, type ReactNode } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface CarouselProps extends Omit<ComponentProps<'section'>, 'aria-label'> {
  /** What the slides are: 'Cảnh và vật'. Read with the word "carousel". */
  label: string
  /** Each child is one slide: a picture, a picture and a <CarouselCaption>, a card. */
  children: ReactNode
  /** Width of a slide. '80%' lets the next one peek in. Default '100%'. */
  slideSize?: string
  labels?: {
    previous?: string
    next?: string
    /** Name of the group of dots. */
    pick?: string
    /** Name of a slide: (2, 5) => '2 trên 5'. */
    slide?: (n: number, total: number) => string
    /** Name of a dot: (2) => 'Ảnh 2'. */
    dot?: (n: number) => string
  }
}

const arrow = (d: string) => (
  <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
    <path d={d} />
  </svg>
)

const subscribeNever = () => () => {}

/**
 * Slides in a row that scrolls sideways and snaps. It never moves by itself: people swipe, scroll,
 * press the arrow keys on the row, or use the previous / next buttons and the dots.
 */
export function Carousel({ label, children, slideSize, labels = {}, className, style, ...props }: CarouselProps) {
  const {
    previous = 'Ảnh trước',
    next = 'Ảnh sau',
    pick = 'Chọn ảnh',
    slide: slideLabel = (n, total) => `${n} trên ${total}`,
    dot: dotLabel = (n) => `Ảnh ${n}`
  } = labels
  const slides = Children.toArray(children)
  const total = slides.length
  const track = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState(0)
  // The buttons need the script, so they only show once it runs
  const ready = useSyncExternalStore(subscribeNever, () => true, () => false)

  useEffect(() => {
    const root = track.current
    if (!root) return
    const items = Array.from(root.children)
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setCurrent(items.indexOf(entry.target))
      },
      { root, threshold: 0.6 }
    )
    for (const item of items) observer.observe(item)
    return () => observer.disconnect()
  }, [total])

  const go = (index: number) => {
    if (index < 0 || index >= total) return
    track.current?.children[index]?.scrollIntoView({ block: 'nearest', inline: 'start' })
  }
  const step = (to: number, text: string, side: 'prev' | 'next') => (
    <button
      type='button'
      className={cx('vui-btn', `vui-carousel-${side}`)}
      data-variant='secondary'
      data-icon
      aria-label={text}
      aria-disabled={to < 0 || to >= total ? true : undefined}
      onClick={() => go(to)}>
      {arrow(side === 'prev' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7')}
    </button>
  )

  return (
    <section
      aria-roledescription='carousel'
      aria-label={label}
      className={cx('vui-carousel', className)}
      style={slideSize ? ({ '--vui-carousel-size': slideSize, ...style } as CSSProperties) : style}
      {...props}>
      <div ref={track} className='vui-carousel-track' tabIndex={0}>
        {slides.map((child, index) => (
          <div key={index} className='vui-carousel-slide' role='group' aria-roledescription='slide' aria-label={slideLabel(index + 1, total)}>
            {child}
          </div>
        ))}
      </div>
      {total > 1 ? (
        <div className='vui-carousel-controls' hidden={!ready}>
          {step(current - 1, previous, 'prev')}
          <div className='vui-carousel-dots' role='group' aria-label={pick}>
            {slides.map((_, index) => (
              <button
                key={index}
                type='button'
                className='vui-carousel-dot'
                aria-label={dotLabel(index + 1)}
                aria-current={index === current ? 'true' : undefined}
                onClick={() => go(index)}
              />
            ))}
          </div>
          {step(current + 1, next, 'next')}
        </div>
      ) : null}
    </section>
  )
}

export type CarouselCaptionProps = ComponentProps<'p'>

/** Words under a slide's picture: what it shows, and whose photo it is. */
export function CarouselCaption({ className, ...props }: CarouselCaptionProps) {
  return <p className={cx('vui-carousel-caption', className)} {...props} />
}
