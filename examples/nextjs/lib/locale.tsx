'use client'

import { createContext, useContext, type ComponentProps, type ElementType, type ReactNode } from 'react'

/** The languages the components have words in. */
export type VuiLocale = 'vi' | 'en'

const LocaleContext = createContext<VuiLocale | null>(null)

export interface VuiProviderProps {
  locale: VuiLocale
  children?: ReactNode
}

/**
 * The language of the words the components write or read out by themselves, for everything inside.
 * Without it they are Vietnamese. A component's own `locale`, `labels`… still win.
 */
export function VuiProvider({ locale, children }: VuiProviderProps) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
}

/** The nearest provider's locale, or null when there is none (then the components are Vietnamese). */
export function useVuiLocale() {
  return useContext(LocaleContext)
}

/** One text in both languages: for components a server renders, which cannot read the provider. */
export function LocaleText({ vi, en }: Record<VuiLocale, string>) {
  return useVuiLocale() === 'en' ? en : vi
}

type NamedTag = 'span' | 'div' | 'article' | 'pre' | 'svg'

export type LocaleNamedProps<T extends NamedTag> = Omit<ComponentProps<T>, 'aria-label'> & {
  /** The element to render. */
  as: T
  /** The accessible name in both languages. */
  names: Record<VuiLocale, string>
}

/** An element named in the provider's language, for the same components. */
export function LocaleNamed<T extends NamedTag>({ as, names, ...props }: LocaleNamedProps<T>) {
  const Tag = as as ElementType
  return <Tag aria-label={names[useVuiLocale() ?? 'vi']} {...props} />
}
