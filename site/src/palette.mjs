// The nine traditional colours (docs page vietnamese-colors): for each hue
// the step closest to the object it was measured on (src/content/docs/origins.mdx),
// with its story. Values come from the tokens, so the page follows them.

/** [hue, step, vi name, en name, vi origin, en origin, vi use, en use, origins anchor (vi, en)] */
export const PALETTE = [
  ['ngoc', '100', 'Men ngọc', 'Celadon', 'Men tro gốm thời Lý–Trần, thế kỷ 11–14', 'Ash glaze on Lý–Trần ceramics, 11th–14th century', 'Nền chế độ sáng', 'Light theme background', ['men-ngọc-thành-nền-chế-độ-sáng', 'celadon-becomes-the-light-theme']],
  ['then', '900', 'Sơn then', 'Black lacquer', 'Nhựa cây sơn Phú Thọ chế thành sơn đen nâu', 'Lacquer tree resin from Phú Thọ, cured to brown-black', 'Nền chế độ tối', 'Dark theme background', ['sơn-son-thếp-vàng-thành-chế-độ-tối', 'red-and-gold-lacquer-become-the-dark-theme']],
  ['son', '600', 'Đỏ son', 'Cinnabar', 'Sơn son và mực con triện, từ bột thần sa', 'Red lacquer and seal ink, from cinnabar powder', 'Màu thương hiệu, hành động chính', 'Brand colour, main action', ['sơn-son-thếp-vàng-thành-chế-độ-tối', 'red-and-gold-lacquer-become-the-dark-theme']],
  ['vang', '400', 'Vàng thếp', 'Gold leaf', 'Vàng quỳ làng Kiêu Kỵ dát trên sơn mài', 'Kiêu Kỵ gold leaf laid on lacquer', 'Điểm nhấn, đường chỉ khảm', 'Accents, inlay rules', ['sơn-son-thếp-vàng-thành-chế-độ-tối', 'red-and-gold-lacquer-become-the-dark-theme']],
  ['lua', '300', 'Xanh lúa', 'Rice green', 'Lúa non trên ruộng bậc thang Mù Cang Chải', 'Young rice on the Mù Cang Chải terraces', 'Thành công, đang bật', 'Success, on', ['xanh-lúa-ruộng-bậc-thang-mù-cang-chải', 'rice-green-the-terraces-of-mù-cang-chải']],
  ['cham', '700', 'Chàm', 'Indigo', 'Nét lam gốm hoa lam Chu Đậu, thế kỷ 15', 'Cobalt brushwork on 15th-century Chu Đậu ware', 'Thông tin, liên kết, vòng focus', 'Information, links, focus ring', ['chàm-gốm-hoa-lam-chu-đậu', 'indigo-chu-đậu-blue-and-white']],
  ['sen', '300', 'Hồng sen', 'Lotus pink', 'Cánh sen trong đầm mùa hạ', 'Lotus petals in a summer pond', 'Dịp lễ, Tết, ngày giỗ', 'Occasions: Tết, anniversaries', ['hồng-sen-đầm-sen-mùa-hạ', 'lotus-pink-a-pond-in-summer']],
  ['gach', '500', 'Gạch nung', 'Fired brick', 'Gạch tháp Chăm Mỹ Sơn, thế kỷ 4–13', 'Brick of the Mỹ Sơn Cham towers, 4th–13th century', 'Lỗi và thao tác xoá', 'Errors and delete', ['gạch-nung-tháp-chăm-mỹ-sơn', 'fired-brick-the-cham-towers-of-mỹ-sơn']],
  ['bich', '500', 'Ngọc bích', 'Jade', 'Nước sông Nho Quế mùa khô, Hà Giang', 'The Nho Quế river in the dry season, Hà Giang', 'Cyan của theme editor, terminal', 'Cyan in editor and terminal themes', ['ngọc-bích-sông-nho-quế', 'jade-the-nho-quế-river']]
]

const linear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)

/** '#rrggbb' → [L 0–1, C, H degrees] in OKLCH (Björn Ottosson's OKLab). */
export function toOklch(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => linear(parseInt(hex.slice(i, i + 2), 16) / 255))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const h = (Math.atan2(B, A) * 180) / Math.PI
  return [L, Math.hypot(A, B), (h + 360) % 360]
}

export const oklchCss = (hex) => {
  const [l, c, h] = toOklch(hex)
  return `oklch(${(l * 100).toFixed(1)}% ${c.toFixed(3)} ${Math.round(h)})`
}

/** One row per colour, in the page's language; `themes` is tokens.json's `themes`. */
export function paletteRows(themes, lang) {
  const en = lang === 'en'
  return PALETTE.map(([hue, step, vi, enName, originVi, originEn, useVi, useEn, anchors]) => {
    const hex = themes.light[`vui-color-${hue}-${step}`]
    if (!hex) throw new Error(`palette: no token vui-color-${hue}-${step}`)
    return {
      hue,
      step,
      name: en ? enName : vi,
      vi,
      hex,
      oklch: oklchCss(hex),
      origin: en ? originEn : originVi,
      use: en ? useEn : useVi,
      href: `${en ? '/en' : ''}/origins/#${anchors[en ? 1 : 0]}`
    }
  })
}

/** The nine colours as CSS custom properties, to copy into any project. */
export function paletteCss(themes) {
  const rows = paletteRows(themes, 'en')
  return [':root {', ...rows.map((r) => `  --${r.hue}: ${r.hex}; /* ${r.vi}, ${r.oklch} */`), '}'].join('\n')
}

/** Markdown table for /llms-full.txt. */
export function paletteTable(themes) {
  return [
    '| Colour | Token | Hex | OKLCH | From | Used for |',
    '| --- | --- | --- | --- | --- | --- |',
    ...paletteRows(themes, 'en').map((r) => `| ${r.name} (${r.vi}) | \`--vui-color-${r.hue}-${r.step}\` | ${r.hex} | ${r.oklch} | ${r.origin} | ${r.use} |`),
    '',
    '```css',
    paletteCss(themes),
    '```'
  ].join('\n')
}
