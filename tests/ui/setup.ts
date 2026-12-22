// A light DOM for the behaviour tests of the React components (bun run test:ui).
import { GlobalRegistrator } from '@happy-dom/global-registrator'

GlobalRegistrator.register({ url: 'http://localhost/' })
// React only flushes updates inside act() when this is set
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

// The tool pages live in site/, which has its own copy of React; a component must use the copy
// that renders it, so the site's copy is replaced by the one the tests render with.
for (const name of ['react', 'react/jsx-runtime', 'react/jsx-dev-runtime']) {
  const mine = require.resolve(name)
  const theirs = Bun.resolveSync(name, `${import.meta.dir}/../../site/src`)
  if (theirs !== mine) require.cache[theirs] = require.cache[mine] ?? (require(mine), require.cache[mine])
}

// A browser validates a submit and reportValidity() itself, without calling the checkValidity()
// a page can replace; happy-dom calls it. Put any replacement aside for the length of the call.
function natively<T>(form: HTMLFormElement, run: () => T): T {
  const replaced = [form, ...Array.from(form.elements)].filter((el) => Object.hasOwn(el, 'checkValidity'))
  const theirs = replaced.map((el) => Object.getOwnPropertyDescriptor(el, 'checkValidity')!)
  for (const el of replaced) delete (el as { checkValidity?: unknown }).checkValidity
  try {
    return run()
  } finally {
    replaced.forEach((el, i) => Object.defineProperty(el, 'checkValidity', theirs[i]))
  }
}
const formProto = HTMLFormElement.prototype
const { requestSubmit, reportValidity } = formProto
formProto.requestSubmit = function (this: HTMLFormElement, submitter) {
  return natively(this, () => requestSubmit.call(this, submitter))
}
formProto.reportValidity = function (this: HTMLFormElement) {
  return natively(this, () => reportValidity.call(this))
}
