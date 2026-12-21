'use client'

import { createContext, useContext, type ComponentProps, type ReactNode } from 'react'

import { cx } from '@/registry/vui/lib/vui'

export interface StepsLabels {
  /** Read after the title of a finished step. Default: "đã xong". */
  done: string
  /** Read after the title of a step with an error. Default: "có lỗi". */
  danger: string
}

const LABELS: StepsLabels = { done: 'đã xong', danger: 'có lỗi' }
const LabelsContext = createContext<StepsLabels>(LABELS)

export interface StepsProps extends ComponentProps<'ol'> {
  orientation?: 'horizontal' | 'vertical'
  /** 'bac-thang': the steps climb like rice terraces, each on its plot (bare, flooded while current, planted when done). */
  variant?: 'bac-thang'
  /** The words screen readers hear after a step's title, for all steps at once: labels={{ done: 'done', danger: 'has an error' }}. */
  labels?: Partial<StepsLabels>
}

/**
 * Where a task of several steps has got to. It only shows progress: moving between steps
 * is up to you. Name it: <Steps aria-label='Đăng ký giỗ họ'>.
 */
export function Steps({ orientation = 'horizontal', variant, labels, className, ...props }: StepsProps) {
  const inherited = useContext(LabelsContext)
  return (
    <LabelsContext.Provider value={labels ? { ...inherited, ...labels } : inherited}>
      <ol
        className={cx('vui-steps', className)}
        data-orientation={orientation === 'vertical' ? 'vertical' : undefined}
        data-variant={variant}
        {...props}
      />
    </LabelsContext.Provider>
  )
}

export type StepStatus = 'done' | 'current' | 'upcoming' | 'danger'

export interface StepProps extends Omit<ComponentProps<'li'>, 'title'> {
  title: ReactNode
  /** A line under the title. */
  hint?: ReactNode
  status?: StepStatus
  /** The step you are on, when its status is something else: <Step status='danger' current />. */
  current?: boolean
  /**
   * Read after the title for screen readers, since the marker is only seen. Defaults to the
   * labels of <Steps> ("đã xong" / "có lỗi"); the current step is announced by aria-current.
   */
  statusText?: string
}

export function Step({ title, hint, status = 'upcoming', current = false, statusText, className, ...props }: StepProps) {
  const labels = useContext(LabelsContext)
  const spoken = statusText ?? (status === 'done' ? labels.done : status === 'danger' ? labels.danger : undefined)
  return (
    <li
      className={cx('vui-step', className)}
      data-status={status === 'done' || status === 'danger' ? status : undefined}
      aria-current={status === 'current' || current ? 'step' : undefined}
      {...props}>
      <span className='vui-step-marker' aria-hidden='true' />
      <span className='vui-step-body'>
        <span className='vui-step-title'>
          {title}
          {spoken && <span className='vui-sr-only'>, {spoken}</span>}
        </span>
        {hint && <span className='vui-step-hint'>{hint}</span>}
      </span>
    </li>
  )
}
