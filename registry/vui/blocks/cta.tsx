import { useId, type ComponentProps, type ReactNode } from 'react'

import { buttonProps } from '@/registry/vui/lib/vui'
import { Motif, type MotifName } from '@/registry/vui/ui/motif'

export interface CtaAction {
  label: ReactNode
  href: string
}

export interface CtaProps extends Omit<ComponentProps<'section'>, 'title'> {
  title?: ReactNode
  description?: ReactNode
  /** The page's main action, said once more at the end. */
  primary?: CtaAction
  secondary?: CtaAction
  /** The motif behind the band. Needs @homielab/vui/patterns.css. */
  motif?: MotifName
  headingLevel?: 2 | 3
}

/** A call to act near the end of a page: a short title, a line and the main button, on a band of motif. */
export function Cta({
  title = 'Bắt đầu cuốn gia phả của họ bạn',
  description = 'Miễn phí cho họ dưới 200 người. Không cần cài đặt, mời cả họ bằng một đường link.',
  primary = { label: 'Bắt đầu ghi gia phả', href: '#' },
  secondary = { label: 'Nói chuyện với chúng tôi', href: '#' },
  motif = 'mai-ngoi',
  headingLevel = 2,
  style,
  ...props
}: CtaProps) {
  const Heading = `h${headingLevel}` as const
  const titleId = useId()
  return (
    <section
      aria-labelledby={titleId}
      style={{
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
        inlineSize: '100%',
        padding: 'var(--vui-space-7) var(--vui-space-5)',
        borderRadius: 'var(--vui-mai-radius-lg)',
        background: 'var(--vui-color-primary-soft)',
        color: 'var(--vui-color-text-default)',
        textAlign: 'center',
        ...style
      }}
      {...props}>
      <Motif name={motif} style={{ position: 'absolute', inset: 0, color: 'var(--vui-color-primary-default)' }} />
      <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', justifyItems: 'center', gap: 'var(--vui-space-4)' }}>
        <Heading
          id={titleId}
          style={{
            margin: 0,
            fontFamily: 'var(--vui-font-family-display)',
            fontSize: 'var(--vui-font-size-title)',
            lineHeight: 'var(--vui-font-line-height-tight)',
            textWrap: 'balance'
          }}>
          {title}
        </Heading>
        {description && <p style={{ margin: 0, maxInlineSize: '34rem', color: 'var(--vui-color-text-muted)' }}>{description}</p>}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 'var(--vui-space-3)' }}>
          <a {...buttonProps({ variant: 'primary' })} href={primary.href}>
            {primary.label}
          </a>
          {secondary && (
            <a {...buttonProps({ variant: 'secondary' })} href={secondary.href}>
              {secondary.label}
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
