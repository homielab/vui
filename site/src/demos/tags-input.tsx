import { TagsInput } from '@/components/ui/tags-input'

export default function TagsInputDemo() {
  return (
    <div style={{ inlineSize: '100%', maxInlineSize: '24rem' }}>
      <TagsInput
        label='Nhãn bài viết'
        name='tags'
        defaultValue={['Tết', 'Món Bắc']}
        max={6}
        validate={(tag) =>
          tag.length > 20 ? 'Nhãn dài quá 20 ký tự.' : undefined
        }
        hint='Enter hoặc dấu phẩy để thêm.'
      />
    </div>
  )
}
