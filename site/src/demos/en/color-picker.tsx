import { ColorPicker } from '@/components/ui/color-picker'

export default function ColorPickerDemo() {
  return (
    <div style={{ inlineSize: '100%', maxInlineSize: '14rem' }}>
      <ColorPicker label='Branch colour' name='color' defaultValue='#a8231a' />
    </div>
  )
}
