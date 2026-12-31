// Structured data (JSON-LD, schema.org) and the <title> of each docs page.
// Pure functions: src/route-data.ts adds their output to every page's head,
// tests/unit/seo.test.mjs and scripts/check-seo.mjs check it.

export const SITE_NAME = 'Vietnam UI'
export const REPO = 'https://github.com/homielab/vui'
const PUBLISHER = { '@type': 'Organization', name: 'HomieLab', url: 'https://homielab.com' }
const HOME = { vi: 'Trang chủ', en: 'Home' }

const COMPONENT_SUFFIX = { vi: 'thành phần giao diện', en: 'component' }

/**
 * The page's <title>. Component pages carry a word that tells the two
 * languages apart; other pages whose title is the same in both set their own
 * in the frontmatter (`head`).
 */
export function pageTitle(id, title, lang) {
  const name = id.replace(/^en\/?/, '').startsWith('components/') ? (lang === 'en' ? `${title} ${COMPONENT_SUFFIX.en}` : `${title}: ${COMPONENT_SUFFIX.vi}`) : title
  return `${name} | ${SITE_NAME}`
}

/** Tool pages (/tools/…): a working tool, not an article. */
export const isTool = (id) => id.replace(/^en\//, '').startsWith('tools/')

const isHome = (id) => id === 'index' || id === 'en' || id === 'en/index'

/** Absolute URL of an entry id ('index', 'en', 'components/button', 'en/colors'). */
export function entryUrl(id, site) {
  const path = isHome(id) ? (id.startsWith('en') ? '/en/' : '/') : `/${id}/`
  return new URL(path, site).href
}

/**
 * JSON-LD objects for one page: WebSite + SoftwareSourceCode on the home
 * page, WebApplication + BreadcrumbList on a tool page, TechArticle +
 * BreadcrumbList on every other page.
 */
export function jsonLd({ id, title, description, lang, site, image }) {
  const url = entryUrl(id, site)
  const home = entryUrl(lang === 'en' ? 'en' : 'index', site)
  const website = { '@id': `${new URL('/', site).href}#website` }
  if (isHome(id)) {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': website['@id'],
        name: SITE_NAME,
        alternateName: 'vui',
        url: home,
        description,
        inLanguage: ['vi', 'en'],
        publisher: PUBLISHER
      },
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareSourceCode',
        name: SITE_NAME,
        description,
        url: home,
        codeRepository: REPO,
        programmingLanguage: ['CSS', 'TypeScript'],
        runtimePlatform: 'Web browser',
        license: 'https://opensource.org/licenses/MIT',
        image,
        author: PUBLISHER
      }
    ]
  }
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: HOME[lang] ?? HOME.vi, item: home },
      { '@type': 'ListItem', position: 2, name: title, item: url }
    ]
  }
  if (isTool(id)) {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: title,
        description,
        url,
        image,
        inLanguage: lang,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'VND' },
        isPartOf: website,
        publisher: PUBLISHER
      },
      breadcrumb
    ]
  }
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: title,
      description,
      url,
      image,
      inLanguage: lang,
      isPartOf: website,
      publisher: PUBLISHER,
      author: PUBLISHER
    },
    breadcrumb
  ]
}

// The least each type must carry (what the checks require).
export const REQUIRED = {
  VideoObject: ['name', 'description', 'thumbnailUrl', 'uploadDate', 'duration', 'embedUrl'],
  WebSite: ['name', 'url', 'description', 'inLanguage'],
  SoftwareSourceCode: ['name', 'description', 'codeRepository', 'license'],
  TechArticle: ['headline', 'description', 'url', 'inLanguage', 'image'],
  WebApplication: ['name', 'description', 'url', 'inLanguage', 'image', 'applicationCategory', 'operatingSystem', 'offers'],
  BreadcrumbList: ['itemListElement']
}

/** Problems with one JSON-LD object; empty when it is valid. */
export function jsonLdProblems(node) {
  const out = []
  if (node?.['@context'] !== 'https://schema.org') out.push('@context is not https://schema.org')
  const fields = REQUIRED[node?.['@type']]
  if (!fields) return [...out, `unexpected @type ${node?.['@type']}`]
  for (const f of fields) {
    const v = node[f]
    if (v == null || v === '' || (Array.isArray(v) && v.length === 0)) out.push(`${node['@type']}.${f} is missing`)
  }
  for (const f of ['url', 'codeRepository', 'image', 'thumbnailUrl', 'embedUrl']) if (node[f] && !/^https:\/\//.test(node[f])) out.push(`${node['@type']}.${f} is not an absolute URL`)
  if (node['@type'] === 'BreadcrumbList') {
    node.itemListElement?.forEach((li, i) => {
      if (li['@type'] !== 'ListItem' || li.position !== i + 1 || !li.name || !/^https:\/\//.test(li.item ?? '')) out.push(`BreadcrumbList item ${i + 1} is incomplete`)
    })
  }
  return out
}
