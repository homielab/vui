import { useId, type ComponentProps, type CSSProperties, type ReactNode } from 'react'

import { buttonProps } from '@/registry/vui/lib/vui'
import { Lotus } from '@/registry/vui/ui/lotus'
import { Motif, type MotifName } from '@/registry/vui/ui/motif'

export interface HeroAction {
  label: ReactNode
  href: string
}

export interface HeroProps extends Omit<ComponentProps<'section'>, 'title'> {
  title?: ReactNode
  description?: ReactNode
  /** The one primary button of the screen. */
  primary?: HeroAction
  secondary?: HeroAction
  /** A quiet motif tiled behind the words. Needs @homielab/vui/patterns.css. */
  motif?: MotifName
  /** Shown in place of the lotus, e.g. a photo cut with vui-mask. One accent: not both. */
  media?: ReactNode
  /** 1 at the top of a page (the default), 2 lower down. */
  headingLevel?: 1 | 2
}

/** The opening of a landing page: a title, a line of text, one primary and one secondary button, and the lotus. */
export function Hero({
  title = 'Cây có cội, nước có nguồn',
  description = 'Ghi lại mười bốn đời họ Vạn, từ cụ tổ ở làng ven sông Đáy tới các cháu sinh năm nay, để con cháu biết mình từ đâu tới.',
  primary = { label: 'Bắt đầu ghi gia phả', href: '#' },
  secondary = { label: 'Xem cây mẫu', href: '#' },
  motif,
  media,
  headingLevel = 1,
  style,
  children,
  ...props
}: HeroProps) {
  const Heading = `h${headingLevel}` as const
  const titleId = useId()
  return (
    <section
      aria-labelledby={titleId}
      style={
        {
          position: 'relative',
          overflow: 'hidden',
          boxSizing: 'border-box',
          inlineSize: '100%',
          padding: 'var(--vui-space-7) var(--vui-space-5)',
          border: '1px solid var(--vui-color-border-default)',
          borderRadius: 'var(--vui-mai-radius-lg)',
          background: 'var(--vui-color-bg-raised)',
          '--vui-lotus-ground': 'var(--vui-color-bg-raised)',
          ...style
        } as CSSProperties
      }
      {...props}>
      {motif && <Motif name={motif} style={{ position: 'absolute', inset: 0 }} />}
      <div style={{ position: 'relative', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--vui-space-6)' }}>
        <div style={{ flex: '1 1 20rem', display: 'grid', justifyItems: 'start', gap: 'var(--vui-space-4)' }}>
          <Heading
            id={titleId}
            style={{
              margin: 0,
              fontFamily: 'var(--vui-font-family-display)',
              fontSize: 'var(--vui-font-size-display)',
              lineHeight: 'var(--vui-font-line-height-tight)',
              textWrap: 'balance'
            }}>
            {title}
          </Heading>
          <p style={{ margin: 0, maxInlineSize: '34rem', fontSize: 'var(--vui-font-size-body-lg)', color: 'var(--vui-color-text-muted)' }}>{description}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--vui-space-3)' }}>
            <a {...buttonProps({ variant: 'primary', size: 'lg' })} href={primary.href}>
              {primary.label}
            </a>
            {secondary && (
              <a {...buttonProps({ variant: 'secondary', size: 'lg' })} href={secondary.href}>
                {secondary.label}
              </a>
            )}
          </div>
          {children}
        </div>
        <div style={{ flex: '0 1 300px', minInlineSize: 160, marginInline: 'auto calc(var(--vui-space-6) * -1)' }}>{media ?? <Lotus style={{ display: 'block' }} />}</div>
      </div>
    </section>
  )
}
