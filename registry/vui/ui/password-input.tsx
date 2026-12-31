'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import { useVuiLocale } from '@/registry/vui/lib/locale'
import { passwordInputText } from '@/registry/vui/lib/messages'
import { mergeRefs, onFormReset } from '@/registry/vui/lib/vui'
import { CheckIcon, EyeIcon, EyeOffIcon } from '@/registry/vui/ui/icons'
import {
  InputGroup,
  InputGroupButton,
  type InputGroupProps
} from '@/registry/vui/ui/input-group'

export interface PasswordRule {
  /** What the password needs: "Ít nhất 12 ký tự". */
  label: string
  test: (password: string) => boolean
}

export interface PasswordInputProps extends Omit<
  InputGroupProps,
  'type' | 'suffix' | 'children'
> {
  /** For a new password: each rule is listed under the field and ticked as it is met. Your server still has the last word. */
  rules?: PasswordRule[]
  /** Names the button that shows the password. Default "Hiện mật khẩu"; it stays the same in both states. */
  showLabel?: string
}

/**
 * A password with a button to read it. It hides again when the form is sent.
 * `autoComplete` is 'current-password'; use 'new-password' to sign up or change it, so password managers offer one.
 */
export function PasswordInput({
  rules,
  showLabel,
  autoComplete = 'current-password',
  value,
  defaultValue,
  onChange,
  disabled,
  ref,
  ...props
}: PasswordInputProps) {
  const words = passwordInputText[useVuiLocale() ?? 'vi']
  const [shown, setShown] = useState(false)
  const [typed, setTyped] = useState(String(defaultValue ?? ''))
  const input = useRef<HTMLInputElement>(null)
  const refs = useMemo(() => mergeRefs(input, ref), [ref])
  const password = value === undefined ? typed : String(value)

  useEffect(
    () =>
      onFormReset(input.current, () => setTyped(String(defaultValue ?? ''))),
    [defaultValue]
  )
  // A shown password would be kept by the browser as an ordinary text field
  useEffect(() => {
    const form = input.current?.form
    if (!form || !shown) return
    const hide = () => setShown(false)
    form.addEventListener('submit', hide)
    return () => form.removeEventListener('submit', hide)
  }, [shown])

  return (
    <InputGroup
      ref={refs}
      type={shown ? 'text' : 'password'}
      autoComplete={autoComplete}
      autoCapitalize='off'
      autoCorrect='off'
      spellCheck={false}
      value={value}
      defaultValue={defaultValue}
      disabled={disabled}
      {...props}
      onChange={(event) => {
        setTyped(event.currentTarget.value)
        onChange?.(event)
      }}
      suffix={
        <InputGroupButton
          aria-label={showLabel ?? words.show}
          aria-pressed={shown}
          disabled={disabled}
          onClick={() => setShown(!shown)}>
          {shown ? <EyeOffIcon /> : <EyeIcon />}
        </InputGroupButton>
      }>
      {rules && (
        <ul className='vui-password-rules'>
          {rules.map((rule) => {
            const met = rule.test(password)
            return (
              <li key={rule.label} data-met={met ? '' : undefined}>
                <span className='vui-password-mark' aria-hidden='true'>
                  {met && <CheckIcon />}
                </span>
                {rule.label}
                <span className='vui-sr-only'>
                  {met ? words.met : words.unmet}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </InputGroup>
  )
}
