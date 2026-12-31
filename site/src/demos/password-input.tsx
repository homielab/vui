import { PasswordInput } from '@/components/ui/password-input'

const rules = [
  { label: 'Ít nhất 12 ký tự', test: (text: string) => text.length >= 12 },
  {
    label: 'Không chứa tên bạn',
    test: (text: string) => text !== '' && !text.toLowerCase().includes('minh')
  }
]

export default function PasswordInputDemo() {
  return (
    <div style={{ inlineSize: '100%', maxInlineSize: '20rem' }}>
      <PasswordInput
        label='Mật khẩu mới'
        name='password'
        autoComplete='new-password'
        rules={rules}
        required
      />
    </div>
  )
}
