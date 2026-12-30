import { Page, Section, Stat, Stats, useFormat } from '@homielab/vui-admin'
import { BarChart } from '@homielab/vui-react/bar-chart'
import { Button } from '@homielab/vui-react/button'
import { useNavigate } from '@tanstack/react-router'

import type { Overview, Week } from '../api'
import { locale, t } from '../text'

const average = ({ revenue, orders }: Week) => (orders ? Math.round(revenue / orders) : 0)

/** The trend of a Stat: this week beside the one before. */
function change(now: number, before: number) {
  const percent = before ? Math.round(((now - before) / before) * 100) : 0
  return {
    trend: percent > 0 ? ('up' as const) : percent < 0 ? ('down' as const) : ('flat' as const),
    change: percent ? `${Math.abs(percent)}%` : undefined,
    description: t.comparedWithWeekBefore
  }
}

export function OverviewPage({ overview: { week, week_before, waiting, days } }: { overview: Overview }) {
  const format = useFormat()
  const navigate = useNavigate()
  const day = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'numeric' })
  return (
    <Page title={t.overview} description={t.overviewText} actions={<Button onClick={() => navigate({ to: '/orders' })}>{t.seeOrders}</Button>}>
      <Section title={t.thisWeek}>
        <Stats>
          <Stat label={t.revenue} value={format.vnd(week.revenue)} {...change(week.revenue, week_before.revenue)} />
          <Stat label={t.orderCount} value={format.number(week.orders)} {...change(week.orders, week_before.orders)} />
          <Stat label={t.average} value={format.vnd(average(week))} {...change(average(week), average(week_before))} />
          <Stat label={t.waiting} value={format.number(waiting)} tone={waiting > 0 ? 'accent' : undefined} href='/orders?status=new' />
        </Stats>
      </Section>
      <BarChart
        title={t.revenueByDay}
        labelHeading={t.day}
        labels={days.map(({ date }) => day.format(new Date(date)))}
        series={[{ name: t.revenue, values: days.map(({ revenue }) => revenue) }]}
        format='vnd'
      />
    </Page>
  )
}
