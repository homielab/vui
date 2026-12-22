'use client'

import {
  Children,
  createContext,
  Fragment,
  isValidElement,
  useContext,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement
} from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { resizableText } from '@/registry/vui/lib/messages'
import { cx } from '@/registry/vui/lib/vui'

export type ResizableLabels = Partial<(typeof resizableText)['vi']>

interface Limits {
  min: number
  max: number
  collapsible: boolean
}

/** How a size below the minimum is settled: a drag snaps at half way, a key steps to the minimum and then folds, a jump folds at once. */
type Mode = 'drag' | 'step' | 'jump'

function fit(value: number, current: number, { min, max, collapsible }: Limits, mode: Mode) {
  if (value >= min) return Math.min(value, max)
  if (!collapsible) return min
  if (mode === 'jump') return 0
  if (mode === 'drag') return value < min / 2 ? 0 : min
  if (value > current) return min
  return current > min ? min : 0
}

const allowed = (value: number, { min, max, collapsible }: Limits) =>
  (value >= min - 0.001 && value <= max + 0.001) || (collapsible && value === 0)

/**
 * The sizes after the handle behind panel `index` moves by `delta` (in percent of the group; positive grows
 * the panel before the handle). Only the two panels beside the handle change, each within its limits;
 * when no size suits both, the sizes come back unchanged.
 */
export function resizePanels(sizes: number[], limits: Limits[], index: number, delta: number, mode: Mode = 'drag') {
  const total = sizes[index] + sizes[index + 1]
  const [a, b] = [limits[index], limits[index + 1]]
  const wanted = fit(sizes[index] + delta, sizes[index], a, mode)
  const fits = (before: number) => allowed(before, a) && allowed(total - before, b)
  let before = total - fit(total - wanted, sizes[index + 1], b, mode)
  if (!fits(before)) {
    // The two panels' limits clash (a fold one side's max forbids): the size both accept nearest to the one asked for
    const edges = [a.min, a.max, total - b.min, total - b.max, ...(a.collapsible ? [0] : []), ...(b.collapsible ? [total] : [])]
    const nearest = edges.filter(fits).sort((x, y) => Math.abs(x - wanted) - Math.abs(y - wanted))[0]
    if (nearest === undefined) return sizes
    before = nearest
  }
  const after = total - before
  if (before === sizes[index]) return sizes
  const next = sizes.slice()
  next[index] = before
  next[index + 1] = after
  return next
}

const PanelContext = createContext<{ id: string; size: number } | null>(null)

export interface ResizablePanelProps extends ComponentProps<'div'> {
  /** Its share of the group at first, in percent. Panels without one share what is left. */
  defaultSize?: number
  /** The smallest share it can be given, in percent. */
  min?: number
  /** The largest share it can be given, in percent. */
  max?: number
  /** It can fold away to nothing: by dragging past half its minimum, by Enter on the handle, or by Home / End. */
  collapsible?: boolean
  /** What the panel holds, for the name of its handle: "Đổi cỡ khung: Danh sách". */
  label?: string
}

/** One pane. Must be a direct child of Resizable, which reads its sizes from the props. */
export function ResizablePanel({ defaultSize, min, max, collapsible, label, className, style, ...props }: ResizablePanelProps) {
  const panel = useContext(PanelContext)
  const size = panel?.size ?? defaultSize ?? 1
  return (
    <div
      id={panel?.id}
      className={cx('vui-resizable-panel', className)}
      data-collapsed={size === 0 ? '' : undefined}
      style={{ flexGrow: size, ...style }}
      {...props}
    />
  )
}

export interface ResizableProps extends ComponentProps<'div'> {
  /** horizontal: panels side by side; vertical: stacked. */
  orientation?: 'horizontal' | 'vertical'
  /** How far one press of an arrow key moves a handle, in percent. */
  step?: number
  /** Called with the share of every panel, in percent, each time one changes; save them and pass them back as defaultSize. */
  onSizesChange?: (sizes: number[]) => void
  /** Language of the handles' names. Left out: the VuiProvider's, else 'vi'. */
  locale?: 'vi' | 'en'
  /** Your own words for the handles. */
  labels?: ResizableLabels
}

/**
 * Panes that share a row or a column, with a handle between each two. A handle is a focusable separator:
 * drag it with the mouse or a finger; arrow keys move it one step, Home and End to the smallest and largest
 * size of the panel before it, Enter folds a collapsible panel and brings it back; a double click restores
 * the sizes it started with. Its children are ResizablePanels; give the group a height when it is vertical.
 */
export function Resizable({
  orientation = 'horizontal',
  step = 5,
  onSizesChange,
  locale,
  labels,
  className,
  children,
  ...props
}: ResizableProps) {
  const baseId = useId()
  const provided = useVuiLocale()
  const words = { ...resizableText[locale ?? provided ?? 'vi'], ...labels }
  const panels = Children.toArray(children).filter(isValidElement) as ReactElement<ResizablePanelProps>[]
  const limits: Limits[] = panels.map(({ props: panel }) => ({
    min: panel.min ?? 10,
    max: panel.max ?? 100,
    collapsible: panel.collapsible ?? false
  }))

  const initial = () => {
    const given = panels.map((panel) => panel.props.defaultSize)
    const free = given.filter((size) => size === undefined).length
    const left = Math.max(0, 100 - given.reduce<number>((sum, size) => sum + (size ?? 0), 0))
    return given.map((size) => size ?? left / free)
  }
  const [state, setState] = useState(initial)
  // Panels added or removed: start again from their default sizes
  const sizes = state.length === panels.length ? state : initial()
  if (sizes !== state) setState(sizes)

  const [dragging, setDragging] = useState<number | null>(null)
  const drag = useRef<{ index: number; from: number; sizes: number[]; perPixel: number } | null>(null)
  /** The size a folded panel had before, to bring it back with Enter */
  const unfolded = useRef<Record<number, number>>({})

  const horizontal = orientation === 'horizontal'

  function commit(next: number[]) {
    if (next === sizes) return
    setState(next)
    onSizesChange?.(next)
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>, index: number) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const handle = event.currentTarget
    const group = handle.parentElement!
    // The room the two panels share is what their flex-grow divides: their boxes without padding and border
    let room = 0
    for (const panel of [handle.previousElementSibling, handle.nextElementSibling]) {
      if (!panel) continue
      const box = panel.getBoundingClientRect()
      const style = getComputedStyle(panel)
      const edges = horizontal
        ? [style.paddingLeft, style.paddingRight, style.borderLeftWidth, style.borderRightWidth]
        : [style.paddingTop, style.paddingBottom, style.borderTopWidth, style.borderBottomWidth]
      room += (horizontal ? box.width : box.height) - edges.reduce((sum, edge) => sum + (parseFloat(edge) || 0), 0)
    }
    if (room <= 0) return
    // Sizes are logical: in a right-to-left row the first panel is on the right
    const sign = horizontal && getComputedStyle(group).direction === 'rtl' ? -1 : 1
    const share = sizes[index] + sizes[index + 1]
    drag.current = { index, from: horizontal ? event.clientX : event.clientY, sizes, perPixel: (sign * share) / room }
    handle.setPointerCapture?.(event.pointerId)
    handle.focus()
    setDragging(index)
    // No text selection while dragging
    event.preventDefault()
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>, index: number) {
    const start = drag.current
    if (!start || start.index !== index) return
    const moved = (horizontal ? event.clientX : event.clientY) - start.from
    commit(resizePanels(start.sizes, limits, index, moved * start.perPixel, 'drag'))
  }

  function endDrag() {
    drag.current = null
    setDragging(null)
  }

  function toggle(index: number) {
    // Enter folds the panel before the handle, or the one after it when only that one can fold
    const target = limits[index].collapsible ? index : limits[index + 1].collapsible ? index + 1 : -1
    if (target < 0) return
    const away = target === index ? -1 : 1
    if (sizes[target] > 0) {
      unfolded.current[target] = sizes[target]
      commit(resizePanels(sizes, limits, index, away * 100, 'jump'))
    } else {
      commit(resizePanels(sizes, limits, index, -away * (unfolded.current[target] ?? limits[target].min), 'step'))
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>, index: number) {
    const rtl = horizontal && getComputedStyle(event.currentTarget).direction === 'rtl'
    const grow = horizontal ? (rtl ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown'
    const shrink = horizontal ? (rtl ? 'ArrowRight' : 'ArrowLeft') : 'ArrowUp'
    let next: number[] | undefined
    if (event.key === grow) next = resizePanels(sizes, limits, index, step, 'step')
    else if (event.key === shrink) next = resizePanels(sizes, limits, index, -step, 'step')
    else if (event.key === 'Home') next = resizePanels(sizes, limits, index, -100, 'jump')
    else if (event.key === 'End') next = resizePanels(sizes, limits, index, 100, 'jump')
    else if (event.key === 'Enter') toggle(index)
    else return
    event.preventDefault()
    if (next) commit(next)
  }

  return (
    <div
      className={cx('vui-resizable', className)}
      data-orientation={orientation}
      data-dragging={dragging === null ? undefined : ''}
      {...props}>
      {panels.map((panel, index) => {
        const id = `${baseId}-${index}`
        const last = index === panels.length - 1
        const pair = last ? 0 : sizes[index] + sizes[index + 1]
        const smallest = (limit: Limits) => (limit.collapsible ? 0 : limit.min)
        return (
          <Fragment key={panel.key ?? index}>
            <PanelContext.Provider value={{ id, size: sizes[index] }}>{panel}</PanelContext.Provider>
            {!last && (
              <div
                className='vui-resizable-handle'
                role='separator'
                tabIndex={0}
                aria-orientation={horizontal ? 'vertical' : 'horizontal'}
                aria-controls={id}
                aria-label={
                  panel.props.label
                    ? `${words.resize}: ${panel.props.label}`
                    : panels.length > 2
                      ? `${words.resize} ${index + 1}`
                      : words.resize
                }
                aria-valuenow={Math.round(sizes[index])}
                aria-valuemin={Math.round(Math.max(smallest(limits[index]), pair - limits[index + 1].max))}
                aria-valuemax={Math.round(Math.min(limits[index].max, pair - smallest(limits[index + 1])))}
                data-dragging={dragging === index ? '' : undefined}
                onPointerDown={(event) => onPointerDown(event, index)}
                onPointerMove={(event) => onPointerMove(event, index)}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onLostPointerCapture={endDrag}
                onKeyDown={(event) => onKeyDown(event, index)}
                onDoubleClick={() => commit(initial())}
              />
            )}
          </Fragment>
        )
      })}
    </div>
  )
}
