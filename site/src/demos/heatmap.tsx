import { Heatmap } from '@/components/ui/heatmap'

export default function HeatmapDemo() {
  return (
    <Heatmap
      title='Lượt khám theo giờ, tuần 2 tháng 3'
      summary='Đông nhất vào sáng thứ Hai và thứ Bảy.'
      labels={['8h', '9h', '10h', '11h', '14h', '15h', '16h']}
      labelHeading='Giờ'
      series={[
        { name: 'Thứ Hai', values: [18, 24, 21, 12, 9, 11, 8] },
        { name: 'Thứ Tư', values: [9, 12, 14, 8, 7, 10, 6] },
        { name: 'Thứ Sáu', values: [11, 13, 10, 7, 8, 9, 12] },
        { name: 'Thứ Bảy', values: [20, 26, 25, 17, null, null, null] }
      ]}
    />
  )
}
