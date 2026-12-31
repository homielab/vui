// Finding things in cli/data.json: a page, a token or an icon by the words someone uses for it.

// What other libraries call a component, so `modal` finds Dialog
const ALIASES = {
  modal: 'dialog',
  'alert-dialog': 'dialog',
  alertdialog: 'dialog',
  confirm: 'dialog',
  popconfirm: 'dialog',
  sheet: 'drawer',
  'bottom-sheet': 'drawer',
  offcanvas: 'drawer',
  snackbar: 'toast',
  sonner: 'toast',
  notification: 'toast',
  message: 'toast',
  banner: 'alert',
  callout: 'alert',
  autocomplete: 'combobox',
  'multi-select': 'combobox',
  multiselect: 'combobox',
  listbox: 'select',
  'native-select': 'select',
  picker: 'select',
  chip: 'tag',
  pill: 'tag',
  label: 'tag',
  loader: 'spinner',
  spin: 'spinner',
  loading: 'spinner',
  placeholder: 'skeleton',
  separator: 'divider',
  hr: 'divider',
  stepper: 'steps',
  wizard: 'steps',
  segmented: 'toggle-group',
  'segmented-control': 'toggle-group',
  'button-group': 'join',
  'hover-card': 'preview-card',
  hovercard: 'preview-card',
  'input-otp': 'otp',
  'pin-input': 'otp',
  pin: 'otp',
  upload: 'file-input',
  dropzone: 'file-input',
  'file-upload': 'file-input',
  'data-table': 'table',
  datagrid: 'table',
  'data-grid': 'table',
  grid: 'table',
  statistic: 'stat',
  kpi: 'stat',
  metric: 'stat',
  empty: 'empty-state',
  'command-palette': 'command',
  spotlight: 'command',
  cmdk: 'command',
  menu: 'dropdown-menu',
  dropdown: 'dropdown-menu',
  sidenav: 'sidebar',
  'navigation-menu': 'megamenu',
  header: 'navbar',
  appbar: 'navbar',
  'app-bar': 'navbar',
  'bottom-navigation': 'dock',
  'tab-bar': 'dock',
  'float-button': 'fab',
  'speed-dial': 'fab',
  disclosure: 'collapsible',
  collapse: 'accordion',
  'number-input': 'number-field',
  'input-number': 'number-field',
  money: 'currency-input',
  phone: 'id-input',
  'phone-input': 'id-input',
  address: 'address-select',
  range: 'range-slider',
  rate: 'rating',
  stars: 'rating',
  splitter: 'resizable',
  'ring-progress': 'radial-progress',
  gauge: 'radial-progress',
  toggle: 'switch',
  'dark-mode': 'theme-toggle',
  chart: 'bar-chart',
  'area-chart': 'line-chart',
  'pie-chart': 'donut-chart',
  'compare-slider': 'diff',
  form: 'forms',
  'react-hook-form': 'forms',
  rhf: 'forms',
  zod: 'forms',
  validation: 'forms',
  password: 'password-input',
  'password-field': 'password-input',
  search: 'search-input',
  'search-field': 'search-input',
  'tag-input': 'tags-input',
  'pills-input': 'tags-input',
  'token-field': 'tags-input',
  'input-addon': 'input-group',
  affix: 'input-group',
  time: 'time-picker',
  'time-field': 'time-picker',
  'time-input': 'time-picker',
  color: 'color-picker',
  colour: 'color-picker',
  'color-input': 'color-picker',
  'color-field': 'color-picker',
  descriptions: 'description-list',
  'data-list': 'description-list',
  clipboard: 'copy-button',
  copy: 'copy-button',
  qr: 'qr-code',
  qrcode: 'qr-code',
  quota: 'meter',
  onboarding: 'tour',
  walkthrough: 'tour',
  coachmark: 'tour',
  'image-viewer': 'lightbox',
  gallery: 'lightbox',
  cascader: 'tree-select',
  treeselect: 'tree-select',
  transfer: 'transfer-list',
  'dual-listbox': 'transfer-list',
  mentions: 'mention-input',
  mention: 'mention-input',
  schedule: 'event-calendar',
  scheduler: 'event-calendar',
  agenda: 'event-calendar',
  'full-calendar': 'event-calendar',
  'bubble-chart': 'scatter-chart',
  animation: 'motion',
  transition: 'motion',
  'framer-motion': 'motion',
  animate: 'motion',
  easing: 'motion',
  'rolling-number': 'animated-number',
  'number-ticker': 'animated-number',
  'count-up': 'animated-number',
  field: 'input',
  'text-field': 'input',
  textfield: 'input',
  datepicker: 'date-picker',
  'date-range-picker': 'date-picker',
  setup: 'getting-started',
  install: 'getting-started',
  start: 'skill',
  theme: 'themes'
}

/** Lower case, no Vietnamese marks, words joined by one dash: 'Hộp thoại' → 'hop-thoai'. */
export const slug = (text) =>
  text
    .replace(/([a-z\d])([A-Z])/g, '$1-$2')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z\d]+/g, '-')
    .replace(/^-|-$/g, '')

/** How many letters to change to turn one word into the other. */
function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(
        next[j - 1] + 1,
        row[j] + 1,
        row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      )
    row = next
  }
  return row[b.length]
}

/** The name in `names` that `word` most likely meant, or undefined. */
export function closest(word, names) {
  // The start of a name (--vui-color-danger for --vui-color-danger-default) says more than a few like letters
  const longer = names.filter(
    (name) => word.length > 3 && name.startsWith(`${word}-`)
  )
  if (longer.length)
    return (
      longer.find((name) => name.endsWith('-default')) ??
      longer.sort((a, b) => a.length - b.length)[0]
    )
  let best
  let least = Math.max(1, Math.floor(word.length / 3)) + 1
  for (const name of names) {
    const steps =
      Math.abs(name.length - word.length) >= least
        ? least
        : distance(word, name)
    if (steps < least) [best, least] = [name, steps]
  }
  return best
}

/** The page called `name` ('date-picker', 'DatePicker', 'components/date-picker', 'modal'), or undefined. */
export function findPage(data, name) {
  const wanted = slug(name.replace(/^.*\//, '').replace(/\.(md|mdx)$/, ''))
  const named = (one) =>
    data.pages.find((page) => page.name === one || slug(page.title) === one)
  // A component wins over the word another library uses
  return (
    named(wanted) ??
    (Object.hasOwn(ALIASES, wanted) ? named(ALIASES[wanted]) : undefined)
  )
}

/** Pages for a few words, best first, each with the line that matched. */
export function searchPages(data, query, limit = 8) {
  const words = slug(query).split('-').filter(Boolean)
  if (!words.length) return []
  const direct = findPage(data, query)
  const found = []
  for (const page of data.pages) {
    const [name, about] = [
      `${page.name} ${slug(page.title)}`,
      slug(`${page.description} ${page.vi ?? ''}`)
    ]
    const text = slug(page.text)
    let score = page === direct ? 100 : 0
    let hits = 0
    for (const word of words) {
      const alias = Object.hasOwn(ALIASES, word) && ALIASES[word] === page.name
      const count = text.split(word).length - 1
      if (alias || count || name.includes(word) || about.includes(word)) hits++
      score +=
        (alias ? 20 : 0) +
        (name.includes(word) ? 12 : 0) +
        (about.includes(word) ? 6 : 0) +
        Math.min(4, Math.log2(count + 1))
    }
    if (!hits || (hits < words.length && page !== direct && score < 12))
      continue
    score *= hits / words.length || 1
    const line = page.text
      .split('\n')
      .find(
        (one) =>
          one.length < 400 && words.every((word) => slug(one).includes(word))
      )
    found.push({ page, score, line: line?.trim() })
  }
  return found.sort((a, b) => b.score - a.score).slice(0, limit)
}

const matches = (words, ...texts) => {
  const all = slug(texts.filter(Boolean).join(' '))
  return words.every((word) => all.includes(word))
}

/** Tokens whose name or use has every word; the roles before the raw hues. */
export function searchTokens(data, query = '') {
  const words = slug(query).split('-').filter(Boolean)
  const found = data.tokens.filter((token) =>
    matches(words, token.name, token.use)
  )
  return [
    ...found.filter((token) => token.semantic),
    ...found.filter((token) => !token.semantic)
  ]
}

/** Icons whose name, use or Vietnamese words have every word; names first. */
export function searchIcons(data, query, limit = 20) {
  const words = slug(query).split('-').filter(Boolean)
  const found = data.icons.filter((icon) =>
    matches(words, icon.name, icon.use, icon.vi)
  )
  const rank = (icon) =>
    icon.name === words.join('-')
      ? 0
      : words.every((word) => icon.name.includes(word))
        ? 1
        : 2
  return found.sort((a, b) => rank(a) - rank(b)).slice(0, limit)
}
