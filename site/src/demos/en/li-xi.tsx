import { LiXi } from '@/components/ui/li-xi'

export default function LiXiDemo() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(11rem, 15rem))', gap: '1.5rem', justifyContent: 'center', inlineSize: '100%' }}>
      <LiXi greeting='Happy New Year' label='Red envelope' />
      <LiXi greeting='Hay ăn chóng lớn' mark='seal' seal={['Đinh', 'Mùi']} amount={100000} from='Bà ngoại' label='Red envelope' />
    </div>
  )
}
