'use client'

import { useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import { CurrencyInput } from '@/components/ui/currency-input'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { Lotus } from '@/components/ui/lotus'
import { ThemeToggle } from '@/components/ui/theme-toggle'

export function SignupForm() {
  const [message, setMessage] = useState('')

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = String(new FormData(event.currentTarget).get('name') ?? '').trim()
    setMessage(`Đã ghi nhận đăng ký của ${name}.`)
  }

  return (
    <div className='relative min-h-dvh overflow-hidden bg-canvas text-ink'>
      <Lotus className='pointer-events-none absolute -right-48 -bottom-48 w-[560px]' />
      <div className='relative mx-auto flex max-w-md flex-col gap-8 px-4 py-8'>
        <header className='flex items-center justify-between gap-4'>
          <h1 className='font-display text-title'>Vietnam UI</h1>
          <ThemeToggle />
        </header>
        <main className='vui-card'>
          <form className='vui-card-body gap-4' onSubmit={onSubmit}>
            <h2 className='vui-card-title'>Đăng ký lớp học</h2>
            <Input label='Họ và tên' name='name' autoComplete='name' required />
            <DatePicker label='Ngày sinh' name='birthday' lunar />
            <CurrencyInput label='Học phí' name='fee' defaultValue={1500000} />
            <Button type='submit' className='self-start'>
              Đăng ký
            </Button>
            <p role='status' className='text-ink-muted'>
              {message}
            </p>
          </form>
        </main>
      </div>
    </div>
  )
}
