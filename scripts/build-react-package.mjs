// Builds packages/react/dist/, the npm package @homielab/vui-react, from the registry: every file
// of registry/vui/ui/ and the helpers they share becomes one ES module with its .d.ts, so an app
// loads only what it imports and 'use client' stays on the files that need it.
//
// - `@/registry/vui/…` becomes a relative path, with the `.js` that Node needs.
// - The helpers @homielab/vui already exports (LIB_ENTRIES: lunar, vi, vnd…) are imported from
//   there, not packed twice.
// - index is written from registry.json: a component added there is exported by itself. Two files
//   exporting the same name stop the build.
import { readFile, rm } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

import { LIB_ENTRIES } from './build-lib.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const srcDir = path.join(root, 'registry/vui')
const outDir = path.join(root, 'packages/react/dist')
const indexFile = path.join(srcDir, 'index.ts')

const registry = JSON.parse(await readFile(path.join(root, 'registry/registry.json'), 'utf8'))
const components = registry.items.filter((item) => item.type === 'registry:ui').map((item) => item.name).sort()
const index = `${components.map((name) => `export * from './ui/${name}'`).join('\n')}
export * from './ui/icons'
export { useVuiLocale, VuiProvider, type VuiLocale, type VuiProviderProps } from './lib/locale'
export { useNativeError } from './lib/use-validity'
export {
  buttonProps,
  cx,
  followSystemTheme,
  getTheme,
  setTheme,
  THEME_INIT_SCRIPT,
  THEME_STORAGE_KEY,
  type Theme
} from './lib/vui'
`

const options = {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
  lib: ['lib.es2022.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
  types: [],
  paths: { '@/registry/*': [path.join(root, 'registry/*')] },
  strict: true,
  skipLibCheck: true,
  declaration: true,
  rootDir: srcDir,
  outDir
}

// The index exists only for the compiler
const host = ts.createCompilerHost(options)
const { fileExists, readFile: read, getSourceFile } = host
host.fileExists = (file) => file === indexFile || fileExists(file)
host.readFile = (file) => (file === indexFile ? index : read(file))
host.getSourceFile = (file, ...rest) =>
  file === indexFile ? ts.createSourceFile(file, index, ts.ScriptTarget.ES2022, true) : getSourceFile(file, ...rest)

/** The module `spec` of a file in `dir` (ui, lib or '') as the package names it. */
function published(spec, dir) {
  const target = spec.startsWith('@/registry/vui/')
    ? spec.slice('@/registry/vui/'.length)
    : spec.startsWith('.')
      ? path.posix.join(dir, spec)
      : null
  if (!target) return spec
  const [folder, name] = target.split('/')
  if (folder === 'lib' && LIB_ENTRIES.includes(name)) return `@homielab/vui/${name}`
  const relative = path.posix.relative(dir, target)
  return `${relative.startsWith('.') ? '' : './'}${relative}.js`
}

const program = ts.createProgram([indexFile], options, host)
const written = []
await rm(outDir, { recursive: true, force: true })
const result = program.emit(undefined, (file, text, _bom, _onError, sources) => {
  const source = path.relative(srcDir, sources[0].fileName)
  const [dir, name] = source.includes('/') ? source.split('/') : ['', source]
  // Helpers of @homielab/vui and the files behind them
  if (dir === 'lib' && /^(vn-provinces|vn-wards-\d+)\.ts$/.test(name)) return
  if (dir === 'lib' && LIB_ENTRIES.includes(name.replace(/\.ts$/, ''))) return
  ts.sys.writeFile(
    file,
    text.replace(/(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])([^'"\n]+)\2/g, (_, lead, quote, spec) => `${lead}${quote}${published(spec, dir)}${quote}`)
  )
  written.push(file)
})
const problems = [...ts.getPreEmitDiagnostics(program), ...result.diagnostics]
if (problems.length) {
  console.error(
    ts.formatDiagnostics(problems, { getCanonicalFileName: (f) => f, getCurrentDirectory: () => root, getNewLine: () => '\n' })
  )
  process.exit(1)
}
console.log(`@homielab/vui-react: ${components.length} components, ${written.filter((f) => f.endsWith('.js')).length} modules → packages/react/dist/`)
