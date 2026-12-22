import { BarChart } from '@/components/ui/bar-chart'
import { VuiProvider } from '@/lib/locale'

export default function BarChartDemo() {
  return (
    <VuiProvider locale='en'>
      <BarChart
        title='Village fund, last 6 months'
        summary='October spent more than it took in: new tiles for the gate roof.'
        format='vnd'
        labelHeading='Month'
        labels={['July', 'August', 'September', 'October', 'November', 'December']}
        series={[
          { name: 'In', values: [9_400_000, 12_100_000, 7_800_000, 10_500_000, 16_300_000, 18_200_000] },
          { name: 'Out', values: [5_200_000, 8_700_000, 4_100_000, 13_600_000, 7_900_000, 6_500_000] }
        ]}
      />
    </VuiProvider>
  )
}
