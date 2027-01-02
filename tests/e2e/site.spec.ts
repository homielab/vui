import AxeBuilder from '@axe-core/playwright'
import { readdirSync, readFileSync } from 'node:fs'

import { expect, test } from '@playwright/test'

// Folded code is cut off under its "show all" button, which axe takes for the
// background of the hidden lines: check the code unfolded.
const unfoldCode = (page: import('@playwright/test').Page) =>
  page.evaluate(() => document.querySelectorAll('.vui-preview-code[data-folded]').forEach((el) => el.removeAttribute('data-folded')))

const PAGES = ['/', '/fonts/', '/en/fonts/', '/colors/', '/chart-colors/', '/components/button/', '/components/input/', '/components/icon/', '/en/components/icon/', '/components/vn-icon/', '/en/components/vn-icon/', '/components/input-group/', '/components/description-list/', '/components/meter/', '/components/qr-code/', '/components/heatmap/', '/components/scatter-chart/', '/components/radar-chart/', '/components/event-calendar/', '/ai-skill/', '/forms/', '/motion/', '/motifs/', '/editor-themes/', '/customize/', '/en/']

for (const theme of ['light', 'dark'] as const) {
  test.describe(`${theme} theme`, () => {
    test.use({ colorScheme: theme })

    for (const path of PAGES) {
      test(`${path} passes axe (WCAG 2.2 AA)`, async ({ page }, info) => {
        await page.goto(path)
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
        await unfoldCode(page)
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze()
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`)).toEqual([])
        await page.screenshot({ path: info.outputPath(`${theme}${path.replaceAll('/', '_')}.png`), fullPage: true })
      })
    }
  })
}

test('the landing page shows the village by day and by night, and the seal', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.vui-hero .land')).toHaveCount(2)
  await expect(page.locator('.vui-hero .vui-seal')).toBeVisible()
  await expect(page.locator('.vui-hero-today')).not.toBeEmpty()
})

// The line and the calendar say the same thing: daylight is the last day of the year, night is Tết
for (const theme of ['light', 'dark'] as const) {
  test(`the seal and the calendar sheet move together (${theme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme })
    await page.goto('/')
    const cut = () => page.locator('.vui-hero-line').evaluate((el) => getComputedStyle(el).clipPath)
    const sheet = page.locator('.vui-hero-bloc .top')
    const button = page.locator('.vui-hero-bloc button')
    const range = page.locator('.vui-hero-range')
    const before = await cut()
    await expect(sheet).toBeVisible()

    await button.click()
    await expect(sheet).toBeHidden()
    await expect.poll(cut).not.toEqual(before)
    await button.click()
    await expect(sheet).toBeVisible()
    await expect.poll(cut).toEqual(before)

    await range.press(theme === 'light' ? 'Home' : 'End')
    await expect(sheet).toBeHidden()
    await range.press(theme === 'light' ? 'End' : 'Home')
    await expect(sheet).toBeVisible()
  })
}

// Scenes start hidden and play when scrolled to: every one must end up shown,
// and with reduced motion nothing may be hidden in the first place.
for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`every scene of the landing page ends up visible (motion: ${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await page.goto('/')
    if (reducedMotion === 'no-preference') {
      for (const scene of await page.locator('[data-scene], .vui-home > .sl-heading-wrapper, .vui-home > p').all()) {
        // To the middle: a scene waits while it only shows at the very bottom of the window
        await scene.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
        await expect(scene).toHaveClass(/is-seen/)
      }
    }
    const hidden = () =>
      page.evaluate(() =>
        [...document.querySelectorAll('.vui-hero h1 span, .vui-home :is(h2, p, a, img, li, .sheet svg, .photo, .became, .vui-zodiac, .vui-calendar-day, .vui-vietqr path)')]
          .filter((el) => !el.closest('.sl-anchor-link') && getComputedStyle(el).display !== 'none' && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
          .map((el) => el.outerHTML.slice(0, 80))
      )
    await expect.poll(hidden).toEqual([])
    // The marks of Nguyễn end as one real letter, which the slider then sets in another weight
    await expect(page.locator('.home-font .letter b')).toHaveCSS('opacity', '1')
    await expect(page.locator('.home-font .tilde')).toBeHidden()
    await page.locator('#home-weight').press('Home')
    await expect(page.locator('.home-font .word')).toHaveCSS('font-weight', '100')
    await expect(page.locator('#home-money')).toHaveValue('2.000.000')
    await expect(page.locator('#home-money-words')).toHaveText('Hai triệu đồng')
  })
}

test('the marks of Nguyễn land one after the other', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const scene = page.locator('.home-font')
  await scene.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect(scene).toHaveClass(/is-seen/)
  const shown = (time: number) =>
    scene.evaluate((el, time) => {
      for (const animation of el.getAnimations({ subtree: true })) {
        animation.pause()
        animation.currentTime = time
      }
      return ['b', '.hat', '.tilde'].filter((part) => el.querySelector(`.letter ${part}`)!.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
    }, time)
  expect(await shown(100)).toEqual([])
  expect(await shown(1000)).toEqual(['.hat'])
  expect(await shown(1700)).toEqual(['.hat', '.tilde'])
  expect(await shown(3000)).toEqual(['b'])
})

test('previews show both themes side by side', async ({ page }) => {
  await page.goto('/components/button/')
  const panes = page.locator('.vui-preview-pane')
  await expect(panes.first()).toHaveAttribute('data-theme', 'light')
  await expect(panes.nth(1)).toHaveAttribute('data-theme', 'dark')
  const [light, dark] = await panes.evaluateAll((els) => els.slice(0, 2).map((el) => getComputedStyle(el).backgroundColor))
  expect(light).not.toEqual(dark)
})

test('motifs render as masks', async ({ page }) => {
  await page.goto('/motifs/')
  const mask = await page.locator('.vui-motif-hoa-thi').first().evaluate((el) => getComputedStyle(el).maskImage)
  expect(mask).toContain('data:image/svg+xml')
})

// No line of hero text runs under the calendar or into the other theme's half, at any width.
for (const theme of ['light', 'dark'] as const) {
  for (const width of [360, 390, 768, 820, 1024, 1440, 2200]) {
    test(`hero text clears the calendar and the line at ${width}px (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme })
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/')
      const hits = await page.evaluate(() => {
        const out: string[] = []
        const hero = document.querySelector('.vui-hero')!.getBoundingClientRect()
        const bloc = document.querySelector('.vui-hero-bloc')!.getBoundingClientRect()
        const stacked = document.querySelector('.vui-hero-stage')!.getBoundingClientRect().bottom < hero.bottom - 1
        // Where the line crosses the hero's top and bottom edge
        const corners = getComputedStyle(document.querySelector('.vui-hero-line')!).clipPath.slice('polygon('.length, -1).split(', ')
        const [top, bottom] = [corners[0], corners[2]].map((corner) => corner.slice(0, corner.lastIndexOf(' ')))
        const probe = document.createElement('i')
        probe.style.position = 'absolute'
        document.querySelector('.vui-hero-stage')!.append(probe)
        const x = (left: string) => ((probe.style.left = left), probe.getBoundingClientRect().left)
        const [x0, x1] = [x(top), x(bottom)]
        for (const el of document.querySelectorAll('.vui-hero h1, .vui-hero-text > p, .vui-hero-actions a')) {
          const range = document.createRange()
          range.selectNodeContents(el)
          for (const r of range.getClientRects()) {
            if (!r.width) continue
            const name = el.textContent!.trim().slice(0, 24)
            if (r.right > bloc.left && r.left < bloc.right && r.bottom > bloc.top && r.top < bloc.bottom) out.push(`calendar: ${name}`)
            if (!stacked && r.right > x0 + ((x1 - x0) * (r.bottom - hero.top)) / hero.height) out.push(`line: ${name}`)
          }
        }
        return out
      })
      expect(hits).toEqual([])
    })
  }
}

// The landing block on a phone: the lotus may fill the screen, but no header
// control (language select, theme toggle, links, buttons) sits on top of it.
for (const width of [360, 390]) {
  test(`landing block header controls clear the lotus at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/landing/')
    const hits = await page.evaluate(() => {
      const out: string[] = []
      for (const lotus of document.querySelectorAll('.vui-preview-pane .vui-lotus')) {
        const pane = lotus.closest('.vui-preview-pane')!
        const disc = lotus.getBoundingClientRect()
        const cx = disc.x + disc.width / 2
        const cy = disc.y + disc.height / 2
        const r = disc.width / 2
        for (const el of pane.querySelectorAll('.vui-navbar :is(a, button, select, input)')) {
          const rect = el.getBoundingClientRect()
          if (!rect.width) continue
          const nx = Math.max(rect.left, Math.min(cx, rect.right))
          const ny = Math.max(rect.top, Math.min(cy, rect.bottom))
          if (Math.hypot(nx - cx, ny - cy) < r) out.push((el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 24))
        }
      }
      return out
    })
    expect(hits).toEqual([])
  })
}

// Basic finish checks, on every page, at phone and desktop widths.
const ALL_PAGES = ['/', '/getting-started/', '/showcase/', '/en/showcase/', '/changelog/', '/en/changelog/', '/examples/', '/en/examples/', '/frameworks/', '/en/frameworks/', '/principles/', '/colors/', '/chart-colors/', '/typography/', '/fonts/', '/en/fonts/', '/vietnam-ui-sans/', '/en/vietnam-ui-sans/', '/vietnam-ui-mono/', '/en/vietnam-ui-mono/', '/vietnam-ui-serif/', '/en/vietnam-ui-serif/', '/vietnam-ui-sign/', '/en/vietnam-ui-sign/', '/tokens/', '/themes/', '/en/themes/', '/theming/', '/customize/', '/motifs/',
  '/components/button/', '/components/card/', '/components/input/', '/components/input-group/', '/components/description-list/', '/components/lightbox/', '/components/toolbar/', '/components/event-calendar/', '/components/heatmap/', '/components/scatter-chart/', '/components/radar-chart/', '/components/transfer-list/', '/components/tree-select/', '/tailwind/', '/react/', '/admin/', '/en/admin/', '/editor-themes/', '/wallpapers/', '/en/wallpapers/', '/ai-skill/', '/forms/', '/en/forms/', '/motion/', '/en/motion/', '/blocks/', '/app-screens/', '/landing/', '/commerce/', '/lunar-blocks/', '/native/', '/en/', '/en/colors/', '/en/blocks/', '/en/app-screens/', '/en/landing/', '/en/commerce/', '/en/lunar-blocks/', '/en/native/',
  '/tools/lunar-converter/', '/tools/money-to-words/', '/tools/vietqr/', '/tools/can-chi/', '/en/tools/lunar-converter/', '/en/tools/money-to-words/', '/en/tools/vietqr/', '/en/tools/can-chi/', '/tools/tet-countdown/', '/tools/tet-card/', '/tools/remove-marks/', '/tools/old-provinces/', '/tools/cccd/', '/en/tools/tet-countdown/', '/en/tools/tet-card/', '/en/tools/remove-marks/', '/en/tools/old-provinces/', '/en/tools/cccd/', '/tools/lich-am-2027/', '/en/tools/lich-am-2027/']

for (const width of [360, 1280]) {
  test(`no page scrolls sideways or cuts header labels at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const path of ALL_PAGES) {
      await page.goto(path)
      const problems = await page.evaluate(() => {
        const out: string[] = []
        const W = document.documentElement.clientWidth
        if (window.scrollX !== 0 || (window.scrollTo(400, 0), window.scrollX) !== 0) out.push('page scrolls sideways')
        // Every element in the content stays inside the viewport, unless an
        // ancestor scrolls or clips it on purpose (tables, code, the hero).
        for (const el of document.querySelectorAll('main *')) {
          const r = el.getBoundingClientRect()
          if (!r.width) continue
          let a = el.parentElement, held = false
          while (a && a !== document.body) { if (getComputedStyle(a).overflowX !== 'visible') { held = true; break } a = a.parentElement }
          if (!held && (r.right > W + 1 || r.left < -1)) out.push(`overflows: ${el.tagName} ${el.className}`)
        }
        const ctx = document.createElement('canvas').getContext('2d')!
        for (const s of document.querySelectorAll<HTMLSelectElement>('header select')) {
          if (!s.offsetWidth) continue
          const cs = getComputedStyle(s)
          ctx.font = cs.font
          const room = s.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
          const text = s.options[s.selectedIndex].text
          if (ctx.measureText(text).width > room + 0.5) out.push(`header select cut: ${text}`)
        }
        return [...new Set(out)].slice(0, 5)
      })
      expect(problems, path).toEqual([])
    }
  })
}

test('code keeps the characters typed (no ligatures)', async ({ page }) => {
  await page.goto('/theming/')
  const lig = await page.locator('.expressive-code code').first().evaluate((el) => getComputedStyle(el).fontVariantLigatures)
  expect(lig).toBe('none')
})

test('a wrapped h2 has one rule under the whole heading', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 })
  await page.goto('/principles/')
  const h2 = page.locator('.sl-markdown-content h2').nth(1)
  expect(await h2.evaluate((el) => getComputedStyle(el).borderBottomStyle)).toBe('none')
  expect(await h2.evaluate((el) => getComputedStyle(el.parentElement!).borderBottomStyle)).toBe('solid')
})

test('the lotus takes the colour of its own theme panel, not the page', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/components/lotus/')
  const colours = await page.evaluate(() =>
    ['light', 'dark'].map((t) => {
      const pane = document.querySelector(`.sl-markdown-content [data-theme='${t}']`)!
      const probe = document.createElement('span')
      probe.style.color = 'var(--vui-color-primary-default)'
      pane.append(probe)
      const primary = getComputedStyle(probe).color
      probe.style.color = 'var(--vui-color-gold)'
      const gold = getComputedStyle(probe).color
      probe.remove()
      return [getComputedStyle(pane.querySelector('.vui-lotus')!).color, t === 'light' ? primary : gold]
    })
  )
  for (const [actual, expected] of colours) expect(actual).toBe(expected)
})

// Every component page, both themes: axe (WCAG 2.2 AA) on the live previews.
const COMPONENT_PAGES = readdirSync(new URL('../../site/src/content/docs/components/', import.meta.url))
  .filter((f) => f.endsWith('.mdx'))
  .map((f) => `/components/${f.replace('.mdx', '')}/`)
  .concat('/themes/', '/en/themes/', '/vietnam-ui-sans/', '/en/vietnam-ui-sans/', '/vietnam-ui-mono/', '/en/vietnam-ui-mono/', '/vietnam-ui-serif/', '/en/vietnam-ui-serif/', '/vietnam-ui-sign/', '/en/vietnam-ui-sign/', '/blocks/', '/en/blocks/', '/app-screens/', '/en/app-screens/', '/landing/', '/en/landing/', '/commerce/', '/en/commerce/', '/lunar-blocks/', '/en/lunar-blocks/')
  .concat(['lunar-converter', 'money-to-words', 'vietqr', 'can-chi', 'tet-countdown', 'tet-card', 'remove-marks', 'old-provinces', 'cccd', 'lich-am-2027', 'lich-am-2028'].flatMap((tool) => [`/tools/${tool}/`, `/en/tools/${tool}/`]))

for (const theme of ['light', 'dark'] as const) {
  test(`every component page passes axe (${theme})`, async ({ page }) => {
    test.setTimeout(300_000)
    await page.emulateMedia({ colorScheme: theme })
    const failures: string[] = []
    for (const path of COMPONENT_PAGES) {
      await page.goto(path)
      // A disabled Previous / Next is an inactive control (exempt from WCAG 1.4.3), but a span, so axe can't tell
      await unfoldCode(page)
      const results = await new AxeBuilder({ page }).include('.sl-markdown-content').exclude('.vui-page[data-disabled]').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
      for (const v of results.violations) failures.push(`${path} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 2).join(', ')}`)
    }
    expect(failures).toEqual([])
  })
}

// The React islands (src/demos): hydrate, open, and pass axe with the popup open.
// Each check looks at what only the live demo does (the static examples share its text).
const DEMOS: [string, (page: import('@playwright/test').Page) => Promise<void>][] = [
  ['/components/hoa-giap/', async (page) => {
    const demo = page.locator('.vui-react-demo')
    await demo.getByRole('radio', { checked: true }).focus()
    await page.keyboard.press('ArrowDown')
    await expect(demo.getByRole('status')).toContainText('Tân Mùi (1991)')
  }],
  ['/components/dialog/', async (page) => {
    await page.locator('.vui-react-demo').getByRole('button', { name: 'Xoá thành viên' }).click()
    await expect(page.locator('[role=dialog]:focus-within')).toBeVisible()
  }],
  ['/components/toast/', async (page) => {
    const toasts = await page.locator('.vui-toast').count()
    await page.locator('.vui-react-demo').getByRole('button', { name: 'Thêm thành viên' }).click()
    await expect(page.locator('.vui-toast')).toHaveCount(toasts + 1)
  }],
  ['/components/combobox/', async (page) => {
    const input = page.locator('.vui-react-demo').getByRole('combobox', { name: 'Quê quán' })
    await input.fill('da')
    await expect(input).toHaveAttribute('aria-expanded', 'true')
  }],
  ['/components/address-select/', async (page) => {
    const demo = page.locator('.vui-react-demo')
    const province = demo.getByRole('combobox', { name: 'Tỉnh, thành phố' })
    await province.fill('hn')
    await page.getByRole('option', { name: 'Hà Nội' }).click()
    // The wards of the province arrive: the second field opens up
    await expect(demo.getByRole('combobox', { name: 'Phường, xã, đặc khu' })).toBeEnabled()
  }],
  ['/components/lich-bloc/', async (page) => {
    const demo = page.locator('.vui-react-demo')
    // The sheet starts on the last day of Ất Tỵ; any day after it is in the year Bính Ngọ
    await expect(async () => {
      await demo.getByRole('button', { name: 'Ngày sau' }).press('Enter')
      await expect(demo.getByRole('img', { name: /Bính Ngọ/ })).toBeVisible({ timeout: 500 })
    }).toPass()
  }],
  ['/components/menubar/', async (page) => {
    const bar = page.locator('.vui-react-demo').getByRole('menubar')
    // Right moves along the bar; with a menu open it opens the next one
    await expect(async () => {
      await bar.getByRole('menuitem', { name: 'Tệp' }).press('ArrowDown')
      await expect(page.getByRole('menuitem', { name: 'Lưu' })).toBeVisible({ timeout: 500 })
    }).toPass()
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('menuitem', { name: 'Hoàn tác' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(bar.getByRole('menuitem', { name: 'Sửa' })).toBeFocused()
    await expect(page.getByRole('menu')).toHaveCount(0)
  }],
  ['/components/resizable/', async (page) => {
    const handle = page.locator('.vui-react-demo').getByRole('separator', { name: 'Đổi cỡ khung: Các chi' })
    await expect(async () => {
      await handle.press('End')
      await expect(handle).toHaveAttribute('aria-valuenow', '50', { timeout: 500 })
    }).toPass()
    // Dragging far past the minimum folds the pane
    const box = (await handle.boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x - 600, box.y + box.height / 2, { steps: 5 })
    await page.mouse.up()
    await expect(handle).toHaveAttribute('aria-valuenow', '0')
  }],
  ['/components/date-picker/', async (page) => {
    await page.locator('.vui-react-demo').getByRole('textbox', { name: 'Ngày họp họ' }).press('ArrowDown')
    await expect(page.locator('.vui-calendar:focus-within')).toBeVisible()
  }],
  ['/components/time-picker/', async (page) => {
    const input = page.locator('.vui-react-demo').getByRole('textbox', { name: 'Giờ khám' })
    await input.fill('8h30')
    await input.press('ArrowDown')
    await expect(page.getByRole('menuitemradio', { name: '08:30' })).toBeFocused()
  }],
  ['/components/color-picker/', async (page) => {
    await page.locator('.vui-react-demo').getByRole('button', { name: 'Chọn màu' }).click()
    const area = (await page.locator('.vui-color-area').boundingBox())!
    await page.mouse.click(area.x + area.width - 1, area.y + 1)
    await expect(page.locator('.vui-react-demo').getByRole('textbox', { name: 'Màu của nhánh' })).toHaveValue(/^#f/)
  }],
  ['/components/range-slider/', async (page) => {
    const to = page.locator('.vui-react-demo').getByRole('slider', { name: 'Đến' })
    await to.press('End')
    await expect(to).toHaveAttribute('aria-valuetext', '5 tr')
  }],
  ['/components/tags-input/', async (page) => {
    const demo = page.locator('.vui-react-demo')
    await demo.getByRole('textbox', { name: 'Nhãn bài viết' }).pressSequentially('phở bò,')
    await expect(demo.getByRole('button', { name: 'Bỏ phở bò' })).toBeVisible()
  }],
  ['/components/password-input/', async (page) => {
    const demo = page.locator('.vui-react-demo')
    await demo.getByLabel('Mật khẩu mới').fill('mười hai ký tự')
    await demo.getByRole('button', { name: 'Hiện mật khẩu' }).click()
    await expect(demo.getByRole('textbox', { name: 'Mật khẩu mới' })).toHaveAttribute('type', 'text')
  }],
  ['/components/search-input/', async (page) => {
    const demo = page.locator('.vui-react-demo')
    await demo.getByRole('searchbox').fill('duc')
    await expect(demo.getByRole('status')).toHaveText('Trần Đức Bình')
  }],
  ['/components/toolbar/', async (page) => {
    await page.locator('.vui-react-demo').getByRole('button', { name: 'Thêm…' }).click()
    await expect(page.getByRole('menuitem', { name: 'Chèn bảng' })).toBeVisible()
  }],
  ['/components/copy-button/', async (page) => {
    await expect(page.locator('.vui-react-demo').getByRole('button', { name: 'Chép mã đơn DH-1024' })).toBeVisible()
  }],
  ['/components/lightbox/', async (page) => {
    await page.locator('.vui-react-demo').getByRole('button').first().click()
    await expect(page.locator('.vui-lightbox:focus-within')).toBeVisible()
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('dialog').getByRole('img', { name: 'Hoa sen hồng' })).toBeVisible()
  }],
  ['/components/tree-select/', async (page) => {
    const demo = page.locator('.vui-react-demo')
    await demo.getByRole('button', { name: /Khoa khám/ }).click()
    await page.getByRole('treeitem', { name: 'Hô hấp' }).click()
    await expect(demo.getByRole('button', { name: /Khoa khám.*Hô hấp/ })).toBeVisible()
    await demo.getByRole('button', { name: /Nhận tin từ/ }).click()
    await page.getByRole('searchbox').fill('chinh hinh')
    await expect(page.getByRole('treeitem', { name: 'Chấn thương chỉnh hình' })).toBeVisible()
  }],
  ['/components/transfer-list/', async (page) => {
    const demo = page.locator('.vui-react-demo')
    await demo.getByRole('checkbox', { name: 'Ngày sinh' }).check()
    await demo.getByRole('button', { name: 'Thêm' }).click()
    await expect(demo.getByRole('group', { name: /Sẽ in/ }).getByRole('checkbox', { name: 'Ngày sinh' })).toBeVisible()
  }],
  ['/components/mention-input/', async (page) => {
    await page.locator('.vui-react-demo textarea').pressSequentially('Nhờ @duc')
    await expect(page.getByRole('listbox', { name: 'Người có thể nhắc' }).getByRole('option')).toHaveCount(2)
  }],
  ['/components/event-calendar/', async (page) => {
    const demo = page.locator('.vui-react-demo')
    await demo.getByRole('button', { name: 'Tuần' }).click()
    await expect(demo.getByRole('region', { name: /14 tháng 2/ })).toBeVisible()
  }],
  ['/components/animated-number/', async (page) => {
    const demo = page.locator('.vui-react-demo')
    await demo.getByRole('button', { name: 'Tăng' }).click()
    await expect(demo.locator('.vui-animated-number > [aria-hidden]')).toHaveText(/255\.000/)
  }],
  ['/components/tour/', async (page) => {
    await page.locator('.vui-react-demo').getByRole('button', { name: 'Xem hướng dẫn' }).click()
    await page.getByRole('button', { name: 'Tiếp' }).click()
    await expect(page.getByRole('dialog', { name: 'Thêm người mới' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Tiếp' })).toBeFocused()
  }]
]

for (const theme of ['light', 'dark'] as const) {
  for (const [path, open] of DEMOS) {
    test(`React demo on ${path} opens and passes axe (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme })
      await page.goto(path)
      // client:visible: the demo itself must come into view (the figure is tall with its code)
      await page.locator('.vui-react-demo .vui-preview-pane').scrollIntoViewIfNeeded()
      await expect(page.locator('.vui-react-demo astro-island')).not.toHaveAttribute('ssr')
      await open(page)
      // An open combobox hides the rest of the page from screen readers on purpose
      // (Base UI); Tab closes it first, so the hidden links are never reached.
      await unfoldCode(page)
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .disableRules(path.includes('combobox') ? ['aria-hidden-focus'] : [])
        .analyze()
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`)).toEqual([])
    })
  }
}

test('scatter chart: each mark is drawn where its number is', async ({ page }) => {
  await page.goto('/components/scatter-chart/')
  const off = await page.locator('.vui-react-demo .vui-scatter-point').evaluateAll((points) =>
    points.map((point) => {
      const [target, mark] = ['.vui-scatter-target', '.vui-chart-symbol'].map((part) => point.querySelector(part)!.getBoundingClientRect())
      return Math.hypot(target.x + target.width / 2 - mark.x - mark.width / 2, target.y + target.height / 2 - mark.y - mark.height / 2)
    })
  )
  expect(off.length).toBe(10)
  expect(Math.max(...off)).toBeLessThan(1.5)
})

test('an accordion slides open, and opens at once with reduced motion', async ({ page }) => {
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    await page.emulateMedia({ reducedMotion })
    await page.goto('/components/accordion/')
    // The heights of a closed item in the frames after it opens
    const heights = await page.locator('.vui-accordion-item:not([open])').first().evaluate(async (item: HTMLDetailsElement) => {
      const seen = [item.offsetHeight]
      item.open = true
      for (let i = 0; i < 40; i++) {
        await new Promise(requestAnimationFrame)
        seen.push(item.offsetHeight)
      }
      return seen
    })
    const between = heights.filter((height) => height > heights[0] + 1 && height < heights.at(-1)! - 1)
    expect(heights.at(-1)).toBeGreaterThan(heights[0])
    expect(between.length > 0).toBe(reducedMotion === 'no-preference')
  }
})

// Long content: the buttons at the bottom stay in view, and never cover the field in use
for (const [side, height] of [['end', 700], ['bottom', 700], ['end', 340]] as const) {
  test(`drawer buttons stay in view over long content (${side}, ${height}px tall)`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height })
    await page.goto('/components/drawer/')
    await page.evaluate((side) => {
      const drawer = document.querySelector<HTMLDialogElement>('dialog.vui-drawer')!
      drawer.dataset.side = side
      const field = drawer.querySelector('.vui-check')!
      for (let i = 0; i < 30; i++) field.after(field.cloneNode(true))
      drawer.showModal()
    }, side)
    const drawer = page.locator('dialog.vui-drawer[open]')
    const button = drawer.locator('.vui-drawer-actions .vui-btn')
    if (height < 384) {
      // No room to spare: the buttons scroll with the content
      await expect(button).not.toBeInViewport()
      await drawer.evaluate((el) => el.scrollTo(0, el.scrollHeight))
      await expect(button).toBeInViewport({ ratio: 1 })
      return
    }
    await expect(button).toBeInViewport({ ratio: 1 })
    const fields = drawer.locator('input')
    await fields.first().focus()
    for (let i = 1; i < (await fields.count()); i++) {
      await page.keyboard.press('Tab')
      const gap = await drawer.evaluate((el) => el.querySelector('.vui-drawer-actions')!.getBoundingClientRect().top - document.activeElement!.getBoundingClientRect().bottom)
      expect(gap, `field ${i + 1}`).toBeGreaterThan(0)
    }
    await drawer.evaluate((el) => el.scrollTo(0, el.scrollHeight))
    await expect(button).toBeInViewport({ ratio: 1 })
  })
}

test('closed dialogs, drawers and popovers stay hidden until opened', async ({ page }) => {
  for (const path of ['/components/dialog/', '/components/drawer/', '/components/popover/']) {
    await page.goto(path)
    const visible = await page.evaluate(() =>
      [...document.querySelectorAll('dialog:not([open]), [popover]:not(:popover-open)')]
        .filter((el) => getComputedStyle(el).display !== 'none')
        .map((el) => el.className)
    )
    expect(visible, path).toEqual([])
  }
  // ...and the drawer opens when asked
  await page.goto('/components/drawer/')
  await page.locator('.vui-preview').nth(1).getByRole('button').first().click()
  await expect(page.locator('dialog.vui-drawer[open]')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog.vui-drawer[open]')).toHaveCount(0)
})

test('llms.txt lists every English page and llms-full.txt carries each one', async ({ request }) => {
  const docs = new URL('../../site/src/content/docs/en/', import.meta.url)
  const pages = (readdirSync(docs, { recursive: true }) as string[])
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => `/en/${f.replace(/(^|\/)index\.mdx$/, '$1').replace(/\.mdx$/, '/')}`.replace(/\/+$/, '/'))
  const index = await (await request.get('/llms.txt')).text()
  const full = await (await request.get('/llms-full.txt')).text()
  const links = [...index.matchAll(/\]\((https?:\/\/[^)]+)\)/g)].map((m) => new URL(m[1]).pathname)
  for (const path of pages) {
    expect(links, `${path} in llms.txt`).toContain(path.replace(/\/$/, '.md'))
    expect(full, `${path} in llms-full.txt`).toContain(`/${path.slice(1)}\n`)
  }
  for (const path of links) expect((await request.get(path)).status(), path).toBe(200)
})

// The sky behind a chapter is right only while it is on screen: a tall window, one part of a chapter after another
for (const theme of ['light', 'dark'] as const) {
  test(`every part of the showcase passes axe on screen (${theme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 1280, height: 2200 })
    await page.goto('/showcase/')
    const parts = await page.evaluate(() => {
      const all = [...document.querySelectorAll('.show .chapter > *, .show .all')]
      all.forEach((el, i) => (el.id ||= `part-${i}`))
      return all.map((el) => el.id)
    })
    expect(parts.length).toBeGreaterThan(20)
    for (const id of parts) {
      await page.evaluate((id) => document.getElementById(id)!.scrollIntoView({ block: 'center', behavior: 'instant' }), id)
      // Two frames: the scroll handler sets the hour in the first
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
      const results = await new AxeBuilder({ page }).include(`#${id}`).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
      expect(results.violations.map((v) => `${id} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 4).join(', ')}`)).toEqual([])
    }
  })
}

test('the showcase goes from day to night, its scenes answering', async ({ page }) => {
  await page.goto('/en/showcase/')
  const world = page.locator('.show .world')
  const sky = () => world.evaluate((el) => getComputedStyle(el).backgroundColor)
  const dawn = await sky()

  // A scene answers once its island has started
  const start = async (scene: string) => {
    await page.locator(scene).scrollIntoViewIfNeeded()
    await expect(page.locator('astro-island[ssr]').filter({ has: page.locator(scene) })).toHaveCount(0)
  }
  await start('.tear')
  await page.getByRole('button', { name: 'Tear off today' }).click()
  await expect(page.getByRole('button', { name: 'Put the sheet back' })).toBeVisible()

  const market = page.locator('.market')
  await start('.market')
  const code = () => market.locator('.vui-vietqr path').first().getAttribute('d')
  const [total, before] = [await market.locator('.total strong').innerText(), await code()]
  await market.getByRole('button', { name: /increase/i }).first().click()
  await expect(market.locator('.total strong')).not.toHaveText(total)
  expect(await code()).not.toEqual(before)

  await start('.dinner')
  await page.getByRole('switch', { name: /lanterns/ }).click()
  await expect(world).toHaveAttribute('data-lamps-off', '')
  await start('.midnight')
  await page.getByRole('button', { name: 'Open the first envelope' }).click()
  await expect(page.locator('.envelope').first()).toContainText('Grandpa')
  await expect.poll(sky).not.toEqual(dawn)
})

// The prompt sends an agent to these addresses: each link in it, and in the skill it opens, must work.
test('the prompt for AI agents copies, and its links open', async ({ page, request, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const opens = async (text: string) => {
    const paths = [...text.matchAll(/https:\/\/vui\.homielab\.com(\/[\w./-]*\.(?:md|txt))/g)].map((m) => m[1])
    expect(paths.length).toBeGreaterThan(0)
    for (const path of new Set(paths)) expect((await request.get(path)).status(), path).toBe(200)
  }
  for (const path of ['/', '/en/', '/getting-started/', '/en/components/button/', '/blocks/']) {
    await page.goto(path)
    const box = page.locator('.agent-prompt')
    await box.getByRole('button').click()
    await expect(box.getByRole('status')).not.toBeEmpty()
    const copied = await page.evaluate(() => navigator.clipboard.readText())
    expect(copied).toBe((await box.locator('p').innerText()).trim())
    await opens(copied)
  }
  await opens(await (await request.get('/skill.md')).text())
})

// The CSS the theme builder prints must give a page with vui.css the colours,
// corners and text size its preview shows.
test('the theme builder CSS matches its preview', async ({ page }) => {
  await page.goto('/customize/')
  // The shipped colours give no contrast warning
  await expect(page.locator('.tb-check > p')).toBeVisible()
  await expect(page.locator('.tb-check .vui-alert')).toHaveCount(0)
  await page.locator('input[name="tb-primary"][value="son"]').focus()
  for (let i = 0; i < 2; i++) await page.keyboard.press('ArrowRight')
  await expect(page.locator('input[name="tb-primary"]:checked')).not.toHaveValue('son')
  await page.locator('input[name="tb-mai"][value="1.5"]').check()
  await page.locator('input[name="tb-size"][value="17"]').check()
  const probe = (root: string) => `(() => {
    const r = document.querySelector('${root}')
    const btn = r.querySelector('.vui-btn[data-variant="primary"]')
    const text = r.querySelector('.vui-card-text')
    const s = getComputedStyle(btn)
    return [s.backgroundColor, s.color, s.borderTopLeftRadius, getComputedStyle(text).fontSize]
  })()`
  const preview = {
    light: await page.evaluate(probe('.tb-pane[data-theme="light"]')),
    dark: await page.evaluate(probe('.tb-pane[data-theme="dark"]'))
  }
  const css = await page.locator('[data-out="css"]').textContent()
  const vui = readFileSync(new URL('../../dist/vui.css', import.meta.url), 'utf8')
  for (const theme of ['light', 'dark'] as const) {
    await page.setContent(`<!doctype html><html data-theme="${theme}"><head><style>${vui}</style><style>${css}</style></head><body><article class="vui-card"><div class="vui-card-body"><p class="vui-card-text">x</p><button class="vui-btn" data-variant="primary">x</button></div></article></body></html>`)
    expect(await page.evaluate(probe('body'))).toEqual(preview[theme])
  }
  expect(preview.light[0]).not.toBe(preview.dark[0])
})

// Letters typed quickly add up to a word; one letter again and again walks the items it starts
test('typing in the tree demos jumps like the React component', async ({ page }) => {
  // Focuses the first item, types without a pause, returns the label it lands on
  const type = (selector: string, word: string) =>
    page.locator(selector).first().evaluate((tree, letters) => {
      tree.querySelector<HTMLElement>('[role="treeitem"]')!.focus()
      for (const key of letters) document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
      return document.activeElement!.querySelector('.vui-tree-label')!.textContent
    }, word)
  const files = '.vui-tree[role="tree"]:not([data-variant])'
  const family = '.vui-tree[role="tree"][data-variant="pha-do"]'
  await page.goto('/components/tree/')
  const names = await page.locator(family).first().locator('.vui-tree-label').allTextContents()
  // Every name starts with "Vạn": the first letter moves on, the rest still fit that item
  expect(await type(family, 'van')).toBe(names[1])
  await page.reload()
  expect(await type(family, 'vv')).toBe(names[2])
  expect(await type(files, 'to')).toBe('tokens')
})

// A stylesheet in <body> lets the page paint unstyled first, then jump
test('every stylesheet of a page with code blocks is in the head', async ({ page }) => {
  await page.goto('/components/button/')
  await expect(page.locator('head link[rel="stylesheet"][href*="/_astro/vui."]')).toHaveCount(1)
  await expect(page.locator('head link[rel="stylesheet"][href*="/_astro/ec."]')).toHaveCount(1)
  await expect(page.locator('body link[rel="stylesheet"]')).toHaveCount(0)
})

test('the bars that compare two fonts are drawn to scale', async ({ page }) => {
  await page.goto('/vietnam-ui-mono/')
  const bars = page.locator('[data-fact=apart] i')
  const values = page.locator('[data-fact=apart] b')
  await expect(values.first()).not.toBeEmpty()
  const [theirs, ours] = (await values.allTextContents()).map((v) => Number(v.replace(',', '.')))
  await expect
    .poll(async () => {
      const [a, b] = await bars.evaluateAll((all) => all.map((bar) => bar.getBoundingClientRect().width))
      return Math.abs(a / b - theirs / ours)
    })
    .toBeLessThan(0.02)
})
