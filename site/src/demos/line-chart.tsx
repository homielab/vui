import { LineChart } from '@/components/ui/line-chart'

export default function LineChartDemo() {
  return (
    <LineChart
      showTable
      title='Lượt xem lịch âm và gia phả'
      summary='Lịch âm tăng dần tới Tết, gia phả đông nhất vào tháng giỗ tổ.'
      labelHeading='Tháng'
      labels={['Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12', 'Tháng 1', 'Tháng 2']}
      series={[
        { name: 'Lịch âm', values: [1240, 1310, 1520, 2180, 3460, 4120] },
        { name: 'Gia phả', values: [980, 1650, 2240, 1420, 1180, 1530] }
      ]}
    />
  )
}
