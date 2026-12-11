/**
 * Practice activity API: for each day the learner opened the app, how many exercises they did.
 * Drives the GitHub-style activity chart on the home screen. Every request needs a signed-in user.
 *
 *   GET  /api/activity                                   -> { days: { 'YYYY-MM-DD': exercises } } (last 400 days)
 *   POST /api/activity  body { days: { day: exercises } } -> merges (the higher count wins), returns the same as GET
 *
 * Days are in the learner's local time, so the client sends them. Merging with MAX keeps
 * repeated or retried syncs harmless.
 */
import { currentUser } from './auth'
import { ensureSchema, json, type Env } from './http'

const DAY = /^\d{4}-\d{2}-\d{2}$/
const KEEP_DAYS = 400
const MAX_DAYS_PER_REQUEST = 400
const MAX_EXERCISES_PER_DAY = 1000

const dayOffset = (offsetDays: number) => new Date(Date.now() + offsetDays * 86400000).toISOString().slice(0, 10)

async function read(env: Env, user: string) {
  const { results } = await env.DB.prepare(
    'SELECT day, exercises FROM activity_days WHERE username = ? AND day >= ? ORDER BY day',
  )
    .bind(user, dayOffset(-KEEP_DAYS))
    .all<{ day: string; exercises: number }>()
  return json({ days: Object.fromEntries(results.map((r) => [r.day, r.exercises])) })
}

export async function handleActivity(request: Request, env: Env): Promise<Response> {
  if (!env.DB) return json({ error: 'db_not_bound' }, 503)
  const user = await currentUser(request, env)
  if (!user) return json({ error: 'not_signed_in' }, 401)
  await ensureSchema(env)

  if (request.method === 'GET') return read(env, user)
  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)

  let body: { days?: unknown }
  try {
    body = await request.json()
  } catch {
    return json({ error: 'invalid_json' }, 400)
  }
  if (!body.days || typeof body.days !== 'object' || Array.isArray(body.days)) {
    return json({ error: 'days_must_be_object' }, 400)
  }
  // Time zones put the learner's "today" up to a day either side of the server's.
  const oldest = dayOffset(-KEEP_DAYS)
  const newest = dayOffset(1)
  const entries = Object.entries(body.days as Record<string, unknown>).filter(
    ([day, n]) =>
      DAY.test(day) &&
      day >= oldest &&
      day <= newest &&
      typeof n === 'number' &&
      Number.isInteger(n) &&
      n >= 0 &&
      n <= MAX_EXERCISES_PER_DAY,
  ) as [string, number][]
  if (entries.length > MAX_DAYS_PER_REQUEST) return json({ error: 'too_many_days' }, 413)

  if (entries.length) {
    const upsert = env.DB.prepare(
      `INSERT INTO activity_days (username, day, exercises) VALUES (?, ?, ?)
       ON CONFLICT (username, day) DO UPDATE SET exercises = MAX(exercises, excluded.exercises)`,
    )
    await env.DB.batch(entries.map(([day, n]) => upsert.bind(user, day, n)))
  }
  return read(env, user)
}
