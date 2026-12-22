import { BarChart } from '@/components/ui/bar-chart'

export default function BarChartDemo() {
  return (
    <BarChart
      title='Thu chi quỹ đình 6 tháng qua'
      summary='Tháng 10 chi nhiều hơn thu vì thay ngói mái tam quan.'
      format='vnd'
      labelHeading='Tháng'
      labels={['Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12']}
      series={[
        { name: 'Thu', values: [9_400_000, 12_100_000, 7_800_000, 10_500_000, 16_300_000, 18_200_000] },
        { name: 'Chi', values: [5_200_000, 8_700_000, 4_100_000, 13_600_000, 7_900_000, 6_500_000] }
      ]}
    />
  )
}
