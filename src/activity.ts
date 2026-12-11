import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Practice activity: for each day (learner's local date, YYYY-MM-DD) the app was opened, the
 * number of exercises done. A day that is present with 0 means "opened the app, no exercise".
 * Kept in localStorage per account (or "guest"), and synced to /api/activity when signed in
 * so every device shows the same chart. The server merges with MAX, so syncs can repeat safely.
 */
export type ActivityDays = Record<string, number>

const KEY = (user: string | null) => `english-fun:activity:${user ?? 'guest'}`
/** Exercises already counted today ("day|skill|passage id"), so a reloaded draft isn't counted twice. */
const DONE_KEY = 'english-fun:activity-done'
const EVENT = 'english-fun:exercise'
const KEEP_DAYS = 400
const PUSH_DELAY_MS = 1000

const pad = (n: number) => String(n).padStart(2, '0')
export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const today = () => dayKey(new Date())

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage may be unavailable (private mode); the chart then covers this visit only.
  }
}

/** Drops days older than the chart can show. */
function trim(days: ActivityDays): ActivityDays {
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - KEEP_DAYS)
  const min = dayKey(cutoff)
  return Object.fromEntries(Object.entries(days).filter(([d]) => d >= min))
}

function merge(a: ActivityDays, b: ActivityDays): ActivityDays {
  const out = { ...a }
  for (const [d, n] of Object.entries(b)) out[d] = Math.max(out[d] ?? 0, n)
  return out
}

/**
 * Called by the reading and writing screens when an exercise is done. `id` names the exercise
 * (skill and passage); the same one is counted once a day.
 */
export function logExercise(id: string) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: id }))
}

async function sync(days: ActivityDays): Promise<ActivityDays> {
  const res = await fetch('/api/activity', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ days }),
    credentials: 'same-origin',
  })
  if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) throw new Error(`activity ${res.status}`)
  return ((await res.json()) as { days: ActivityDays }).days
}

/** This account's saved copy, with today marked as active. */
function load(user: string | null): ActivityDays {
  const local = trim(read<ActivityDays>(KEY(user), {}))
  const d = today()
  return d in local ? local : { ...local, [d]: 0 }
}

/** The learner's activity. Opening the app marks today as active. */
export function useActivity(user: string | null) {
  const [state, setState] = useState(() => ({ user, days: load(user) }))
  // Another account (or signing out): switch to its copy during render.
  if (state.user !== user) setState({ user, days: load(user) })
  const days = state.user === user ? state.days : load(user)
  const daysRef = useRef(days)
  const timer = useRef<number | undefined>(undefined)

  const update = useCallback(
    (fn: (d: ActivityDays) => ActivityDays) =>
      setState((s) => (s.user === user ? { user, days: fn(s.days) } : s)),
    [user],
  )

  // Keep the saved copy current.
  useEffect(() => {
    daysRef.current = state.days
    write(KEY(state.user), state.days)
  }, [state])

  const push = useCallback(() => {
    if (!user) return
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      sync(daysRef.current)
        .then((server) => update((d) => trim(merge(d, server))))
        .catch(() => {
          // Offline or signed out: the local copy is sent again on the next change or visit.
        })
    }, PUSH_DELAY_MS)
  }, [user, update])

  // Send this account's days to the server and get the other devices' days back.
  useEffect(() => {
    push()
    return () => window.clearTimeout(timer.current)
  }, [push])

  useEffect(() => {
    const onExercise = (e: Event) => {
      const d = today()
      const id = `${d}|${(e as CustomEvent<string>).detail}`
      const done = read<string[]>(DONE_KEY, []).filter((x) => x.startsWith(`${d}|`))
      if (done.includes(id)) return
      write(DONE_KEY, [...done, id])
      update((cur) => ({ ...cur, [d]: (cur[d] ?? 0) + 1 }))
      push()
    }
    window.addEventListener(EVENT, onExercise)
    return () => window.removeEventListener(EVENT, onExercise)
  }, [update, push])

  return days
}
