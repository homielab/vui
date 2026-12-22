'use client'

import { useEffect, useRef, useState, type ReactNode, type SyntheticEvent } from 'react'

import { useVuiLocale, type VuiLocale } from '@/registry/vui/lib/locale'
import { thongBaoLoi } from '@/registry/vui/lib/vi'

type Validatable = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

function isValidatable(target: EventTarget | null): target is Validatable {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  )
}

function readMessage(el: Validatable, locale: VuiLocale | null): string {
  const lang = locale ?? (el.closest('[lang]')?.getAttribute('lang')?.trim().toLowerCase().startsWith('en') ? 'en' : 'vi')
  const isInput = el instanceof HTMLInputElement
  const isText = isInput || el instanceof HTMLTextAreaElement
  return thongBaoLoi(el.validity, {
    lang,
    type: el.type,
    minLength: isText && el.minLength >= 0 ? el.minLength : undefined,
    maxLength: isText && el.maxLength >= 0 ? el.maxLength : undefined,
    min: isInput ? el.min : undefined,
    max: isInput ? el.max : undefined,
    step: isInput ? el.step : undefined,
    title: el.title,
    valueLength: el.value.length,
    validationMessage: el.validationMessage,
  })
}

function isFirstInvalid(el: Validatable): boolean {
  const form = el.form
  if (!form) return true
  for (const control of Array.from(form.elements)) {
    if ('validity' in control && !(control as Validatable).validity.valid) {
      return control === el
    }
  }
  return true
}

// checkValidity() only asks: the browser shows nothing and leaves focus alone. But it fires the
// same `invalid` event as a submit or reportValidity(), and nothing on the event tells them
// apart, so a field wraps its own and its form's checkValidity to know when it is only a question.
let asking = 0
const wrapped = new WeakSet<object>()
function quiet(target: { checkValidity(): boolean }) {
  if (wrapped.has(target)) return
  wrapped.add(target)
  const check = target.checkValidity
  target.checkValidity = function (this: unknown) {
    asking++
    try {
      return check.call(this)
    } finally {
      asking--
    }
  }
}
export function quietChecks(node: HTMLElement | null) {
  const scope = node?.tagName === 'LEGEND' ? node.parentElement : node
  for (const el of scope?.querySelectorAll<Validatable>('input, select, textarea') ?? []) {
    quiet(el)
    if (el.form) quiet(el.form)
  }
}

/**
 * Replaces the browser's validation bubble with a Vietnamese message inside the field, or an
 * English one: the VuiProvider's language, else that of the nearest `lang`. The caller's `error`
 * always wins; once shown, the message updates as the user edits the field and clears when it
 * becomes valid or the form resets.
 * `quietChecks` is the ref of an element around the field's controls (or the group's legend), so that a
 * checkValidity() call stays silent.
 */
export function useNativeError(error?: ReactNode) {
  const locale = useVuiLocale()
  const [native, setNative] = useState('')
  const resetCleanup = useRef<(() => void) | null>(null)
  useEffect(() => () => resetCleanup.current?.(), [])

  const onInvalid = (event: SyntheticEvent<HTMLElement>) => {
    const el = event.target
    if (!isValidatable(el) || asking) return
    event.preventDefault()
    setNative(readMessage(el, locale))
    if (isFirstInvalid(el)) el.focus()
    if (el.form) {
      resetCleanup.current?.()
      const form = el.form
      const onReset = () => setNative('')
      form.addEventListener('reset', onReset, { once: true })
      resetCleanup.current = () => form.removeEventListener('reset', onReset)
    }
  }

  const sync = (event: SyntheticEvent<HTMLElement>) => {
    if (!native) return
    const el = event.target
    if (!isValidatable(el)) return
    setNative(readMessage(el, locale))
  }

  const clear = () => {
    if (native) setNative('')
  }

  return {
    message: error ? '' : native,
    onInvalid,
    onChange: sync,
    onInput: sync,
    clear,
  }
}
