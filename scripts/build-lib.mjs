// Builds dist/lib/ from registry/vui/lib/: the helpers that need neither React nor the registry
// (lunar calendar, Vietnamese text, đồng, phone / CCCD, VietQR, addresses) as ES modules with
// their .d.ts, for `import { toLunar } from '@homielab/vui/lunar'`.
//
// The sources import each other without an extension (shadcn copies them into bundler projects);
// Node needs one, so `.js` is added to every relative import in what is written. The ward files
// stay one module per province behind a dynamic import.
import path from 'node:path'
import ts from 'typescript'

/** The public modules: each is a subpath export in package.json. */
export const LIB_ENTRIES = ['lunar', 'vi', 'vnd', 'vn-id', 'vietqr', 'vn-address']

const withExtension = (code) =>
  code.replace(/(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])(\.{1,2}\/[^'"]+?)\2/g, (match, lead, quote, spec) =>
    /\.(js|json)$/.test(spec) ? match : `${lead}${quote}${spec}.js${quote}`
  )

export function buildLib(root, outDir) {
  const srcDir = path.join(root, 'registry/vui/lib')
  const program = ts.createProgram(
    LIB_ENTRIES.map((name) => path.join(srcDir, `${name}.ts`)),
    {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      lib: ['lib.es2022.d.ts', 'lib.dom.d.ts'],
      types: [],
      strict: true,
      skipLibCheck: true,
      declaration: true,
      rootDir: srcDir,
      outDir
    }
  )
  const written = []
  const result = program.emit(undefined, (file, text) => {
    ts.sys.writeFile(file, withExtension(text))
    written.push(file)
  })
  const problems = [...ts.getPreEmitDiagnostics(program), ...result.diagnostics]
  if (problems.length) {
    throw new Error(
      ts.formatDiagnostics(problems, {
        getCanonicalFileName: (f) => f,
        getCurrentDirectory: () => root,
        getNewLine: () => '\n'
      })
    )
  }
  return written
}
