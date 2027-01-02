// Docs sections in sidebar order, shared by the Starlight sidebar and
// /llms.txt. An item is [slug, vi label, en label]; without labels the page
// title is used. A page appears once its .mdx exists, so the list can lead
// the work.
const COMPONENT_GROUPS = [
  [['Cơ bản', 'Basics'], ['button', 'copy-button', 'icon', 'swap', 'tag', 'badge', 'card', 'hover-3d', 'stack', 'scroll-area', 'resizable', 'divider', 'avatar', 'kbd', 'text-rotate', 'mockup', 'theme-toggle']],
  [['Form', 'Forms'], ['input', 'input-group', 'password-input', 'search-input', 'number-field', 'currency-input', 'id-input', 'textarea', 'mention-input', 'select', 'combobox', 'tags-input', 'address-select', 'tree-select', 'transfer-list', 'checkbox', 'radio-group', 'switch', 'slider', 'range-slider', 'color-picker', 'fieldset', 'join', 'toggle-group', 'otp', 'file-input', 'rating', 'calendar', 'date-picker', 'time-picker']],
  [['Phản hồi', 'Feedback'], ['alert', 'toast', 'progress', 'radial-progress', 'meter', 'spinner', 'skeleton', 'status', 'indicator', 'countdown', 'empty-state']],
  [['Lớp phủ', 'Overlays'], ['dialog', 'drawer', 'popover', 'tooltip', 'dropdown-menu', 'context-menu', 'command', 'preview-card', 'lightbox', 'tour']],
  [['Điều hướng và dữ liệu', 'Navigation and data'], ['navbar', 'megamenu', 'nav-menu', 'sidebar', 'menubar', 'toolbar', 'dock', 'fab', 'link', 'skip-link', 'tabs', 'accordion', 'collapsible', 'steps', 'breadcrumb', 'pagination', 'table', 'description-list', 'tree', 'stat', 'animated-number', 'segment-bar', 'bar-chart', 'line-chart', 'donut-chart', 'scatter-chart', 'radar-chart', 'heatmap', 'sparkline', 'vietqr', 'qr-code', 'list', 'event-calendar', 'timeline', 'chat-bubble', 'carousel', 'diff', 'text-diff', 'hover-gallery']],
  [['Bản sắc', 'Signature'], ['seal', 'merit-card', 'lich-bloc', 'li-xi', 'cau-doi', 'lotus', 'zodiac', 'hoa-giap', 'vn-icon', 'aura', 'motif', 'mask', 'vn-flag']]
]

export const NAV = [
  {
    label: ['Bắt đầu', 'Start'],
    items: [
      ['getting-started', 'Cài đặt', 'Installation'],
      ['showcase', 'Trình diễn component', 'Component showcase'],
      ['examples', 'Dự án mẫu', 'Starter projects'],
      ['frameworks', 'Framework khác', 'Other frameworks'],
      ['principles', 'Nguyên tắc', 'Principles'],
      ['changelog', 'Có gì mới', "What's new"]
    ]
  },
  {
    label: ['Nền tảng', 'Foundations'],
    items: [
      ['origins', 'Từ chất liệu tới giao diện', 'From material to UI'],
      ['colors', 'Màu sắc', 'Colours'],
      ['chart-colors', 'Màu biểu đồ', 'Chart colours'],
      ['typography', 'Chữ', 'Typography'],
      ['fonts', 'Bộ font Vietnam UI', 'Vietnam UI fonts'],
      ['vietnam-ui-sans', 'Font Vietnam UI Sans', 'Vietnam UI Sans'],
      ['vietnam-ui-mono', 'Font Vietnam UI Mono', 'Vietnam UI Mono'],
      ['vietnam-ui-serif', 'Font Vietnam UI Serif', 'Vietnam UI Serif'],
      ['vietnam-ui-sign', 'Font Vietnam UI Sign', 'Vietnam UI Sign'],
      ['tokens', 'Token', 'Tokens'],
      ['themes', 'Bộ theme', 'Themes'],
      ['theming', 'Sáng và tối', 'Light and dark'],
      ['customize', 'Tuỳ biến', 'Customise'],
      ['motion', 'Chuyển động', 'Motion'],
      ['motifs', 'Họa tiết', 'Motifs']
    ]
  },
  {
    label: ['Hướng dẫn', 'Guides'],
    items: [
      ['forms', 'Form', 'Forms'],
      ['vietnamese-colors', 'Bảng màu truyền thống Việt Nam', 'Traditional Vietnamese colours'],
      ['vietnamese-text', 'Giao diện cho tiếng Việt', 'UI for Vietnamese text']
    ]
  },
  {
    label: ['Công cụ', 'Tools'],
    items: [
      ['tools/lunar-converter', 'Đổi ngày âm dương', 'Lunar date converter'],
      ['tools/money-to-words', 'Đọc số tiền bằng chữ', 'Đồng in words'],
      ['tools/vietqr', 'Tạo mã VietQR', 'VietQR code maker'],
      ['tools/can-chi', 'Tra can chi, con giáp', 'Can chi and zodiac lookup'],
      ['tools/tet-countdown', 'Đếm ngược Tết', 'Countdown to Tết'],
      ['tools/tet-card', 'Thiệp chúc Tết', 'Tết card maker'],
      ['tools/remove-marks', 'Bỏ dấu tiếng Việt', 'Remove Vietnamese marks'],
      ['tools/old-provinces', 'Tỉnh cũ → tỉnh mới', 'Old to new provinces'],
      ['tools/cccd', 'Đọc số căn cước (CCCD)', 'Citizen ID number reader']
    ]
  },
  {
    label: ['Lịch âm theo năm', 'Lunar calendar by year'],
    items: [2026, 2027, 2028, 2029, 2030].map((year) => [`tools/lich-am-${year}`, `Lịch âm ${year}`, `Lunar calendar ${year}`])
  },
  {
    label: ['Quy ước', 'Conventions'],
    items: [['conventions', 'Quy ước của component', 'Component conventions']]
  },
  ...COMPONENT_GROUPS.map(([label, slugs]) => ({ label, items: slugs.map((slug) => [`components/${slug}`]) })),
  {
    label: ['Mẫu ghép sẵn', 'Blocks'],
    items: [
      ['blocks', 'Màn hình mẫu', 'Screens'],
      ['landing', 'Trang giới thiệu', 'Landing page'],
      ['app-screens', 'Màn hình ứng dụng', 'App screens'],
      ['commerce', 'Màn hình bán hàng', 'Commerce screens'],
      ['lunar-blocks', 'Mẫu âm lịch', 'Lunar calendar blocks']
    ]
  },
  {
    label: ['Tích hợp', 'Integrations'],
    items: [
      ['tailwind', 'Tailwind CSS', 'Tailwind CSS'],
      ['react', 'React', 'React'],
      ['admin', 'Trang quản trị (Admin)', 'Admin'],
      ['admin-shadcn', 'Chuyển từ shadcn/ui sang Admin', 'Move from shadcn/ui to Admin'],
      ['shadcn', 'Dùng với shadcn/ui có sẵn', 'Use with an existing shadcn/ui app'],
      ['native', 'App native và Figma', 'Native apps and Figma'],
      ['editor-themes', 'VS Code, Zed và Terminal', 'VS Code, Zed and terminals'],
      ['wallpapers', 'Hình nền', 'Wallpapers'],
      ['ai-skill', 'Dùng với AI agent', 'AI agents']
    ]
  }
]

// The "Related" section at the end of each component page
// (src/components/MarkdownContent.astro): three components often used with it
// or chosen instead of it, most useful first.
export const RELATED = {
  button: ['join', 'toggle-group', 'fab'],
  swap: ['theme-toggle', 'switch', 'toggle-group'],
  tag: ['badge', 'status', 'indicator'],
  badge: ['tag', 'indicator', 'avatar'],
  card: ['stat', 'hover-3d', 'motif'],
  'hover-3d': ['card', 'aura', 'hover-gallery'],
  stack: ['card', 'carousel', 'avatar'],
  'scroll-area': ['table', 'list', 'tree'],
  resizable: ['scroll-area', 'collapsible', 'drawer'],
  divider: ['fieldset', 'list', 'motif'],
  avatar: ['badge', 'indicator', 'chat-bubble'],
  kbd: ['command', 'tooltip', 'dropdown-menu'],
  'text-rotate': ['aura', 'countdown', 'swap'],
  mockup: ['diff', 'carousel', 'mask'],
  'theme-toggle': ['swap', 'switch', 'navbar'],
  input: ['textarea', 'number-field', 'fieldset'],
  'number-field': ['input', 'currency-input', 'slider'],
  'currency-input': ['number-field', 'id-input', 'input'],
  'id-input': ['input', 'otp', 'currency-input'],
  textarea: ['input', 'fieldset', 'file-input'],
  select: ['combobox', 'radio-group', 'dropdown-menu'],
  combobox: ['select', 'address-select', 'command'],
  'address-select': ['combobox', 'fieldset', 'id-input'],
  checkbox: ['switch', 'radio-group', 'fieldset'],
  'radio-group': ['checkbox', 'select', 'toggle-group'],
  switch: ['checkbox', 'swap', 'theme-toggle'],
  slider: ['number-field', 'progress', 'rating'],
  fieldset: ['input', 'checkbox', 'radio-group'],
  join: ['button', 'input', 'toggle-group'],
  'toggle-group': ['radio-group', 'tabs', 'join'],
  otp: ['input', 'number-field', 'join'],
  'file-input': ['input', 'progress', 'empty-state'],
  rating: ['radio-group', 'slider', 'stat'],
  calendar: ['date-picker', 'countdown', 'timeline'],
  'date-picker': ['calendar', 'input', 'popover'],
  alert: ['toast', 'status', 'empty-state'],
  toast: ['alert', 'progress', 'spinner'],
  progress: ['radial-progress', 'steps', 'spinner'],
  'radial-progress': ['progress', 'stat', 'countdown'],
  spinner: ['skeleton', 'progress', 'button'],
  skeleton: ['spinner', 'card', 'list'],
  status: ['indicator', 'segment-bar', 'tag'],
  indicator: ['badge', 'status', 'avatar'],
  countdown: ['radial-progress', 'calendar', 'stat'],
  'empty-state': ['alert', 'skeleton', 'list'],
  dialog: ['drawer', 'popover', 'alert'],
  drawer: ['dialog', 'nav-menu', 'navbar'],
  popover: ['tooltip', 'preview-card', 'dropdown-menu'],
  tooltip: ['popover', 'kbd', 'preview-card'],
  'dropdown-menu': ['context-menu', 'select', 'command'],
  'context-menu': ['dropdown-menu', 'command', 'popover'],
  menubar: ['dropdown-menu', 'navbar', 'kbd'],
  command: ['combobox', 'dropdown-menu', 'kbd'],
  'preview-card': ['popover', 'tooltip', 'link'],
  navbar: ['megamenu', 'nav-menu', 'drawer'],
  megamenu: ['navbar', 'nav-menu', 'dropdown-menu'],
  'nav-menu': ['navbar', 'megamenu', 'tree'],
  dock: ['fab', 'navbar', 'tooltip'],
  fab: ['button', 'dock', 'dropdown-menu'],
  link: ['button', 'breadcrumb', 'preview-card'],
  'skip-link': ['navbar', 'nav-menu', 'link'],
  tabs: ['toggle-group', 'accordion', 'steps'],
  accordion: ['collapsible', 'tabs', 'tree'],
  collapsible: ['accordion', 'tree', 'drawer'],
  steps: ['progress', 'timeline', 'tabs'],
  breadcrumb: ['navbar', 'pagination', 'link'],
  pagination: ['table', 'list', 'breadcrumb'],
  table: ['pagination', 'list', 'diff'],
  tree: ['nav-menu', 'collapsible', 'list'],
  stat: ['card', 'sparkline', 'table'],
  'segment-bar': ['status', 'bar-chart', 'progress'],
  'bar-chart': ['line-chart', 'donut-chart', 'table'],
  'line-chart': ['bar-chart', 'sparkline', 'stat'],
  'donut-chart': ['bar-chart', 'radial-progress', 'stat'],
  sparkline: ['line-chart', 'stat', 'table'],
  list: ['table', 'tree', 'timeline'],
  timeline: ['steps', 'list', 'chat-bubble'],
  'chat-bubble': ['avatar', 'timeline', 'list'],
  carousel: ['hover-gallery', 'stack', 'mask'],
  diff: ['text-diff', 'mockup', 'carousel'],
  'text-diff': ['diff', 'table', 'timeline'],
  'hover-gallery': ['carousel', 'hover-3d', 'mask'],
  seal: ['lotus', 'motif', 'avatar'],
  'merit-card': ['card', 'seal', 'lotus'],
  'lich-bloc': ['calendar', 'countdown', 'zodiac'],
  'li-xi': ['cau-doi', 'seal', 'lotus'],
  'cau-doi': ['li-xi', 'lich-bloc', 'seal'],
  vietqr: ['currency-input', 'stat', 'id-input'],
  lotus: ['seal', 'aura', 'motif'],
  zodiac: ['hoa-giap', 'calendar', 'seal'],
  'hoa-giap': ['zodiac', 'calendar', 'radio-group'],
  aura: ['lotus', 'hover-3d', 'text-rotate'],
  motif: ['mask', 'card', 'divider'],
  mask: ['motif', 'hover-gallery', 'avatar'],
  icon: ['vn-icon', 'button', 'nav-menu'],
  'vn-icon': ['icon', 'zodiac', 'motif'],
  'input-group': ['input', 'join', 'password-input'],
  'password-input': ['input-group', 'otp', 'input'],
  'search-input': ['input-group', 'command', 'combobox'],
  'tags-input': ['combobox', 'tag', 'input-group'],
  'time-picker': ['date-picker', 'input-group', 'calendar'],
  'color-picker': ['input-group', 'popover', 'slider'],
  'range-slider': ['slider', 'number-field', 'fieldset'],
  toolbar: ['toggle-group', 'menubar', 'join'],
  'description-list': ['table', 'list', 'stat'],
  'copy-button': ['button', 'toast', 'input-group'],
  'qr-code': ['vietqr', 'copy-button', 'card'],
  meter: ['progress', 'segment-bar', 'radial-progress'],
  tour: ['popover', 'dialog', 'tooltip'],
  lightbox: ['carousel', 'hover-gallery', 'dialog'],
  sidebar: ['nav-menu', 'navbar', 'drawer'],
  'tree-select': ['tree', 'combobox', 'address-select'],
  'transfer-list': ['checkbox', 'combobox', 'list'],
  'mention-input': ['textarea', 'combobox', 'chat-bubble'],
  'event-calendar': ['calendar', 'timeline', 'lich-bloc'],
  heatmap: ['bar-chart', 'table', 'event-calendar'],
  'scatter-chart': ['line-chart', 'bar-chart', 'heatmap'],
  'radar-chart': ['bar-chart', 'stat', 'rating'],
  'animated-number': ['stat', 'countdown', 'number-field'],
  'vn-flag': ['select', 'id-input', 'seal']
}

export const COMPONENTS = COMPONENT_GROUPS.flatMap(([, slugs]) => slugs)

/** Related component slugs of a docs entry id ('components/button', 'en/components/button'); [] for other pages. */
export function relatedSlugs(id) {
  const slug = id.replace(/^en\//, '').match(/^components\/(.+)$/)?.[1]
  return (slug && RELATED[slug]) || []
}

export const relatedTitle = (lang) => (lang === 'en' ? 'Related' : 'Liên quan')
