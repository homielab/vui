import { LineChart } from '@/components/ui/line-chart'
import { VuiProvider } from '@/lib/locale'

export default function LineChartDemo() {
  return (
    <VuiProvider locale='en'>
      <LineChart
        showTable
        title='Views of the lunar calendar and the family book'
        summary='The calendar climbs towards Tết; the family book peaks in the month of the founder’s day.'
        labelHeading='Month'
        labels={['September', 'October', 'November', 'December', 'January', 'February']}
        series={[
          { name: 'Calendar', values: [1240, 1310, 1520, 2180, 3460, 4120] },
          { name: 'Family book', values: [980, 1650, 2240, 1420, 1180, 1530] }
        ]}
      />
    </VuiProvider>
  )
}
