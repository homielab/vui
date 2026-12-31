// dist/DESIGN.md: the look of Vietnam UI in one file, in the format design agents read
// (github.com/google-labs-code/design.md): tokens as YAML, then why and how to use them.
// Values come from the resolved tokens, so the file never falls behind them.

const ROLES = {
  surface: 'bg-canvas',
  'surface-raised': 'bg-raised',
  'surface-fill': 'bg-fill',
  'surface-sunken': 'bg-sunken',
  'on-surface': 'text-default',
  'on-surface-muted': 'text-muted',
  outline: 'border-default',
  'outline-strong': 'border-strong',
  primary: 'primary-default',
  'primary-hover': 'primary-hover',
  'on-primary': 'primary-on',
  'primary-soft': 'primary-soft',
  accent: 'accent-default',
  'on-accent': 'accent-on',
  'accent-soft': 'accent-soft',
  success: 'success-default',
  'success-soft': 'success-soft',
  info: 'info-default',
  'info-soft': 'info-soft',
  highlight: 'highlight-default',
  'highlight-soft': 'highlight-soft',
  error: 'danger-default',
  'error-soft': 'danger-soft',
  focus: 'focus'
}

const yaml = (node, depth = 0) =>
  Object.entries(node)
    .map(([key, value]) =>
      value && typeof value === 'object'
        ? `${'  '.repeat(depth)}${key}:\n${yaml(value, depth + 1)}`
        : `${'  '.repeat(depth)}${key}: ${typeof value === 'number' ? value : JSON.stringify(value)}`
    )
    .join('\n')

export function designMd({ version, themes: { light, dark } }) {
  const token = (name, theme = light) => theme[`vui-${name}`]
  const colours = (theme) =>
    Object.fromEntries(
      Object.entries(ROLES).map(([role, name]) => [
        role,
        token(`color-${name}`, theme)
      ])
    )
  const milliseconds = (name) => `${Number.parseFloat(token(name)) * 1000}ms`
  const type = (family, size, weight, line) => ({
    fontFamily: token(`font-family-${family}`),
    fontSize: token(`font-size-${size}`),
    fontWeight: Number(token(`font-weight-${weight}`)),
    lineHeight: Number(token(`font-line-height-${line}`))
  })
  const button = (backgroundColor, textColor) => ({
    backgroundColor,
    textColor,
    typography: '{typography.body-md}',
    rounded: '{rounded.md}',
    padding: token('space-4'),
    height: token('size-control-md')
  })
  const {
    primary,
    'on-primary': onPrimary,
    'primary-hover': primaryHover,
    ...rest
  } = colours(light)
  const front = {
    version: 'alpha',
    name: 'Vietnam UI',
    description:
      'A design system from Vietnamese celadon, lacquer and the lotus. Two themes: Men ngọc (light) and Sơn mài (dark).',
    colors: {
      primary,
      'primary-hover': primaryHover,
      'on-primary': onPrimary,
      ...rest,
      dark: colours(dark)
    },
    typography: {
      'headline-display': type('display', 'display-xl', 'bold', 'tight'),
      'headline-lg': type('display', 'display', 'bold', 'tight'),
      'headline-md': type('title', 'title', 'bold', 'tight'),
      'headline-sm': type('title', 'heading', 'semibold', 'tight'),
      'body-lg': type('sans', 'body-lg', 'regular', 'normal'),
      'body-md': type('sans', 'body', 'regular', 'normal'),
      'body-sm': type('sans', 'small', 'regular', 'normal'),
      'label-md': type('sans', 'small', 'semibold', 'normal'),
      'label-sm': type('sans', 'label', 'medium', 'normal')
    },
    rounded: {
      xs: token('radius-xs'),
      sm: token('radius-sm'),
      md: token('radius-md'),
      lg: token('radius-lg'),
      full: token('radius-pill')
    },
    spacing: Object.fromEntries(
      [1, 2, 3, 4, 5, 6, 7, 8].map((step) => [
        `step-${step}`,
        token(`space-${step}`)
      ])
    ),
    motion: {
      'state-change': {
        duration: milliseconds('duration-fast'),
        delay: '0ms',
        timingFunction: token('ease-in-out')
      },
      'surface-enter': {
        duration: milliseconds('duration-normal'),
        delay: '0ms',
        timingFunction: token('ease-out')
      }
    },
    components: {
      page: {
        backgroundColor: '{colors.surface}',
        textColor: '{colors.on-surface}'
      },
      'button-primary': button('{colors.primary}', '{colors.on-primary}'),
      'button-primary-hover': {
        backgroundColor: '{colors.primary-hover}',
        textColor: '{colors.on-primary}'
      },
      'button-secondary': button(
        '{colors.surface-raised}',
        '{colors.on-surface}'
      ),
      'button-accent': button('{colors.accent}', '{colors.on-accent}'),
      input: {
        backgroundColor: '{colors.surface-raised}',
        textColor: '{colors.on-surface}',
        rounded: '{rounded.md}',
        height: token('size-control-md')
      },
      'input-hint': {
        backgroundColor: '{colors.surface}',
        textColor: '{colors.on-surface-muted}',
        typography: '{typography.body-sm}'
      },
      card: {
        backgroundColor: '{colors.surface-raised}',
        textColor: '{colors.on-surface}',
        rounded: '{rounded.lg}',
        padding: token('space-5')
      },
      tag: {
        backgroundColor: '{colors.surface-fill}',
        textColor: '{colors.on-surface}',
        rounded: '{rounded.sm}',
        typography: '{typography.label-md}'
      },
      sidebar: {
        backgroundColor: '{colors.surface-sunken}',
        textColor: '{colors.on-surface}'
      },
      'tag-primary': {
        backgroundColor: '{colors.primary-soft}',
        textColor: '{colors.primary}'
      },
      'alert-warning': {
        backgroundColor: '{colors.accent-soft}',
        textColor: '{colors.on-surface}'
      },
      'alert-success': {
        backgroundColor: '{colors.success-soft}',
        textColor: '{colors.success}'
      },
      'alert-info': {
        backgroundColor: '{colors.info-soft}',
        textColor: '{colors.info}'
      },
      'alert-error': {
        backgroundColor: '{colors.error-soft}',
        textColor: '{colors.error}'
      },
      'tag-highlight': {
        backgroundColor: '{colors.highlight-soft}',
        textColor: '{colors.highlight}'
      }
    }
  }
  return `---
${yaml(front)}
---

# Vietnam UI

Generated from the tokens of \`@homielab/vui\` ${version}. Building with code rather than drawing? The package brings these tokens as CSS variables and every component ready-made: read https://vui.homielab.com/skill.md first.

## Overview

Vietnam UI takes its colours and shapes from things made in Vietnam: Lý-dynasty celadon, black lacquer with gold leaf, the cinnabar seal, the curved eaves of the communal house. The feeling is calm, precise and warm. Surfaces stay quiet; each screen has one bold element, and everything around it gives way.

Two themes share the same roles. **Men ngọc** (light) is a pale celadon green, never cream or plain white. **Sơn mài** (dark) is near-black lacquer with warm brown layers. The top-level \`colors\` are Men ngọc; \`colors.dark\` holds the same names for Sơn mài.

## Colors

- **Primary (${primary}), đỏ son:** cinnabar. The one main action of a screen, links and the brand.
- **Accent (${rest.accent}), vàng:** gold. Precious things and warnings.
- **Success (${rest.success}), lúa:** rice green. Done, on, synced.
- **Info (${rest.info}), chàm:** indigo. Information, and the focus ring.
- **Highlight (${rest.highlight}), sen:** lotus pink. Occasions such as Tết and anniversaries; never a state.
- **Error (${rest.error}), gạch:** fired brick. Errors and delete; deliberately not the red of the brand.
- **Surfaces:** \`surface\` is the page, \`surface-raised\` a card or an input, \`surface-fill\` a chip or a grouped row inside a card, \`surface-sunken\` a page-level area such as a sidebar.

The \`-soft\` colours are backgrounds for the text of their own role. State is never colour alone: pair it with words or an icon.

## Typography

- **Headlines:** Alegreya, a serif with a calligraphic hand, for page and section titles only.
- **Everything else:** Vietnam UI Sans (fallback Be Vietnam Pro), drawn so that stacked Vietnamese marks stay clear.
- Vietnamese text is at least 13px. \`label-sm\` (12px) is for counts only.
- Never tighten the line height below 1.2 for headlines or 1.5 for body text: Ặ, Ễ and Ở need the room. No all-caps sentences.

## Layout

A 4px grid: \`step-1\` to \`step-8\`. Cards have 24px of padding, fields sit 16px apart, sections 48px or more. Controls are 40px tall, 48px on touch screens and sign-in pages. Space separates groups before lines do.

## Elevation & Depth

Depth comes from tone, not shadow: raised surfaces are lighter than the page in both themes. A thin shadow marks what floats (menus, popovers, dialogs). No glass, no glow, no coloured blur.

## Shapes

The largest block of an area (a card, a dialog) and the primary button have eave corners: the top left and bottom right are large (32px, 16px on the button), the other two small (6px, 3px), like the roof of a communal house. Everything else has even corners from \`rounded\`. Buttons carry a thin beam along the bottom edge; inputs have a slightly heavier bottom border.

## Motion

Motion answers what the person did, within a fifth of a second. Nothing loops for decoration. Honour \`prefers-reduced-motion\`.

## Voice & Content Strategy

Friendly, polite, short. In Vietnamese, address people as "bạn". Sentence case everywhere. Buttons start with a verb: "Lưu thay đổi", "Save changes". An error says what is wrong and how to fix it. Dates are \`dd/mm/yyyy\`, money \`1.234.567 ₫\`.

## Components

- **Buttons:** one filled primary per screen; the others are secondary or quiet. Delete is outlined in the error colour and asks first.
- **Fields:** a visible label above, a hint or an error below, never a placeholder as the label.
- **Cards:** raised, eave corners, at most one band of roof tiles.
- **Signature pieces:** a lotus seen from above (large, once, on a welcome screen), the cinnabar seal (small, for a logo or a number), and traditional motifs at 10% strength behind quiet areas.

## Do's and Don'ts

- Do keep one bold element and one filled primary button per screen.
- Do check both themes.
- Do keep text at 4.5:1 and control borders at 3:1; the roles above already pass.
- Don't use cream backgrounds with a clay-red accent, red-and-gold gradients, dragons or phoenixes.
- Don't put eave corners on small parts: everywhere, they stop being an accent.
- Don't use pure white or pure black.
`
}
