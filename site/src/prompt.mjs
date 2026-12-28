// The prompt a reader copies for their coding agent, by docs page: the whole look on the
// pages people start from, one component or set of screens on its own page. No punctuation
// right after a link: some agents take it as part of the address.
const START = ['index', 'getting-started', 'ai-skill', 'react', 'tailwind', 'shadcn', 'frameworks', 'showcase']
const SCREENS = ['blocks', 'landing', 'app-screens', 'commerce', 'lunar-blocks']

/** The prompt for a docs entry id ('components/button', 'en/react', '' for the home page), or null when the page has none. */
export function agentPrompt(id, title, lang, site) {
  const en = lang === 'en'
  const slug = id.replace(/^en(\/|$)/, '') || 'index'
  const skill = new URL('/skill.md', site).href
  const page = new URL(`/en/${slug}.md`, site).href
  if (START.includes(slug)) {
    return en
      ? `Read ${skill} and follow it to apply Vietnam UI (style and components) to this project. Keep its features and content.`
      : `Đọc ${skill} và làm theo để áp dụng Vietnam UI (phong cách và component) cho dự án này. Giữ nguyên tính năng và nội dung.`
  }
  if (slug.startsWith('components/')) {
    return en
      ? `Read ${skill} and ${page} then use the Vietnam UI ${title} component in this project.`
      : `Đọc ${skill} và ${page} rồi dùng component ${title} của Vietnam UI trong dự án này.`
  }
  if (SCREENS.includes(slug)) {
    return en
      ? `Read ${skill} and ${page} then build this project's screens from those Vietnam UI samples.`
      : `Đọc ${skill} và ${page} rồi dựng màn hình cho dự án này từ các mẫu Vietnam UI đó.`
  }
  return null
}
