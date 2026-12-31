import { PasswordInput } from '@/components/ui/password-input'

const rules = [
  {
    label: 'At least 12 characters',
    test: (text: string) => text.length >= 12
  },
  {
    label: 'Does not contain your name',
    test: (text: string) => text !== '' && !text.toLowerCase().includes('minh')
  }
]

export default function PasswordInputDemo() {
  return (
    <div style={{ inlineSize: '100%', maxInlineSize: '20rem' }}>
      <PasswordInput
        label='New password'
        name='password'
        autoComplete='new-password'
        rules={rules}
        required
      />
    </div>
  )
}
