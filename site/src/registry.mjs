// The React page's install table, built from registry/registry.json and the
// exports of each item's files, so it never falls behind the registry.
import registry from '../../registry/registry.json'

const sources = import.meta.glob('../../registry/vui/{ui,lib}/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true })

const EXPORT = /^export (?:async )?(function|const) (\w+)/gm

/** What a source file exports, as Markdown: components by name, helpers as code. */
function exportsOf(code) {
  return [...code.matchAll(EXPORT)].map(([, kind, name]) => {
    if (/^[A-Z][a-z]/.test(name)) return name
    return kind === 'function' ? `\`${name}()\`` : `\`${name}\``
  })
}

/** [item, what it holds] for every component and helper of the registry (blocks have their own page). */
export function registryRows() {
  return registry.items
    .filter((item) => item.type === 'registry:ui' || item.type === 'registry:lib')
    .map((item) => {
      const names = item.files.flatMap((file) => {
        const code = sources[`../../${file.path}`]
        if (code === undefined) throw new Error(`registry: ${file.path} of ${item.name} was not found`)
        // Generated data files (lotus paths) are not what you import
        return /-paths\.ts$/.test(file.path) ? [] : exportsOf(code)
      })
      return [`\`@vui/${item.name}\``, names.join(', ')]
    })
}

export function registryTable([item, holds] = ['Item', 'Exports']) {
  return [`| ${item} | ${holds} |`, '| --- | --- |', ...registryRows().map((row) => `| ${row.join(' | ')} |`)].join('\n')
}
