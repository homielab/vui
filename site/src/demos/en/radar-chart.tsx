import { RadarChart } from '@/components/ui/radar-chart'

export default function RadarChartDemo() {
  return (
    <RadarChart
      title='Two phở shops, scored'
      max={10}
      labels={['Broth', 'Noodles', 'Meat', 'Service', 'Price', 'Cleanliness']}
      labelHeading='Measure'
      series={[
        { name: 'The corner shop', values: [9, 8, 8, 6, 9, 6] },
        { name: 'The main street shop', values: [7, 7, 9, 9, 5, 9] }
      ]}
    />
  )
}
