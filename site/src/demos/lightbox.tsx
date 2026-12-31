import { ImageGallery } from '@/components/ui/lightbox'

const images = [
  {
    src: '/origins/dinh-bang-ngoi.webp',
    alt: 'Ngói mái đình Đình Bảng',
    caption: 'Ngói mũi hài, đình Đình Bảng, Bắc Ninh'
  },
  { src: '/origins/sen.webp', alt: 'Hoa sen hồng' },
  {
    src: '/origins/lua-mu-cang-chai.webp',
    alt: 'Ruộng lúa bậc thang',
    caption: 'Mù Cang Chải'
  }
]

export default function LightboxDemo() {
  return <ImageGallery images={images} style={{ inlineSize: '100%' }} />
}
