import type { AdminConfig } from '@homielab/vui-admin'
import { tanstackRouter } from '@homielab/vui-admin/tanstack-router'
import { BookOpenIcon, FileTextIcon, HouseIcon, LanguagesIcon, SettingsIcon } from '@homielab/vui-react/icons'

import { auth } from './api'
import { locale, setLocale, t } from './text'

export const config: AdminConfig = {
  name: t.app,
  locale,
  router: tanstackRouter,
  auth,
  menu: [
    { items: [{ href: '/', label: t.overview, icon: <HouseIcon size={16} /> }] },
    { label: t.sales, items: [{ href: '/orders', label: t.orders, icon: <FileTextIcon size={16} /> }] },
    { items: [{ href: '/settings', label: t.settings, icon: <SettingsIcon size={16} /> }] }
  ],
  // What Ctrl+K offers besides the menu
  commands: [
    {
      label: t.otherLanguage,
      keywords: [t.language],
      icon: <LanguagesIcon size={16} />,
      onSelect: () => setLocale(locale === 'vi' ? 'en' : 'vi')
    },
    {
      label: t.docs,
      icon: <BookOpenIcon size={16} />,
      href: locale === 'vi' ? 'https://vui.homielab.com/admin/' : 'https://vui.homielab.com/en/admin/'
    }
  ]
}
