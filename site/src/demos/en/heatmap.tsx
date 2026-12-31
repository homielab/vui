import { Heatmap } from '@/components/ui/heatmap'

export default function HeatmapDemo() {
  return (
    <Heatmap
      title='Visits by hour, second week of March'
      summary='Busiest on Monday and Saturday mornings.'
      labels={['8h', '9h', '10h', '11h', '14h', '15h', '16h']}
      labelHeading='Hour'
      series={[
        { name: 'Monday', values: [18, 24, 21, 12, 9, 11, 8] },
        { name: 'Wednesday', values: [9, 12, 14, 8, 7, 10, 6] },
        { name: 'Friday', values: [11, 13, 10, 7, 8, 9, 12] },
        { name: 'Saturday', values: [20, 26, 25, 17, null, null, null] }
      ]}
    />
  )
}
