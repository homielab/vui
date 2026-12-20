// Hoa sen seen from above: the one bold element of a Vietnam UI screen.
//
// Pure geometry, one colour (currentColor) plus a ground colour that lets
// each ring of petals sit in front of the one behind it. Drawn from the
// outside in:
//
//   outer ring   8 broad petals, pointing N, NE, E...
//   middle ring  8 petals between them (offset 22.5°)
//   inner ring   8 small petals, in line with the outer ring
//   stamens      a ring of short filaments around the pod
//   pod (đài sen) a disc with 1 + 6 + 12 seeds
//
// Everything is symmetric, so there is nothing to get "historically wrong":
// it is a drawing of a flower, not a copy of an artefact.

const R = 420 // viewBox is -R -R 2R 2R
const f = (n) => +n.toFixed(2)

/** A pointed lotus petal from radius r0 to r1, half-width w, rotated by a (deg). */
function petal(r0, r1, w, a) {
  const t = (a * Math.PI) / 180
  const P = (x, y) => {
    // local: x across, y outwards; map to screen with y up = outwards
    const X = x * Math.cos(t) - -y * Math.sin(t)
    const Y = x * Math.sin(t) + -y * Math.cos(t)
    return `${f(X)} ${f(Y)}`
  }
  const L = r1 - r0
  return (
    `M${P(0, r0)}` +
    `C${P(w * 0.5, r0 + L * 0.03)} ${P(w * 1.05, r0 + L * 0.3)} ${P(w * 0.92, r0 + L * 0.56)}` +
    `C${P(w * 0.8, r0 + L * 0.78)} ${P(w * 0.3, r0 + L * 0.9)} ${P(0, r1)}` +
    `C${P(-w * 0.3, r0 + L * 0.9)} ${P(-w * 0.8, r0 + L * 0.78)} ${P(-w * 0.92, r0 + L * 0.56)}` +
    `C${P(-w * 1.05, r0 + L * 0.3)} ${P(-w * 0.5, r0 + L * 0.03)} ${P(0, r0)}Z`
  )
}

/** Three veins: a centre line and two that follow the petal's curve. */
function veins(r0, r1, w, a) {
  const t = (a * Math.PI) / 180
  const P = (x, y) => `${f(x * Math.cos(t) + y * Math.sin(t))} ${f(x * Math.sin(t) - y * Math.cos(t))}`
  const L = r1 - r0
  const c = `M${P(0, r0 + L * 0.12)}L${P(0, r0 + L * 0.86)}`
  const side = (s) => `M${P(s * w * 0.12, r0 + L * 0.16)}Q${P(s * w * 0.62, r0 + L * 0.5)} ${P(s * w * 0.3, r0 + L * 0.8)}`
  return c + side(1) + side(-1)
}

const RINGS = [
  { r0: 80, r1: 410, w: 96, offset: 0 }, // outer
  { r0: 80, r1: 330, w: 80, offset: 22.5 }, // middle
  { r0: 80, r1: 236, w: 56, offset: 0 } // inner
]

export function lotusParts() {
  const rings = RINGS.map(({ r0, r1, w, offset }) => {
    const angles = Array.from({ length: 8 }, (_, i) => offset + i * 45)
    return {
      petals: angles.map((a) => petal(r0, r1, w, a)).join(''),
      veins: angles.map((a) => veins(r0, r1, w, a)).join('')
    }
  })
  const stamens = Array.from({ length: 48 }, (_, i) => {
    const t = (i * 7.5 * Math.PI) / 180
    const [a, b] = [96, i % 2 ? 116 : 124]
    return `M${f(a * Math.sin(t))} ${f(-a * Math.cos(t))}L${f(b * Math.sin(t))} ${f(-b * Math.cos(t))}`
  }).join('')
  const anthers = Array.from({ length: 24 }, (_, i) => {
    const t = (i * 15 * Math.PI) / 180
    const r = 128
    return circle(r * Math.sin(t), -r * Math.cos(t), 4.5)
  }).join('')
  const seeds = [circle(0, 0, 10)]
  for (let i = 0; i < 6; i++) seeds.push(circle(36 * Math.sin((i * Math.PI) / 3), -36 * Math.cos((i * Math.PI) / 3), 8.5))
  for (let i = 0; i < 12; i++) seeds.push(circle(62 * Math.sin(((i + 0.5) * Math.PI) / 6), -62 * Math.cos(((i + 0.5) * Math.PI) / 6), 7))
  return {
    rings,
    stamenGround: circle(0, 0, 136),
    stamens,
    anthers,
    pod: circle(0, 0, 84),
    seeds: seeds.join(''),
    // Icon size: the centre seed and the six around it, larger
    iconSeeds: [circle(0, 0, 16), ...Array.from({ length: 6 }, (_, i) => circle(44 * Math.sin((i * Math.PI) / 3), -44 * Math.cos((i * Math.PI) / 3), 13))].join('')
  }
}

function circle(cx, cy, r) {
  return `M${f(cx - r)} ${f(cy)}a${r} ${r} 0 1 0 ${f(2 * r)} 0a${r} ${r} 0 1 0 ${f(-2 * r)} 0Z`
}

/**
 * The lotus as SVG markup, for files and for any framework.
 *
 * - `ink`: line colour. `ground`: the colour behind the flower; each ring of
 *   petals is filled with it so it hides the ring behind. Both accept any CSS
 *   colour, including `currentColor` and `var(...)`.
 * - `detail: 'icon'` drops veins and stamens and thickens every line, for
 *   sizes under about 200px (app icons, avatars).
 */
export function lotusSvg({ ink = '#a8231a', ground = '#e4e9df', detail = 'full', attrs = '' } = {}) {
  const p = lotusParts()
  const icon = detail === 'icon'
  const line = icon ? 18 : 3
  const ring = (r) =>
    `<path d="${r.petals}" fill="${ground}"/>` +
    `<path d="${r.petals}" fill="${ink}" fill-opacity=".1" stroke="${ink}" stroke-width="${line}" stroke-linejoin="round"/>` +
    (icon ? '' : `<path d="${r.veins}" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round" stroke-opacity=".7"/>`)
  const centre = icon
    ? `<path d="${p.pod}" fill="${ground}"/><path d="${p.pod}" fill="${ink}" fill-opacity=".16" stroke="${ink}" stroke-width="${line}"/><path d="${p.iconSeeds}" fill="${ink}"/>`
    : `<path d="${p.stamenGround}" fill="${ground}"/><path d="${p.stamens}" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/><path d="${p.anthers}" fill="${ink}"/>` +
      `<path d="${p.pod}" fill="${ground}"/><path d="${p.pod}" fill="${ink}" fill-opacity=".16" stroke="${ink}" stroke-width="${line}"/><path d="${p.seeds}" fill="${ink}"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-R} ${-R} ${2 * R} ${2 * R}"${attrs}>${p.rings.map(ring).join('')}${centre}</svg>\n`
}
