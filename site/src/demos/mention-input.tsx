import { MentionInput } from '@/components/ui/mention-input'

const people = [
  { id: '1', name: 'Vạn Thị Lan', detail: 'Đời thứ 5' },
  { id: '2', name: 'Trần Đức Bình', detail: 'Trưởng chi' },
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
        label='Lời nhắn'
        people={people}
        rows={4}
        hint='Gõ @ rồi vài chữ, ví dụ "@duc".'
      />
    </div>
  )
}
