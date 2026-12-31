import { RangeSlider } from '@/components/ui/range-slider'

export default function RangeSliderDemo() {
  return (
    <div style={{ inlineSize: '100%', maxInlineSize: '22rem' }}>
      <RangeSlider
        label='Room price per night'
        name='price'
        min={0}
        max={5}
        step={0.1}
        defaultValue={[0.5, 2]}
        format={(value) => `${value.toLocaleString('en')} m`}
      />
    </div>
  )
}
