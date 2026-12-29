// Helpers for the behaviour tests: mount, act on the page as a person would, wait for a condition.
import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'

const roots: Root[] = []

export async function mount(node: ReactNode) {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  roots.push(root)
  await act(async () => root.render(node))
  return host
}

export async function cleanup() {
  for (const root of roots.splice(0)) await act(async () => root.unmount())
  document.body.innerHTML = ''
}

/** Waits until check() returns something truthy and returns it. No fixed delay: it polls. */
export async function until<T>(check: () => T, what: string): Promise<NonNullable<T>> {
  const end = Date.now() + 2000
  for (;;) {
    const value = check()
    if (value) return value as NonNullable<T>
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`)
    await act(async () => new Promise((resolve) => setTimeout(resolve, 5)))
  }
}

/** A click as the browser sends it: pointer and mouse down, focus, up, click. */
export async function click(el: Element) {
  await act(async () => {
    const init = { bubbles: true, cancelable: true, button: 0, pointerType: 'mouse' }
    el.dispatchEvent(new PointerEvent('pointerdown', init))
    el.dispatchEvent(new MouseEvent('mousedown', init))
    if (el instanceof HTMLElement && !el.hasAttribute('disabled')) el.focus()
    el.dispatchEvent(new PointerEvent('pointerup', init))
    el.dispatchEvent(new MouseEvent('mouseup', init))
    ;(el as HTMLElement).click()
  })
}

/**
 * A key pressed on the focused element. The DOM used here has no default actions, so the two
 * the tests need are done as the browser does them: Enter and Space click a button, Enter
 * follows a link, Space clicks a checkbox or radio.
 */
export async function press(key: string) {
  const el = document.activeElement as HTMLElement
  await act(async () => {
    const init = { key, code: key === ' ' ? 'Space' : key, bubbles: true, cancelable: true }
    const down = el.dispatchEvent(new KeyboardEvent('keydown', init))
    const input = el instanceof HTMLInputElement && (el.type === 'checkbox' || el.type === 'radio')
    const button = el instanceof HTMLButtonElement
    const link = el instanceof HTMLAnchorElement && el.hasAttribute('href')
    if (down && ((key === ' ' && (input || button)) || (key === 'Enter' && (button || link)))) el.click()
    el.dispatchEvent(new KeyboardEvent('keyup', init))
  })
}

/** Text typed into a field: focus, the new value, and the input event React listens for. */
export async function type(el: HTMLInputElement | HTMLTextAreaElement, text: string) {
  const { prototype } = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement : HTMLInputElement
  await act(async () => {
    el.focus()
    Object.getOwnPropertyDescriptor(prototype, 'value')!.set!.call(el, text)
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

export async function blur(el: HTMLElement) {
  await act(async () => el.blur())
}

export async function focus(el: HTMLElement) {
  await act(async () => el.focus())
}

/** The text of the elements an aria-labelledby / aria-describedby attribute points at. */
export function referenced(el: Element, attribute: 'aria-labelledby' | 'aria-describedby') {
  const ids = (el.getAttribute(attribute) ?? '').split(/\s+/).filter(Boolean)
  return ids.map((id) => document.getElementById(id)?.textContent ?? `<missing ${id}>`)
}
