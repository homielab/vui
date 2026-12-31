// Checks the built tokens: both themes complete, and every text/background
// pair the components use meets WCAG 2.2 AA contrast.
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { test } from 'node:test'

const tokens = JSON.parse(await readFile(new URL('../../dist/tokens.json', import.meta.url), 'utf8'))
const { light, dark } = tokens.themes
// Every theme (dist/themes/) in both modes: [test name, values, mode, the theme's light values]
const slugs = JSON.parse(await readFile(new URL('../../dist/themes/index.json', import.meta.url), 'utf8')).map((t) => t.slug)
const MODES = []
for (const slug of slugs) {
  const { themes } = JSON.parse(await readFile(new URL(`../../dist/themes/${slug}/tokens.json`, import.meta.url), 'utf8'))
  for (const mode of ['light', 'dark']) MODES.push([`${slug} ${mode}`, themes[mode], mode])
}

function luminance(hex) {
  const n = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(n.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const c = (theme, name) => {
  const value = theme[`vui-color-${name}`]
  assert.ok(value, `missing token vui-color-${name}`)
  return value
}

const BGS = ['bg-canvas', 'bg-raised', 'bg-sunken', 'bg-fill']
const TEXT_ON_EVERY_BG = [
  'text-default',
  'text-muted',
  'primary-default',
  'accent-default',
  'success-default',
  'info-default',
  'highlight-default',
  'danger-default'
]
const ON_FILLS = [
  ['primary-on', 'primary-default'],
  ['primary-on', 'primary-hover'],
  ['accent-on', 'accent-default'],
  ['accent-on', 'accent-hover']
]
const TINTS = ['primary', 'accent', 'success', 'info', 'highlight', 'danger']

for (const [name, theme, mode] of MODES) {
  test(`${name}: same token names as the default theme`, () => {
    assert.deepEqual(Object.keys(light).sort(), Object.keys(theme).sort())
  })

  test(`${name}: text colours reach 4.5:1 on every background`, () => {
    for (const fg of TEXT_ON_EVERY_BG) {
      for (const bg of BGS) {
        const ratio = contrast(c(theme, fg), c(theme, bg))
        assert.ok(ratio >= 4.5, `${fg} on ${bg}: ${ratio.toFixed(2)}`)
      }
    }
  })

  test(`${name}: text on filled buttons reaches 4.5:1`, () => {
    for (const [fg, bg] of ON_FILLS) {
      const ratio = contrast(c(theme, fg), c(theme, bg))
      assert.ok(ratio >= 4.5, `${fg} on ${bg}: ${ratio.toFixed(2)}`)
    }
  })

  test(`${name}: tag text reaches 4.5:1 on its soft tint`, () => {
    for (const tone of TINTS) {
      const ratio = contrast(c(theme, `${tone}-default`), c(theme, `${tone}-soft`))
      assert.ok(ratio >= 4.5, `${tone} on ${tone}-soft: ${ratio.toFixed(2)}`)
    }
  })

  test(`${name}: body text reaches 4.5:1 on every soft tint (alerts)`, () => {
    for (const tone of TINTS) {
      const ratio = contrast(c(theme, 'text-default'), c(theme, `${tone}-soft`))
      assert.ok(ratio >= 4.5, `text-default on ${tone}-soft: ${ratio.toFixed(2)}`)
    }
  })

  test(`${name}: alert icons reach 3:1 on their soft tint`, () => {
    for (const tone of ['info', 'success', 'accent', 'danger']) {
      const ratio = contrast(c(theme, `${tone}-default`), c(theme, `${tone}-soft`))
      assert.ok(ratio >= 3, `${tone} icon on ${tone}-soft: ${ratio.toFixed(2)}`)
    }
  })

  test(`${name}: Mái đình marks reach 3:1 (radio hoa thị, switch knob)`, () => {
    const pairs = [
      ['primary-default', 'bg-raised'],
      ['bg-raised', 'success-default'],
      ['bg-raised', 'border-strong']
    ]
    for (const [fg, bg] of pairs) {
      const ratio = contrast(c(theme, fg), c(theme, bg))
      assert.ok(ratio >= 3, `${fg} on ${bg}: ${ratio.toFixed(2)}`)
    }
  })

  test(`${name}: chosen tab rules, dialog tiles and card tiles reach 3:1`, () => {
    const pairs = [
      // the rule under a chosen tab, navbar link or open menu
      ['primary-default', 'bg-canvas'],
      ['primary-default', 'bg-raised']
    ]
    // card and dialog tiles: tone over the band and the surface
    for (const tone of ['primary', 'accent', 'success', 'info', 'highlight']) {
      pairs.push([`${tone}-default`, 'bg-raised'], [`${tone}-default`, `${tone}-soft`])
    }
    for (const [fg, bg] of pairs) {
      const ratio = contrast(c(theme, fg), c(theme, bg))
      assert.ok(ratio >= 3, `${fg} on ${bg}: ${ratio.toFixed(2)}`)
    }
  })

  test(`${name}: Table sorted header and selected rows reach their ratios`, () => {
    const text = [
      // sorted column header on the header band
      ['primary-default', 'bg-fill'],
      // muted cells on a selected row
      ['text-muted', 'primary-soft']
    ]
    for (const [fg, bg] of text) {
      const ratio = contrast(c(theme, fg), c(theme, bg))
      assert.ok(ratio >= 4.5, `${fg} on ${bg}: ${ratio.toFixed(2)}`)
    }
    // the row's cinnabar bar and its checkbox border on the selected tint
    for (const fg of ['primary-default', 'border-strong']) {
      const ratio = contrast(c(theme, fg), c(theme, 'primary-soft'))
      assert.ok(ratio >= 3, `${fg} on primary-soft: ${ratio.toFixed(2)}`)
    }
  })

  test(`${name}: soft tints and the nested fill stand apart from the card they sit on`, () => {
    // Non-text: a chip, icon tile or selected row has to show as a shape on raised and canvas.
    // primary-soft stays at the 900 step in dark: lighter, cinnabar text on it would drop below 4.5:1.
    const min = mode === 'dark' ? 1.25 : 1.15
    for (const tone of TINTS.filter((t) => !(mode === 'dark' && t === 'primary'))) {
      const ratio = contrast(c(theme, `${tone}-soft`), c(theme, 'bg-raised'))
      assert.ok(ratio >= min, `${tone}-soft on bg-raised: ${ratio.toFixed(2)}`)
    }
    const fill = contrast(c(theme, 'bg-fill'), c(theme, 'bg-raised'))
    assert.ok(fill >= 1.2, `bg-fill on bg-raised: ${fill.toFixed(2)}`)
    if (mode === 'dark') {
      // the nested fill is lighter than the card, never a dark hole in it
      assert.ok(luminance(c(theme, 'bg-fill')) > luminance(c(theme, 'bg-raised')), 'bg-fill lighter than bg-raised')
    }
  })

  test(`${name}: a card stands apart from the page by its border`, () => {
    const border = contrast(c(theme, 'border-default'), c(theme, 'bg-raised'))
    assert.ok(border >= 2, `border-default on bg-raised: ${border.toFixed(2)}`)
    // the card is the lighter surface in both themes, the border weaker than a control's
    assert.ok(luminance(c(theme, 'bg-raised')) > luminance(c(theme, 'bg-canvas')), 'bg-raised lighter than bg-canvas')
    assert.ok(border < contrast(c(theme, 'border-strong'), c(theme, 'bg-raised')), 'border-default weaker than border-strong')
  })

  test(`${name}: control borders and focus reach 3:1`, () => {
    for (const fg of ['border-strong', 'focus']) {
      for (const bg of BGS) {
        const ratio = contrast(c(theme, fg), c(theme, bg))
        assert.ok(ratio >= 3, `${fg} on ${bg}: ${ratio.toFixed(2)}`)
      }
    }
  })

  test(`${name}: status tiles and the radial progress ring reach 3:1 on every surface`, () => {
    for (const fg of ['border-strong', 'info-default', 'success-default', 'accent-default', 'danger-default', 'primary-default']) {
      for (const bg of BGS) {
        const ratio = contrast(c(theme, fg), c(theme, bg))
        assert.ok(ratio >= 3, `${fg} on ${bg}: ${ratio.toFixed(2)}`)
      }
    }
  })
}

test('danger is not the primary colour', () => {
  for (const [name, theme] of MODES) assert.notEqual(c(theme, 'danger-default'), c(theme, 'primary-default'), name)
})

// Machado et al. (2009) simulation, severity 1, on linear RGB; distance in CIELAB.
const CVD = {
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]]
}
const toLinear = (hex) =>
  [0, 2, 4].map((i) => {
    const c = parseInt(hex.replace('#', '').slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
const lab = ([r, g, b]) => {
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  const x = f((r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047)
  const y = f(r * 0.2126 + g * 0.7152 + b * 0.0722)
  const z = f((r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883)
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)]
}
const simulate = (hex, m) => {
  const v = toLinear(hex)
  return m.map((row) => Math.min(1, Math.max(0, row[0] * v[0] + row[1] * v[1] + row[2] * v[2])))
}
const distance = (a, b) => Math.hypot(...lab(a).map((x, i) => x - lab(b)[i]))

for (const [name, theme, mode] of MODES) {
  test(`${name}: primary and danger stay apart with red-green colour blindness`, () => {
    for (const [kind, m] of Object.entries(CVD)) {
      const d = distance(simulate(c(theme, 'primary-default'), m), simulate(c(theme, 'danger-default'), m))
      assert.ok(d >= 8, `${kind}: ΔE ${d.toFixed(1)}`)
    }
  })
}

// Chart colours: categorical series readable on every surface and apart from
// their neighbour for everyone; the scales change lightness steadily.
const NORMAL = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
const lightness = (hex) => lab(toLinear(hex))[0]
for (const [name, theme, mode] of MODES) {
  const series = Array.from({ length: 8 }, (_, i) => c(theme, `chart-${i + 1}`))
  const seq = Array.from({ length: 5 }, (_, i) => c(theme, `chart-seq-${i + 1}`))
  const div = Array.from({ length: 5 }, (_, i) => c(theme, `chart-div-${i + 1}`))

  test(`${name}: chart series reach 3:1 on every background`, () => {
    series.forEach((fg, i) => {
      for (const bg of BGS) {
        const ratio = contrast(fg, c(theme, bg))
        assert.ok(ratio >= 3, `chart-${i + 1} on ${bg}: ${ratio.toFixed(2)}`)
      }
    })
  })

  test(`${name}: neighbouring chart series stay apart, also with red-green colour blindness`, () => {
    for (const [kind, m] of Object.entries({ normal: NORMAL, ...CVD })) {
      for (let i = 0; i < series.length - 1; i++) {
        const d = distance(simulate(series[i], m), simulate(series[i + 1], m))
        assert.ok(d >= 15, `${kind}: chart-${i + 1} / chart-${i + 2} ΔE ${d.toFixed(1)}`)
      }
    }
  })

  test(`${name}: the sequential scale gets stronger at every step`, () => {
    // stronger = further from the page: darker on light, lighter on dark
    const sign = mode === 'light' ? -1 : 1
    for (let i = 0; i < seq.length - 1; i++) {
      const step = sign * (lightness(seq[i + 1]) - lightness(seq[i]))
      assert.ok(step >= 8, `chart-seq-${i + 1} → ${i + 2}: ΔL ${step.toFixed(1)}`)
    }
  })

  test(`${name}: the diverging scale meets at a neutral midpoint and its two sides stay apart`, () => {
    const sign = mode === 'light' ? 1 : -1
    for (const [a, b] of [[0, 1], [1, 2], [4, 3], [3, 2]]) {
      const step = sign * (lightness(div[b]) - lightness(div[a]))
      assert.ok(step >= 8, `chart-div-${a + 1} → ${b + 1}: ΔL ${step.toFixed(1)}`)
    }
    for (const [kind, m] of Object.entries(CVD)) {
      for (const [a, b] of [[0, 4], [1, 3]]) {
        const d = distance(simulate(div[a], m), simulate(div[b], m))
        assert.ok(d >= 20, `${kind}: chart-div-${a + 1} / ${b + 1} ΔE ${d.toFixed(1)}`)
      }
    }
  })
}

test('every semantic colour has a Vietnamese description for the docs', async () => {
  const { readFile } = await import('node:fs/promises')
  const light = JSON.parse(await readFile(new URL('../../src/tokens/themes/mai-dinh/light.json', import.meta.url)))
  const vi = JSON.parse(await readFile(new URL('../../site/src/data/token-descriptions.vi.json', import.meta.url)))
  const names = []
  const walk = (n, p) => { for (const [k, v] of Object.entries(n)) { if (k.startsWith('$') || typeof v !== 'object') continue; if ('$value' in v) names.push(`vui-${[...p, k].join('-')}`); else walk(v, [...p, k]) } }
  walk(light, [])
  const colours = names.filter((n) => n.startsWith('vui-color-'))
  assert.deepEqual(colours.filter((n) => !vi[n]), [])
  assert.deepEqual(Object.keys(vi).filter((n) => !colours.includes(n)), [])
})

test('component CSS takes its colours from tokens, never a loose hex', async () => {
  const dir = new URL('../../src/css/components/', import.meta.url)
  for (const file of await readdir(dir)) {
    const css = await readFile(new URL(file, dir), 'utf8')
    assert.deepEqual(css.match(/(#|%23)[0-9a-fA-F]{3,8}\b/g) ?? [], [], file)
  }
})

test('component CSS stacks overlays by layer tokens, never a loose z-index', async () => {
  const dir = new URL('../../src/css/components/', import.meta.url)
  for (const file of await readdir(dir)) {
    const css = await readFile(new URL(file, dir), 'utf8')
    const loose = [...css.matchAll(/z-index:\s*([^;}]+)/g)].map((m) => m[1].trim()).filter((v) => !/^var\(--vui-layer-[a-z]+\)$/.test(v))
    assert.deepEqual(loose, [], file)
  }
})

test('component CSS rounds corners by tokens, never a loose radius', async () => {
  const dir = new URL('../../src/css/components/', import.meta.url)
  for (const file of await readdir(dir)) {
    const css = (await readFile(new URL(file, dir), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '')
    const loose = [...css.matchAll(/border-[a-z-]*radius:\s*([^;}]+)/g)]
      .map((m) => m[1].trim())
      .filter((v) => !/^(0|inherit|var\(--vui-[a-z0-9-]+\)|calc\(var\(--vui-[a-z0-9-]+\) - \d+px\))$/.test(v))
    assert.deepEqual(loose, [], file)
  }
})

test('avatar initials (snow) reach 4.5:1 on every hue it uses', async () => {
  const css = await readFile(new URL('../../src/css/components/avatar.css', import.meta.url), 'utf8')
  const hues = [...css.matchAll(/--vui-color-([a-z]+)-700/g)].map((m) => m[1])
  assert.ok(hues.length >= 9)
  for (const hue of hues) {
    const ratio = contrast(light['vui-color-snow'], light[`vui-color-${hue}-700`])
    assert.ok(ratio >= 4.5, `snow on ${hue}-700: ${ratio.toFixed(2)}`)
  }
})

test('mộc bản key: the glyph reaches 4.5:1 on the wood and on its lightest grain line', () => {
  for (const step of [800, 600]) {
    const ratio = contrast(light['vui-color-then-50'], light[`vui-color-then-${step}`])
    assert.ok(ratio >= 4.5, `then-50 on then-${step}: ${ratio.toFixed(2)}`)
  }
})

// [ids, classes + attributes + pseudo-classes, elements]; :not() counts as what is inside it
function specificity(selector) {
  const s = selector.replace(/:not\(/g, '(')
  return [(s.match(/#[\w-]+/g) ?? []).length, (s.match(/\.[\w-]+|\[[^\]]+\]|:[\w-]+/g) ?? []).length, (s.match(/(^|[\s>+~(])[a-z][\w-]*/g) ?? []).length]
}
const atLeast = (a, b) => a.join() === b.join() || a.findIndex((n, i) => n !== b[i]) === a.findIndex((n, i) => n > b[i])

test('a media block that overrides tokens on :root is not weaker than the system dark block', async () => {
  const css = (await readFile(new URL('../../dist/tokens.css', import.meta.url), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '')
  const blocks = [...css.matchAll(/@media\s*([^{]+)\{\s*([^{]+)\{([^}]*)\}\s*\}/g)].map((m) => ({
    query: m[1].trim(),
    selectors: m[2].split(',').map((x) => x.trim()),
    sets: /--vui-/.test(m[3]),
    at: m.index
  }))
  // Dark themes apply on screen only, so print stays light
  const dark = blocks.find((b) => b.query === 'screen and (prefers-color-scheme: dark)')
  assert.ok(dark, 'the system dark block')
  assert.equal(dark.selectors.length, 1)
  const base = specificity(dark.selectors[0])
  const others = blocks.filter((b) => b !== dark && b.query !== 'screen' && b.sets)
  assert.ok(others.some((b) => b.query === '(prefers-contrast: more)'), 'the contrast block')
  for (const block of others) {
    assert.ok(block.at > dark.at, `${block.query} comes after the system dark block`)
    const onRoot = block.selectors.filter((x) => x.includes(':root'))
    assert.ok(onRoot.length > 0, `${block.query} has a :root selector`)
    for (const selector of onRoot) assert.ok(atLeast(specificity(selector), base), `${block.query}: ${selector} is weaker than ${dark.selectors[0]}`)
    // An explicit theme: [data-theme] must not lose to [data-theme='dark'] either
    assert.ok(block.selectors.some((x) => x.startsWith('[data-theme')), `${block.query} covers [data-theme]`)
  }
})

test('alert: links and quiet buttons reach 4.5:1 on every alert tint, in both themes', async () => {
  const dir = new URL('../../src/css/components/', import.meta.url)
  const alert = (await readFile(new URL('alert.css', dir), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '')
  const rule = alert.match(/\.vui-alert :is\(([^{]*)\)\s*\{([^}]*)\}/)
  assert.ok(rule && /\.vui-link/.test(rule[1]) && /quiet/.test(rule[1]), 'the alert rule for links and quiet buttons')
  const fg = rule[2].match(/(?<![-\w])color:\s*var\(--vui-color-([\w-]+)\)/)?.[1]
  assert.ok(fg, 'the rule sets a colour token')
  const tone = await readFile(new URL('_tone.css', dir), 'utf8')
  const softs = [...tone.matchAll(/--vui-tone-soft:\s*var\(--vui-color-([\w-]+)\)/g)].map((m) => m[1])
  assert.ok(softs.length >= 4, 'every tone has a tint')
  for (const [name, theme] of MODES) {
    for (const soft of softs) {
      const ratio = contrast(c(theme, fg), c(theme, soft))
      assert.ok(ratio >= 4.5, `${name}: ${fg} on ${soft}: ${ratio.toFixed(2)}`)
    }
  }
})

test('print stays light: the dark tokens apply on screen only', async () => {
  const css = (await readFile(new URL('../../dist/tokens.css', import.meta.url), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '')
  const screen = [...css.matchAll(/@media\s*screen\b[^{]*\{\s*([^{]+)\{/g)].map((m) => m[1].trim())
  assert.ok(screen.includes("[data-theme='dark']"), 'the explicit dark theme sits in @media screen')
  assert.ok(screen.some((s) => s.startsWith(':root')), 'the system dark theme sits in @media screen')
  const outside = css.replace(/@media[^{]*\{(?:[^{}]*\{[^}]*\})*\s*\}/g, '')
  assert.doesNotMatch(outside, /\[data-theme='dark'\]/)
})

test('CSS font-size tokens use rem matching dist/tokens.json px values (16px base)', async () => {
  const css = await readFile(new URL('../../dist/tokens.css', import.meta.url), 'utf8')
  const entries = Object.entries(light).filter(([name]) => name.startsWith('vui-font-size-'))
  assert.ok(entries.length >= 8)
  for (const [name, pxVal] of entries) {
    assert.match(pxVal, /^\d+(?:\.\d+)?px$/, `tokens.json keeps px for ${name}`)
    const want = `${Number.parseFloat(pxVal) / 16}rem`
    assert.ok(css.includes(`--${name}: ${want};`), `tokens.css should have --${name}: ${want}`)
  }
  const dir = new URL('../../src/css/components/', import.meta.url)
  for (const file of await readdir(dir)) {
    const src = (await readFile(new URL(file, dir), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '')
    assert.deepEqual(src.match(/font-size:\s*[^;}]*\b\d+(?:\.\d+)?px\b/g) ?? [], [], file)
  }
})

test('merit card: title and name reach 4.5:1 on the paper and on its sunburst rays', async () => {
  const css = await readFile(new URL('../../src/css/components/merit-card.css', import.meta.url), 'utf8')
  const tones = [...css.matchAll(/--vui-merit-tone:\s*var\(--vui-color-([\w-]+)\)/g)].map((m) => m[1])
  const rays = [...css.matchAll(/--vui-merit-ray:\s*var\(--vui-color-([\w-]+)\)/g)].map((m) => m[1])
  assert.equal(tones.length, 2)
  assert.equal(rays.length, 2)
  const paper = light['vui-color-then-50']
  const mix = (a, b, p) => {
    const parse = (h) => [0, 2, 4].map((i) => parseInt(h.slice(1 + i, 3 + i), 16))
    const [pa, pb] = [parse(a), parse(b)]
    return '#' + pa.map((x, i) => Math.round(x * p + pb[i] * (1 - p)).toString(16).padStart(2, '0')).join('')
  }
  for (let i = 0; i < tones.length; i++) {
    const fg = light[`vui-color-${tones[i]}`]
    const ray = mix(light[`vui-color-${rays[i]}`], paper, 0.6)
    assert.ok(contrast(fg, paper) >= 4.5, `${tones[i]} on then-50: ${contrast(fg, paper).toFixed(2)}`)
    assert.ok(contrast(fg, ray) >= 4.5, `${tones[i]} on ${rays[i]} ray: ${contrast(fg, ray).toFixed(2)}`)
  }
})

test('lì xì and câu đối: text reaches 4.5:1 on their red paper', async () => {
  const pairs = {
    'li-xi': [['ink', 'ground'], ['flap', 'ink'], ['gold', 'flap', 3], ['gold', 'ground', 3]],
    'cau-doi': [['ink', 'paper'], ['edge', 'paper', 3]]
  }
  for (const [name, list] of Object.entries(pairs)) {
    const css = await readFile(new URL(`../../src/css/components/${name}.css`, import.meta.url), 'utf8')
    const color = (part) => light[css.match(new RegExp(`--vui-${name}-${part}:\\s*var\\(--(vui-color-[\\w-]+)\\)`))[1]]
    for (const [fg, bg, min = 4.5] of list) {
      const ratio = contrast(color(fg), color(bg))
      assert.ok(ratio >= min, `${name}: ${fg} on ${bg}: ${ratio.toFixed(2)}`)
    }
  }
})

test('heatmap: the number in a cell reads at 4.5:1 on each of the five steps', () => {
  // What heatmap.css does: step 3 lets a fifth of the surface through, steps 4 and 5 take the light text
  const over = (top, under, share) => {
    const parts = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
    const [a, b] = [parts(top), parts(under)]
    return `#${a.map((n, i) => Math.round(n * share + b[i] * (1 - share)).toString(16).padStart(2, '0')).join('')}`
  }
  for (const [name, theme] of MODES) {
    for (const step of [1, 2, 3, 4, 5]) {
      const text = c(theme, step > 3 ? 'bg-raised' : 'text-default')
      for (const surface of ['bg-canvas', 'bg-raised']) {
        const cell = step === 3 ? over(c(theme, 'chart-seq-3'), c(theme, surface), 0.8) : c(theme, `chart-seq-${step}`)
        assert.ok(contrast(text, cell) >= 4.5, `${name}: step ${step} on ${surface} is ${contrast(text, cell).toFixed(2)}`)
      }
    }
  }
})
