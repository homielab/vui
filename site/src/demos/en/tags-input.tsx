import { TagsInput } from '@/components/ui/tags-input'

export default function TagsInputDemo() {
  return (
    <div style={{ inlineSize: '100%', maxInlineSize: '24rem' }}>
      <TagsInput
        label='Tags'
        name='tags'
        defaultValue={['Tết', 'Northern food']}
        max={6}
        validate={(tag) =>
          tag.length > 20 ? 'A tag has 20 characters at most.' : undefined
        }
        hint='Enter or a comma adds one.'
      />
    </div>
  )
}
