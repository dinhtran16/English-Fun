/**
 * Sign in with Google (OpenID Connect, authorization code flow with PKCE).
 *
 *   GET /api/auth/google/start?lang=vi  -> redirects to Google's consent screen
 *   GET /api/auth/google/callback       -> Google sends the visitor back here; we sign them in
 *                                          and redirect to /app/ (or /app/?auth_error=<code>)
 *
 * The first Google sign-in creates an account (username taken from the email address). If
 * the visitor is already signed in with a username + password, their Google account is linked
 * to that account instead, so they can use either way afterwards.
 *
 * Needs GOOGLE_CLIENT_ID (variable) and GOOGLE_CLIENT_SECRET (secret). The redirect URI to
 * register in Google Cloud is <site address>/api/auth/google/callback.
 */
import { isLang } from '../src/i18n/languages'
import { createSession, currentUser, randomHex, saveLang } from './auth'
import { clientIp, ensureSchema, hit, json, type Env } from './http'

const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const ISSUERS = ['https://accounts.google.com', 'accounts.google.com']
const STATE_COOKIE = 'ef_google'
const STATE_MAX_AGE = 10 * 60
const SIGNUP_PER_IP_PER_HOUR = 10
const START_PER_IP_PER_MINUTE = 20

export const googleConfigured = (env: Env) => !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET)

export async function hasGoogle(env: Env, username: string): Promise<boolean> {
  const row = await env.DB.prepare('SELECT 1 FROM google_accounts WHERE username = ?').bind(username).first()
  return !!row
}

const redirectUri = (url: URL) => `${url.origin}/api/auth/google/callback`

function base64url(bytes: ArrayBuffer | Uint8Array): string {
  let s = ''
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function decodeBase64url(part: string): string {
  const b64 = part.replace(/-/g, '+').replace(/_/g, '/')
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4))
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))
}

function stateCookie(url: URL, value: string, maxAge: number): string {
  const secure = url.protocol === 'https:' ? '; Secure' : ''
  return `${STATE_COOKIE}=${value}; Path=/api/auth/google; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`
}

function readStateCookie(request: Request): string | null {
  for (const part of (request.headers.get('cookie') ?? '').split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k === STATE_COOKIE) return v.join('=')
  }
  return null
}

function redirect(location: string, cookies: string[] = []): Response {
  const headers = new Headers({ location, 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' })
  for (const c of cookies) headers.append('set-cookie', c)
  return new Response(null, { status: 302, headers })
}

/** Back to the app with an error code the sign-in screen can show. */
const fail = (url: URL, code: string) => redirect(`/app/?auth_error=${code}`, [stateCookie(url, '', 0)])

async function start(request: Request, env: Env, url: URL): Promise<Response> {
  if (!googleConfigured(env)) return fail(url, 'google_not_configured')
  if (!(await hit(env, `google-start-ip:${clientIp(request)}`, START_PER_IP_PER_MINUTE, 60))) {
    return fail(url, 'rate_limited')
  }
  const state = randomHex(16)
  const verifier = randomHex(32)
  const challenge = base64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)))
  const lang = url.searchParams.get('lang')
  const target = new URL(env.GOOGLE_AUTH_URL ?? AUTH_URL)
  target.search = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID!,
    redirect_uri: redirectUri(url),
    response_type: 'code',
    scope: 'openid email',
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    prompt: 'select_account',
  }).toString()
  const value = [state, verifier, isLang(lang) ? lang : ''].join('.')
  return redirect(target.toString(), [stateCookie(url, value, STATE_MAX_AGE)])
}

interface IdClaims {
  iss?: string
  aud?: string
  sub?: string
  email?: string
  email_verified?: boolean | string
  exp?: number
}

/** Exchanges the code for tokens. The ID token comes straight from Google over TLS, so its claims can be trusted after checking them. */
async function exchangeCode(env: Env, url: URL, code: string, verifier: string): Promise<IdClaims | null> {
  let data: { id_token?: string }
  try {
    const res = await fetch(env.GOOGLE_TOKEN_URL ?? TOKEN_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID!,
        client_secret: env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: redirectUri(url),
        grant_type: 'authorization_code',
        code_verifier: verifier,
      }),
    })
    if (!res.ok) return null
    data = await res.json()
  } catch {
    return null
  }
  const payload = data.id_token?.split('.')[1]
  if (!payload) return null
  let claims: IdClaims
  try {
    claims = JSON.parse(decodeBase64url(payload))
  } catch {
    return null
  }
  const verified = claims.email_verified === true || claims.email_verified === 'true'
  const valid =
    ISSUERS.includes(claims.iss ?? '') &&
    claims.aud === env.GOOGLE_CLIENT_ID &&
    typeof claims.sub === 'string' &&
    typeof claims.exp === 'number' &&
    claims.exp * 1000 > Date.now() &&
    verified
  return valid ? claims : null
}

/** A free username based on the email address, e.g. "dinh.tran" or "dinh.tran-4821". */
async function pickUsername(env: Env, email: string | undefined): Promise<string> {
  let base = (email ?? '').split('@')[0].split('+')[0].toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 24)
  if (base.length < 3) base = `user${base}`
  for (let i = 0; i < 6; i++) {
    const name = i === 0 ? base : `${base}-${Math.floor(1000 + Math.random() * 9000)}`
    const taken = await env.DB.prepare('SELECT 1 FROM users WHERE username = ?').bind(name).first()
    if (!taken) return name
  }
  return `user-${randomHex(6)}`
}

async function callback(request: Request, env: Env, url: URL): Promise<Response> {
  if (!googleConfigured(env)) return fail(url, 'google_not_configured')
  const [state, verifier, lang] = (readStateCookie(request) ?? '').split('.')
  const code = url.searchParams.get('code')
  if (url.searchParams.get('error')) return fail(url, 'google_cancelled')
  if (!state || !verifier || !code || url.searchParams.get('state') !== state) return fail(url, 'google_failed')

  const claims = await exchangeCode(env, url, code, verifier)
  if (!claims?.sub) return fail(url, 'google_failed')
  await ensureSchema(env)

  const linked = await env.DB.prepare('SELECT username FROM google_accounts WHERE sub = ?')
    .bind(claims.sub)
    .first<{ username: string }>()
  const signedIn = await currentUser(request, env)
  let username: string

  if (linked) {
    username = linked.username
  } else if (signedIn) {
    // Link this Google account to the account the visitor is signed in with.
    if (await hasGoogle(env, signedIn)) return fail(url, 'google_other_account')
    await env.DB.prepare('INSERT INTO google_accounts (sub, username, email, created_at) VALUES (?, ?, ?, ?)')
      .bind(claims.sub, signedIn, claims.email ?? null, Date.now())
      .run()
    username = signedIn
  } else {
    if (env.GOOGLE_SIGNUP_ENABLED === 'false') return fail(url, 'signup_disabled')
    if (!(await hit(env, `google-signup-ip:${clientIp(request)}`, SIGNUP_PER_IP_PER_HOUR, 3600))) {
      return fail(url, 'rate_limited')
    }
    username = await pickUsername(env, claims.email)
    // No password: an empty hash never matches, so this account signs in with Google only.
    await env.DB.batch([
      env.DB.prepare('INSERT INTO users (username, password_hash, salt, created_at) VALUES (?, ?, ?, ?)').bind(
        username,
        '',
        '',
        Date.now(),
      ),
      env.DB.prepare('INSERT INTO google_accounts (sub, username, email, created_at) VALUES (?, ?, ?, ?)').bind(
        claims.sub,
        username,
        claims.email ?? null,
        Date.now(),
      ),
    ])
    if (isLang(lang)) await saveLang(env, username, lang)
  }

  const session = await createSession(request, env, username)
  return redirect('/app/', [session, stateCookie(url, '', 0)])
}

export async function handleGoogle(request: Request, env: Env, action: string): Promise<Response> {
  if (request.method !== 'GET') return json({ error: 'method_not_allowed' }, 405)
  const url = new URL(request.url)
  if (action === 'start') return start(request, env, url)
  if (action === 'callback') return callback(request, env, url)
  return json({ error: 'not_found' }, 404)
}
