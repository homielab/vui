import { RadarChart } from '@/components/ui/radar-chart'

export default function RadarChartDemo() {
  return (
    <RadarChart
      title='Chấm điểm hai quán phở'
      max={10}
      labels={['Nước dùng', 'Bánh phở', 'Thịt', 'Phục vụ', 'Giá', 'Sạch sẽ']}
      labelHeading='Tiêu chí'
      series={[
        { name: 'Quán đầu ngõ', values: [9, 8, 8, 6, 9, 6] },
        { name: 'Quán phố lớn', values: [7, 7, 9, 9, 5, 9] }
      ]}
    />
  )
}
