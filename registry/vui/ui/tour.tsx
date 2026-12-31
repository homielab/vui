'use client'

import { Popover as BasePopover } from '@base-ui/react/popover'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { tourText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'
import { Button } from '@/registry/vui/ui/button'

export interface TourStep {
  /** What the step is about: a CSS selector or a function. Not on the page, or left out: the step stands in the middle. */
  target?: string | (() => Element | null)
  title: ReactNode
  children?: ReactNode
  side?: 'top' | 'bottom' | 'left' | 'right'
}

export interface TourProps {
  steps: TourStep[]
  open: boolean
  /** Called with false when the person finishes, skips, or presses Esc. */
  onOpenChange: (open: boolean) => void
  /** Only after the last step, not when skipped. */
  onFinish?: () => void
  /** Words of the buttons and the count. */
  labels?: {
    next?: string
    previous?: string
    skip?: string
    finish?: string
    step?: (n: number, total: number) => string
  }
  className?: string
}

const find = ({ target }: TourStep) =>
  typeof target === 'string'
    ? document.querySelector(target)
    : (target?.() ?? null)
const middle = {
  getBoundingClientRect: () =>
    new DOMRect(window.innerWidth / 2, window.innerHeight / 2 - 80, 0, 0)
}

/**
 * Shows a new person around: each step lights one part of the page and says what it is for. Start it when they ask,
 * or once, never on every visit; five steps at most. A press outside does nothing, so a step is not lost by accident.
 */
export function Tour({ open, ...props }: TourProps) {
  // Mounted anew each time it opens, so it starts at the first step
  return open ? <TourSteps {...props} /> : null
}

function TourSteps({
  steps,
  onOpenChange,
  onFinish,
  labels,
  className
}: Omit<TourProps, 'open'>) {
  const words = { ...tourText[useVuiLocale() ?? 'vi'], ...labels }
  const [at, setAt] = useState(0)
  // The portal puts the light on the page after the first effect has run: the state runs it again
  const light = useRef<HTMLDivElement | null>(null)
  const [ready, setReady] = useState(false)
  const next = useRef<HTMLButtonElement>(null)
  const index = Math.min(at, steps.length - 1)
  const step = steps[index] as TourStep | undefined

  // The lit part follows the page as it scrolls or changes size
  useEffect(() => {
    const box = light.current
    if (!box) return
    const el = step && find(step)
    if (!el) {
      box.style.cssText = ''
      return
    }
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({
      block: 'center',
      inline: 'nearest',
      behavior: calm ? 'auto' : 'smooth'
    })
    const place = () => {
      const { top, left, width, height } = el.getBoundingClientRect()
      box.style.cssText = `top:${top - 6}px;left:${left - 6}px;width:${width + 12}px;height:${height + 12}px`
    }
    place()
    const watcher = new ResizeObserver(place)
    watcher.observe(el)
    window.addEventListener('scroll', place, { capture: true, passive: true })
    window.addEventListener('resize', place)
    return () => {
      watcher.disconnect()
      window.removeEventListener('scroll', place, { capture: true })
      window.removeEventListener('resize', place)
    }
  }, [step, ready])

  if (!step) return null
  const last = index === steps.length - 1
  return (
    <BasePopover.Root
      open
      modal
      onOpenChange={(open, details) => {
        if (!open && details.reason === 'escape-key') onOpenChange(false)
      }}>
      <BasePopover.Portal>
        <div className='vui-tour-shade' aria-hidden='true'>
          <div
            ref={(el) => {
              light.current = el
              setReady(!!el)
            }}
            className='vui-tour-light'
          />
        </div>
        {/* A new popup for each step, so its title is read out and focus is on "next" */}
        <BasePopover.Positioner
          key={index}
          className='vui-positioner'
          anchor={() => find(step) ?? middle}
          side={step.side ?? 'bottom'}
          sideOffset={14}
          collisionPadding={12}>
          <BasePopover.Popup
            className={cx('vui-popover vui-tour', className)}
            initialFocus={next}>
            <BasePopover.Title render={<p />} className='vui-popover-title'>
              {step.title}
            </BasePopover.Title>
            {step.children && (
              <BasePopover.Description
                render={<div />}
                className='vui-popover-text'>
                {step.children}
              </BasePopover.Description>
            )}
            <div className='vui-tour-foot'>
              <span className='vui-tour-count'>
                {words.step(index + 1, steps.length)}
              </span>
              {!last && (
                <Button
                  variant='quiet'
                  size='sm'
                  onClick={() => onOpenChange(false)}>
                  {words.skip}
                </Button>
              )}
              {index > 0 && (
                <Button
                  variant='secondary'
                  size='sm'
                  onClick={() => setAt(index - 1)}>
                  {words.previous}
                </Button>
              )}
              <Button
                ref={next}
                size='sm'
                onClick={() => {
                  if (!last) return setAt(index + 1)
                  onFinish?.()
                  onOpenChange(false)
                }}>
                {last ? words.finish : words.next}
              </Button>
            </div>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  )
}
