'use client'

import { Button } from '@homielab/vui-react/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@homielab/vui-react/dropdown-menu'
import { MonitorIcon, MoonIcon, SunIcon } from '@homielab/vui-react/icons'
import { setTheme } from '@homielab/vui-react/vui'

import { useThemeChoice } from './browser.js'
import { useWords } from './messages.js'

const CHOICES = ['light', 'dark', 'system'] as const
const ICONS = { light: SunIcon, dark: MoonIcon, system: MonitorIcon }

/** Light, dark, or as the system: the button's icon and name tell which one is chosen. */
export function ThemeMenu() {
  const words = useWords()
  const choice = useThemeChoice()
  const Icon = ICONS[choice]
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant='quiet' size='sm' icon={<Icon size={16} />} aria-label={`${words.theme}: ${words.themes[choice]}`} />}
      />
      <DropdownMenuContent align='end'>
        <DropdownMenuRadioGroup value={choice} onValueChange={(theme) => setTheme(theme as (typeof CHOICES)[number])}>
          <DropdownMenuLabel>{words.theme}</DropdownMenuLabel>
          {CHOICES.map((theme) => (
            <DropdownMenuRadioItem key={theme} value={theme} closeOnClick>
              {words.themes[theme]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
