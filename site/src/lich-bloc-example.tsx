// The plain-HTML sheets on the Lịch bloc docs pages: the React component rendered to markup at
// build time, so the lunar day, can chi and solar term in the example are computed, not typed.
import { renderToStaticMarkup } from 'react-dom/server'

import { LichBloc } from '../../registry/vui/ui/lich-bloc'

/** `date` is yyyy-mm-dd. */
export function lichBlocMarkup(date: string, locale: 'vi' | 'en' = 'vi') {
  const [year, month, day] = date.split('-').map(Number)
  return renderToStaticMarkup(<LichBloc date={new Date(year, month - 1, day)} locale={locale} />)
}
