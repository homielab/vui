import type { ComponentProps } from 'react'

import { Alert } from '@/registry/vui/ui/alert'
import { Button } from '@/registry/vui/ui/button'
import { Fieldset } from '@/registry/vui/ui/fieldset'
import { Input } from '@/registry/vui/ui/input'
import { Select } from '@/registry/vui/ui/select'
import { Switch } from '@/registry/vui/ui/switch'

export interface AccountSettingsProps extends ComponentProps<'form'> {
  /** The address waiting to be verified; without it the warning is not shown. */
  unverifiedEmail?: string
}

const heading = {
  margin: 0,
  fontFamily: 'var(--vui-font-family-display)',
  fontSize: 'var(--vui-font-size-title)',
  lineHeight: 'var(--vui-font-line-height-tight)'
}

/** Account settings: a warning, personal details, notification switches, Save and Cancel. */
export function AccountSettings({ unverifiedEmail = 'hang.nguyen@example.com', className, style, ...props }: AccountSettingsProps) {
  return (
    <form
      method='post'
      className={className}
      style={{ display: 'grid', gap: 'var(--vui-space-5)', inlineSize: '100%', maxInlineSize: 560, ...style }}
      {...props}>
      <h2 style={heading}>Cài đặt tài khoản</h2>
      {unverifiedEmail && (
        <Alert
          tone='accent'
          title='Email chưa được xác minh'
          actions={
            <Button variant='secondary' size='sm'>
              Gửi lại thư xác minh
            </Button>
          }>
          Mở thư gửi tới {unverifiedEmail}. Chưa xác minh thì bạn chưa nhận được lời nhắc ngày giỗ qua email.
        </Alert>
      )}
      <Fieldset legend='Thông tin cá nhân'>
        <Input label='Họ và tên' name='name' autoComplete='name' defaultValue='Nguyễn Thị Hằng' required />
        <Input label='Email' name='email' type='email' autoComplete='email' defaultValue={unverifiedEmail} />
        <Select label='Quê quán' name='province' placeholder='Chọn tỉnh, thành' defaultValue='Phú Thọ'>
          <option>Phú Thọ</option>
          <option>Hà Nội</option>
          <option>Nghệ An</option>
          <option>Huế</option>
          <option>Cần Thơ</option>
        </Select>
      </Fieldset>
      <Fieldset legend='Thông báo'>
        <Switch label='Nhắc ngày giỗ trước một tuần' name='remind' defaultChecked />
        <Switch label='Báo khi có người được thêm vào cây' name='added' defaultChecked />
        <Switch label='Thư tổng hợp hằng tháng' name='digest' />
      </Fieldset>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--vui-space-3)' }}>
        <Button type='submit'>Lưu thay đổi</Button>
        <Button type='reset' variant='secondary'>
          Huỷ
        </Button>
      </div>
    </form>
  )
}
