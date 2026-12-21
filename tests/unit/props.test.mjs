// The props tables of the docs: the committed data matches the components,
// and every component page prints its table in both languages.
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { test } from 'node:test'

import { OUTPUT, buildProps, propsOfSource, serialise } from '../../scripts/build-props.mjs'

const docs = new URL('../../site/src/content/docs/', import.meta.url)

test('props.json is what the components declare', async () => {
  assert.equal(await readFile(OUTPUT, 'utf8'), serialise(await buildProps()), 'run bun run build:props and commit site/src/props.json')
})

test('own props with type, default and JSDoc; passed-on props only named', () => {
  const [box, plain, root, link] = propsOfSource(`
    import type { ComponentProps } from 'react'
    import { Dialog as BaseDialog } from '@base-ui/react/dialog'
    import { Tabs as BaseTabs } from '@base-ui/react/tabs'
    import { useRender } from '@base-ui/react/use-render'
    type Base = Omit<ComponentProps<'button'>, 'children'> & { /** How it looks. */ tone?: 'a' | 'b'; hidden?: boolean }
    export interface BoxProps extends Omit<Base, 'hidden'> { label: string }
    /** A box. */
    export function Box({ tone = 'a', label, ...props }: BoxProps) { return null }
    export const Plain = BaseTabs.Root
    export const Root = BaseDialog.Root
    export function Link(props: useRender.ComponentProps<'a'>) { return null }
    export const formatDate = (d: Date) => ''
  `)
  const renderProp = {
    name: 'render',
    type: 'ReactElement | function',
    required: false,
    description: "Replaces the rendered element, as in Base UI: render={<a href='/' />}."
  }
  assert.deepEqual(box, {
    name: 'Box',
    props: [
      { name: 'tone', type: "'a' | 'b'", required: false, description: 'How it looks.', default: "'a'" },
      { name: 'label', type: 'string', required: true, description: '' }
    ],
    inherits: ['`<button>`']
  })
  assert.deepEqual(plain, { name: 'Plain', props: [renderProp], inherits: ['Base UI `Tabs.Root`'] })
  assert.deepEqual(root, { name: 'Root', props: [], inherits: ['Base UI `Dialog.Root`'] })
  assert.deepEqual(link, { name: 'Link', props: [renderProp], inherits: ['`<a>`'] })
})

test('every component page has its props table, in both languages', async () => {
  const data = await buildProps()
  for (const [dir, tag] of [['components/', (n) => `<PropsTable name="${n}" />`], ['en/components/', (n) => `<PropsTable name="${n}" lang="en" />`]]) {
    const pages = (await readdir(new URL(dir, docs))).filter((f) => f.endsWith('.mdx')).map((f) => f.replace(/\.mdx$/, ''))
    assert.deepEqual(pages.sort(), Object.keys(data).sort(), `${dir}: one page per component file`)
    for (const page of pages) {
      const body = await readFile(new URL(`${dir}${page}.mdx`, docs), 'utf8')
      assert.ok(body.includes(tag(page)), `${dir}${page}.mdx: missing ${tag(page)}`)
    }
  }
})
