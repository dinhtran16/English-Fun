/**
 * Shared parts of "Continue with Google" (google.ts) and "Sign in with Apple" (apple.ts):
 * the short-lived state cookie, redirects, and what happens once the provider has said who
 * the visitor is (sign in, link to the signed-in account, or create a new account).
 */
import { isLang } from '../src/i18n/languages'
import { createSession, currentUser, randomHex, saveLang } from './auth'
import { clientIp, ensureSchema, hit, type Env } from './http'

export type Provider = 'google' | 'apple'

/** Table that maps the provider's user id (`sub`) to a username. */
const TABLES: Record<Provider, string> = { google: 'google_accounts', apple: 'apple_accounts' }
const STATE_MAX_AGE = 10 * 60
const SIGNUP_PER_IP_PER_HOUR = 10

export async function hasProvider(env: Env, provider: Provider, username: string): Promise<boolean> {
  const row = await env.DB.prepare(`SELECT 1 FROM ${TABLES[provider]} WHERE username = ?`).bind(username).first()
  return !!row
}

export function base64url(bytes: ArrayBuffer | Uint8Array): string {
  let s = ''
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export const base64urlText = (text: string) => base64url(new TextEncoder().encode(text))

export function decodeBase64url(part: string): string {
  const b64 = part.replace(/-/g, '+').replace(/_/g, '/')
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4))
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))
}

/** The claims of a JWT, without checking its signature (only for tokens fetched straight from the provider over TLS). */
export function jwtClaims<T>(token: string | undefined): T | null {
  const payload = token?.split('.')[1]
  if (!payload) return null
  try {
    return JSON.parse(decodeBase64url(payload)) as T
  } catch {
    return null
  }
}

const cookieName = (provider: Provider) => `ef_${provider}`

export function stateCookie(provider: Provider, url: URL, value: string, maxAge = STATE_MAX_AGE): string {
  const secure = url.protocol === 'https:' ? '; Secure' : ''
  return `${cookieName(provider)}=${value}; Path=/api/auth/${provider}; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`
}

export function readStateCookie(provider: Provider, request: Request): string | null {
  for (const part of (request.headers.get('cookie') ?? '').split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k === cookieName(provider)) return v.join('=')
  }
  return null
}

export function redirect(location: string, cookies: string[] = [], status = 302): Response {
  const headers = new Headers({ location, 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' })
  for (const c of cookies) headers.append('set-cookie', c)
  return new Response(null, { status, headers })
}

/** Back to the app with an error code the sign-in screen can show. */
export const fail = (provider: Provider, url: URL, code: string) =>
  redirect(`/app/?auth_error=${code}`, [stateCookie(provider, url, '', 0)])

/** Turns "Đinh Trần" or "dinh.tran+x@gmail.com" into "dinh.tran"-style text. */
function slug(text: string, joiner: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, joiner)
    .replace(/[^a-z0-9_.-]/g, '')
    .slice(0, 24)
}

/** A free username based on the person's name or email address, e.g. "dinh.tran" or "dinh.tran-4821". */
async function pickUsername(env: Env, name: string | undefined, email: string | undefined): Promise<string> {
  let base = name ? slug(name, '.') : ''
  if (base.length < 3) base = slug((email ?? '').split('@')[0].split('+')[0], '')
  if (base.length < 3) base = `user${base}`
  for (let i = 0; i < 6; i++) {
    const candidate = i === 0 ? base : `${base}-${Math.floor(1000 + Math.random() * 9000)}`
    const taken = await env.DB.prepare('SELECT 1 FROM users WHERE username = ?').bind(candidate).first()
    if (!taken) return candidate
  }
  return `user-${randomHex(6)}`
}

export interface Identity {
  sub: string
  email?: string
  /** The person's name, when the provider shares it (Apple does, once). Used for the username. */
  name?: string
}

/**
 * Signs the visitor in once the provider has vouched for `who`. A known account signs in; a
 * visitor already signed in with a password gets this login linked; anyone else gets a new
 * account with no password (an empty hash never matches).
 */
export async function finishSignIn(
  provider: Provider,
  request: Request,
  env: Env,
  url: URL,
  who: Identity,
  lang: string | undefined,
  signupEnabled: boolean,
): Promise<Response> {
  await ensureSchema(env)
  const table = TABLES[provider]
  const linked = await env.DB.prepare(`SELECT username FROM ${table} WHERE sub = ?`)
    .bind(who.sub)
    .first<{ username: string }>()
  const signedIn = await currentUser(request, env)
  let username: string

  if (linked) {
    username = linked.username
  } else if (signedIn) {
    if (await hasProvider(env, provider, signedIn)) return fail(provider, url, `${provider}_other_account`)
    await env.DB.prepare(`INSERT INTO ${table} (sub, username, email, created_at) VALUES (?, ?, ?, ?)`)
      .bind(who.sub, signedIn, who.email ?? null, Date.now())
      .run()
    username = signedIn
  } else {
    if (!signupEnabled) return fail(provider, url, 'signup_disabled')
    if (!(await hit(env, `${provider}-signup-ip:${clientIp(request)}`, SIGNUP_PER_IP_PER_HOUR, 3600))) {
      return fail(provider, url, 'rate_limited')
    }
    username = await pickUsername(env, who.name, who.email)
    await env.DB.batch([
      env.DB.prepare('INSERT INTO users (username, password_hash, salt, created_at) VALUES (?, ?, ?, ?)').bind(
        username,
        '',
        '',
        Date.now(),
      ),
      env.DB.prepare(`INSERT INTO ${table} (sub, username, email, created_at) VALUES (?, ?, ?, ?)`).bind(
        who.sub,
        username,
        who.email ?? null,
        Date.now(),
      ),
    ])
    if (isLang(lang)) await saveLang(env, username, lang)
  }

  const session = await createSession(request, env, username)
  return redirect('/app/', [session, stateCookie(provider, url, '', 0)])
}
