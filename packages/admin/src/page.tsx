'use client'

import { useId, type ReactNode } from 'react'

function Heading({ level: Level, id, title, description, actions }: { level: 'h1' | 'h2'; id?: string; title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'end', justifyContent: 'space-between', gap: 'var(--vui-space-3)' }}>
      {/* The words give way down to 12rem before the buttons go to a line of their own */}
      <div style={{ flex: '1 1 12rem', display: 'grid', gap: 'var(--vui-space-1)', minInlineSize: 0 }}>
        <Level
          id={id}
          style={{
            margin: 0,
            fontFamily: 'var(--vui-font-family-display)',
            fontSize: Level === 'h1' ? 'var(--vui-font-size-title)' : 'var(--vui-font-size-heading)',
            // Said here: the reset of Tailwind takes it off every heading
            fontWeight: 'var(--vui-font-weight-bold)',
            lineHeight: 'var(--vui-font-line-height-tight)',
            overflowWrap: 'anywhere'
          }}>
          {title}
        </Level>
        {description && <p style={{ margin: 0, color: 'var(--vui-color-text-muted)' }}>{description}</p>}
      </div>
      {actions && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--vui-space-2)' }}>{actions}</div>}
    </div>
  )
}

export interface PageProps {
  /** The <h1> of the page. */
  title: ReactNode
  description?: ReactNode
  /** Buttons beside the title: one primary at most. */
  actions?: ReactNode
  children?: ReactNode
  className?: string
}

/** A page inside AdminShell: its title, what it can do, and its content with even gaps. */
export function Page({ title, description, actions, children, className }: PageProps) {
  return (
    <div className={className} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--vui-space-5)' }}>
      <Heading level='h1' title={title} description={description} actions={actions} />
      {children}
    </div>
  )
}

export type SectionProps = PageProps

/** A part of a Page under an <h2>, which names it for screen readers. */
export function Section({ title, description, actions, children, className }: SectionProps) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={className} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--vui-space-3)' }}>
      <Heading level='h2' id={id} title={title} description={description} actions={actions} />
      {children}
    </section>
  )
}
