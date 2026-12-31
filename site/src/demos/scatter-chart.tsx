import { ScatterChart } from '@/components/ui/scatter-chart'

export default function ScatterChartDemo() {
  return (
    <ScatterChart
      title='Diện tích và giá thuê phòng'
      summary='Phòng rộng hơn thì đắt hơn; cùng diện tích, quận Ba đắt hơn Gò Vấp.'
      xLabel='Diện tích (m²)'
      yLabel='Giá thuê (triệu/tháng)'
      series={[
        {
          name: 'Quận Ba',
          points: [
            { x: 16, y: 5.2 },
            { x: 20, y: 6 },
            { x: 24, y: 7.4 },
            { x: 30, y: 8.8 },
            { x: 35, y: 9.5 }
          ]
        },
        {
          name: 'Gò Vấp',
          points: [
            { x: 15, y: 3 },
            { x: 18, y: 3.4 },
            { x: 22, y: 3.9 },
            { x: 28, y: 5 },
            { x: 36, y: 5.8 }
          ]
        }
      ]}
    />
  )
}
