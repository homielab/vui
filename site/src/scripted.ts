// The components whose plain HTML needs a short script: the pages where an example has one
// (<Preview script=…>), so the list never falls behind the docs.
const pages = import.meta.glob<string>('./content/docs/**/components/*.mdx', { query: '?raw', import: 'default', eager: true })

export function scriptedComponents(lang: 'vi' | 'en') {
  const dir = lang === 'en' ? 'en/components' : 'components'
  return Object.entries(pages)
    .filter(([file, source]) => file.startsWith(`./content/docs/${dir}/`) && /<Preview[^>]*\sscript=|\sscript=\{/.test(source))
    .map(([file, source]) => ({
      name: source.match(/^title: "?(.+?)"?$/m)?.[1] ?? '',
      url: `/${dir}/${file.split('/').pop()!.replace('.mdx', '')}/`
    }))
    .sort((a, b) => a.name.localeCompare(b.name, lang))
}

export const scriptedMarkdown = (lang: 'vi' | 'en', site?: URL) =>
  scriptedComponents(lang)
    .map(({ name, url }) => `- [${name}](${new URL(url, site).href})`)
    .join('\n')
