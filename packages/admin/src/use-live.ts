'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { ApiError } from './api.js'

export interface LiveOptions {
  /** Milliseconds between one answer and the next question. Default 10000. */
  interval?: number
  /** Asks at once when it changes, and forgets the data of the one before. */
  resetKey?: string | number
}

export interface Live<T> {
  /** The latest answer; it stays when a later one fails. */
  data: T | undefined
  /** Why the latest question failed; undefined once one succeeds. */
  error: unknown
  /** True until the first answer. */
  loading: boolean
  updatedAt: Date | undefined
  /** Asks now. */
  refresh: () => void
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
export function useLive<T>(fetcher: (signal: AbortSignal) => Promise<T>, { interval = 10_000, resetKey }: LiveOptions = {}): Live<T> {
  const [known, setKnown] = useState<Known<T>>({ key: resetKey })
  const [round, setRound] = useState(0)
  const latest = useRef(fetcher)
  useEffect(() => {
    latest.current = fetcher
  })

  useEffect(() => {
    const stop = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined
    let asking = false
    let ended = false
    const ask = async () => {
      clearTimeout(timer)
      if (asking || ended || document.hidden) return
      asking = true
      try {
        const data = await latest.current(stop.signal)
        if (!stop.signal.aborted) setKnown({ key: resetKey, data, updatedAt: new Date() })
      } catch (error) {
        if (!stop.signal.aborted) setKnown((before) => ({ ...(before.key === resetKey && before), key: resetKey, error }))
        ended = error instanceof ApiError && error.status === 401
      }
      asking = false
      if (!stop.signal.aborted && !ended && !document.hidden) timer = setTimeout(ask, interval)
    }
    const onVisibility = () => {
      if (document.hidden) clearTimeout(timer)
      else void ask()
    }
    document.addEventListener('visibilitychange', onVisibility)
    void ask()
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      clearTimeout(timer)
      stop.abort()
    }
  }, [interval, resetKey, round])

  const own = known.key === resetKey ? known : undefined
  return {
    data: own?.data,
    error: own?.error,
    loading: own?.data === undefined && own?.error === undefined,
    updatedAt: own?.updatedAt,
    refresh: useCallback(() => setRound((n) => n + 1), [])
  }
}
