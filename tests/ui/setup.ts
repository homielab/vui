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
