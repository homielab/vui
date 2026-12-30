'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { ApiError } from './api.js'

export interface LiveOptions {
  /** Milliseconds between one answer and the next question. Default 10000. */
  interval?: number
  /** Asks at once when it changes, and forgets the data of the one before. */
  resetKey?: string | number
  /** Keeps showing the data of the resetKey before, with `refreshing`, until the new one answers. */
  keepPrevious?: boolean
}

export interface Live<T> {
  /** The latest answer; it stays when a later one fails. */
  data: T | undefined
  /** Why the latest question failed; undefined once one succeeds. */
  error: unknown
  /** True until the first answer. */
  loading: boolean
  /** True while a question is on its way, the first included. */
  refreshing: boolean
  updatedAt: Date | undefined
  /** Asks now. Settles once it is answered or has failed (then `error` says why); it never rejects. */
  refresh: () => Promise<void>
}

interface Known<T> {
  key: LiveOptions['resetKey']
  data?: T
  error?: unknown
  updatedAt?: Date
}

/**
 * Asks again and again, for figures that move. It rests while the tab is hidden, asks at once
 * when the tab is back, and stops when the session has ended.
 */
export function useLive<T>(fetcher: (signal: AbortSignal) => Promise<T>, { interval = 10_000, resetKey, keepPrevious = false }: LiveOptions = {}): Live<T> {
  const [known, setKnown] = useState<Known<T>>({ key: resetKey })
  const [asking, setAsking] = useState(false)
  const askNow = useRef<() => Promise<void>>(async () => {})
  const latest = useRef(fetcher)
  useEffect(() => {
    latest.current = fetcher
  })

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let question: AbortController | undefined
    let newest: Promise<void> = Promise.resolve()
    let ended = false
    // `now`: someone asks, so an older question gives way and a hidden tab does not matter
    const ask = async (now = false): Promise<void> => {
      clearTimeout(timer)
      if (!now && (question || ended || document.hidden)) return
      question?.abort()
      const own = new AbortController()
      question = own
      setAsking(true)
      try {
        const data = await latest.current(own.signal)
        if (own.signal.aborted) return question === own ? undefined : newest
        setKnown({ key: resetKey, data, updatedAt: new Date() })
        ended = false
      } catch (error) {
        if (own.signal.aborted) return question === own ? undefined : newest
        setKnown((before) => ({ ...(before.key === resetKey && before), key: resetKey, error }))
        ended = error instanceof ApiError && error.status === 401
      }
      question = undefined
      setAsking(false)
      if (!ended && !document.hidden) timer = setTimeout(ask, interval)
    }
    // A question that gave way settles with the one that took its place
    askNow.current = () => (newest = ask(true))
    const onVisibility = () => {
      if (document.hidden) clearTimeout(timer)
      else void ask()
    }
    document.addEventListener('visibilitychange', onVisibility)
    void ask()
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      clearTimeout(timer)
      question?.abort()
    }
  }, [interval, resetKey])

  const own = known.key === resetKey ? known : undefined
  const data = own || !keepPrevious ? own?.data : known.data
  return {
    data,
    error: own?.error,
    loading: data === undefined && own?.error === undefined,
    refreshing: asking || !own,
    updatedAt: own || !keepPrevious ? own?.updatedAt : known.updatedAt,
    refresh: useCallback(() => askNow.current(), [])
  }
}
