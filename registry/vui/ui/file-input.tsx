'use client'

import { useId, useMemo, useRef, useState, type ComponentProps, type DragEvent, type ReactNode } from 'react'

import { cx, mergeRefs } from '@/registry/vui/lib/vui'

export interface FileInputProps extends Omit<ComponentProps<'input'>, 'type' | 'size'> {
  label: ReactNode
  hint?: ReactNode
  /** Replaces the hint, in danger colour with a warning mark, and is read out when it appears. */
  error?: ReactNode
  size?: 'sm' | 'md'
  /** Words for a drop zone around the input ("Kéo ảnh vào đây, hoặc"); left out, no zone. */
  dropzone?: ReactNode
  /** Classes for the wrapper; className goes on the <input>. */
  fieldClassName?: string
}

/** Whether a file passes an `accept` list: ".pdf", "image/*", "image/png", separated by commas. */
function accepts(accept: string, file: File) {
  const rules = accept
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean)
  if (!rules.length) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return rules.some((rule) =>
    rule.startsWith('.') ? name.endsWith(rule) : rule.endsWith('/*') ? type.startsWith(rule.slice(0, -1)) : type === rule
  )
}

/**
 * The native file input, its button drawn like a secondary Button. With `dropzone`, files
 * dropped anywhere on the zone go to the real input (its change event fires as usual),
 * within `accept` and `multiple` like files picked in the dialog.
 */
export function FileInput({
  label,
  hint,
  error,
  size = 'md',
  dropzone,
  className,
  fieldClassName,
  id,
  ref,
  required,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: FileInputProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const noteId = error || hint ? `${inputId}-note` : undefined
  const inputRef = useRef<HTMLInputElement>(null)
  const refs = useMemo(() => mergeRefs(inputRef, ref), [ref])
  const [dragging, setDragging] = useState(false)

  const input = (
    <input
      ref={refs}
      id={inputId}
      type='file'
      className={cx('vui-file', className)}
      data-size={size === 'sm' ? 'sm' : undefined}
      required={required}
      {...props}
      aria-invalid={error ? true : invalid}
      aria-describedby={cx(describedBy, noteId) || undefined}
    />
  )

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    const target = inputRef.current
    if (!target || target.disabled) return
    // As the file dialog would: only what `accept` allows, and one file unless `multiple`
    const dropped = Array.from(event.dataTransfer.files)
    const allowed = dropped.filter((file) => accepts(target.accept, file))
    const kept = target.multiple ? allowed : allowed.slice(0, 1)
    if (!kept.length) return
    if (kept.length === dropped.length) {
      target.files = event.dataTransfer.files
    } else {
      const list = new DataTransfer()
      for (const file of kept) list.items.add(file)
      target.files = list.files
    }
    target.dispatchEvent(new Event('change', { bubbles: true }))
  }

  return (
    <div className={cx('vui-field', fieldClassName)} data-invalid={error ? '' : undefined}>
      <label className='vui-label' htmlFor={inputId}>
        {label}
        {required && (
          <span className='vui-required' aria-hidden='true'>
            {' '}*
          </span>
        )}
      </label>
      {dropzone ? (
        <div
          className='vui-dropzone'
          data-dragging={dragging ? '' : undefined}
          onDragOver={(event) => {
            // Always handled, so a file dropped on a disabled zone does not open in the tab
            event.preventDefault()
            if (inputRef.current?.disabled) event.dataTransfer.dropEffect = 'none'
            else setDragging(true)
          }}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false)
          }}
          onDrop={onDrop}>
          <p className='vui-dropzone-text'>{dropzone}</p>
          {input}
        </div>
      ) : (
        input
      )}
      {error ? (
        <div key='error' id={noteId} className='vui-hint' role='alert'>
          {error}
        </div>
      ) : (
        hint && (
          <div key='hint' id={noteId} className='vui-hint'>
            {hint}
          </div>
        )
      )}
    </div>
  )
}
