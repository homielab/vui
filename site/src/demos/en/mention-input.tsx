import { MentionInput } from '@/components/ui/mention-input'

const people = [
  { id: '1', name: 'Vạn Thị Lan', detail: '5th generation' },
  { id: '2', name: 'Trần Đức Bình', detail: 'Head of the branch' },
  { id: '3', name: 'Lê Ánh Tuyết' },
  { id: '4', name: 'Nguyễn Minh Đức' }
]

export default function MentionInputDemo() {
  return (
    <div
      style={{
        inlineSize: '100%',
        maxInlineSize: '26rem',
        minBlockSize: '15rem'
      }}>
      <MentionInput
        label='Message'
        people={people}
        rows={4}
        hint='Type @ and a few letters, such as "@duc".'
      />
    </div>
  )
}
