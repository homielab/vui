import { useId, type ComponentProps, type ReactNode } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface Segment {
  /** What this part is: 'Đang làm'. */
  name: string
  /** Its size next to the others. 0 or less leaves it out of the bar. */
  value: number
  /** neutral (default), info, success, accent (warning), danger, primary. */
  tone?: 'neutral' | 'primary' | 'info' | 'success' | 'accent' | 'danger'
}

export interface SegmentBarProps extends Omit<
  ComponentProps<'div'>,
  'children'
> {
  /** What the parts make up together: 'Việc tháng này'. Shown over the bar. */
  label: ReactNode
  segments: readonly Segment[]
  /** How a value is written. Default: as it is. */
  format?: (value: number) => ReactNode
  /** Keeps the names and values for screen readers only, when the page already says them beside the bar. */
  hideLegend?: boolean
  hideLabel?: boolean
}

/** One bar in parts that differ by state: how many are waiting, under way, done. The names and values stand under it, so it never relies on colour. */
export function SegmentBar({
  label,
  segments,
  format = String,
  hideLegend = false,
  hideLabel = false,
  className,
  ...props
}: SegmentBarProps) {
  const id = useId()
  const tone = (one: Segment) => (one.tone === 'neutral' ? undefined : one.tone)
  return (
    <div className={cx('vui-segment-bar', className)} {...props}>
      <div
        id={id}
        className={hideLabel ? 'vui-sr-only' : 'vui-segment-bar-label'}>
        {label}
      </div>
      <div className='vui-segment-bar-track' aria-hidden='true'>
        {segments.map(
          (one, i) =>
            one.value > 0 && (
              <span
                key={i}
                className='vui-segment-bar-part'
                data-tone={tone(one)}
                title={one.name}
                style={{ flexGrow: one.value }}
              />
            )
        )}
      </div>
      <ul
        aria-labelledby={id}
        className={hideLegend ? 'vui-sr-only' : 'vui-segment-bar-legend'}>
        {segments.map((one, i) => (
          <li key={i} data-tone={tone(one)}>
            {one.name} <strong>{format(one.value)}</strong>
          </li>
        ))}
      </ul>
    </div>
  )
}
