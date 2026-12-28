import type { ComponentProps, CSSProperties } from 'react'

import { cx } from '@/registry/vui/lib/vui'
import { Button } from '@/registry/vui/ui/button'
import { Checkbox } from '@/registry/vui/ui/checkbox'
import { Input } from '@/registry/vui/ui/input'
import { Link } from '@/registry/vui/ui/link'
import { Lotus } from '@/registry/vui/ui/lotus'

export interface SignInFormProps extends ComponentProps<'form'> {
  /** Where "Quên mật khẩu?" goes. */
  forgotHref?: string
}

/** A sign-in screen: a card with the lotus, two fields, "remember me" and one primary button. */
export function SignInForm({ forgotHref = '#', className, style, ...props }: SignInFormProps) {
  return (
    <article className={cx('vui-card', className)} style={{ inlineSize: '100%', maxInlineSize: 400, marginInline: 'auto', ...style }}>
      <div className='vui-card-body'>
        <form method='post' style={{ display: 'grid', gap: 'var(--vui-space-4)' }} {...props}>
          <div style={{ display: 'grid', justifyItems: 'center', gap: 'var(--vui-space-2)', textAlign: 'center' }}>
            <Lotus simple width={56} height={56} style={{ '--vui-lotus-ground': 'var(--vui-color-bg-raised)' } as CSSProperties} />
            <h2 className='vui-card-title'>Đăng nhập</h2>
            <p className='vui-card-text'>Tiếp tục ghi chép gia phả họ Vạn.</p>
          </div>
          <Input label='Số điện thoại hoặc email' name='username' type='text' autoComplete='username' required />
          <Input label='Mật khẩu' name='password' type='password' autoComplete='current-password' required />
          <Checkbox label='Ghi nhớ đăng nhập trên máy này' name='remember' defaultChecked />
          <Button type='submit' style={{ inlineSize: '100%' }}>
            Đăng nhập
          </Button>
          <p className='vui-card-text' style={{ textAlign: 'center' }}>
            <Link href={forgotHref}>Quên mật khẩu?</Link>
          </p>
        </form>
      </div>
    </article>
  )
}
