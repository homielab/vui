import { ImageGallery } from '@/components/ui/lightbox'

const images = [
  {
    src: '/origins/dinh-bang-ngoi.webp',
    alt: 'Roof tiles of the communal house of Đình Bảng',
    caption: 'Tiles of the Đình Bảng communal house, Bắc Ninh'
  },
  { src: '/origins/sen.webp', alt: 'A pink lotus' },
  {
    src: '/origins/lua-mu-cang-chai.webp',
    alt: 'Rice terraces',
    caption: 'Mù Cang Chải'
  }
]

export default function LightboxDemo() {
  return <ImageGallery images={images} style={{ inlineSize: '100%' }} />
}
