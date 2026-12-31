import { CopyButton } from '@/components/ui/copy-button'

export default function CopyButtonDemo() {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '0.75rem'
      }}>
      <CopyButton value='1234567890'>Chép số tài khoản</CopyButton>
      <span>
        DH-1024{' '}
        <CopyButton
          iconOnly
          variant='quiet'
          size='sm'
          value='DH-1024'
          aria-label='Chép mã đơn DH-1024'
        />
      </span>
    </div>
  )
}
