/**
 * Sign in with Apple (OpenID Connect, authorization code flow).
 *
 *   GET  /api/auth/apple/start?lang=vi -> redirects to Apple's sign-in page
 *   POST /api/auth/apple/callback      -> Apple posts the result here (response_mode=form_post, which
 *                                         Apple requires when asking for the name and email). Session
 *                                         cookies are SameSite=Lax and so are not sent with this
 *                                         cross-site POST, so it only redirects (303) to the GET below.
 *   GET  /api/auth/apple/callback      -> checks the state, exchanges the code, signs the visitor in
 *
 * Accounts, linking and new usernames work as for Google (see oauth.ts). Apple shares the
 * person's name only on their very first sign-in; it is used for the username when present.
 *
 * Needs APPLE_CLIENT_ID (the Services ID), APPLE_TEAM_ID, APPLE_KEY_ID (variables) and
 * APPLE_PRIVATE_KEY (secret: the contents of the .p8 key file). The return URL to register at
 * Apple is <site address>/api/auth/apple/callback.
 */
import { isLang } from '../src/i18n/languages'
import { randomHex } from './auth'
import { clientIp, hit, json, type Env } from './http'
import {
  base64url,
  base64urlText,
  fail as failWith,
  finishSignIn,
  hasProvider,
  jwtClaims,
  readStateCookie,
  redirect,
  stateCookie,
} from './oauth'

const AUTH_URL = 'https://appleid.apple.com/auth/authorize'
const TOKEN_URL = 'https://appleid.apple.com/auth/token'
const ISSUER = 'https://appleid.apple.com'
const START_PER_IP_PER_MINUTE = 20

export const appleConfigured = (env: Env) =>
  !!(env.APPLE_CLIENT_ID && env.APPLE_TEAM_ID && env.APPLE_KEY_ID && env.APPLE_PRIVATE_KEY)

export const hasApple = (env: Env, username: string) => hasProvider(env, 'apple', username)

const redirectUri = (url: URL) => `${url.origin}/api/auth/apple/callback`

const fail = (url: URL, code: string) => failWith('apple', url, code)

async function start(request: Request, env: Env, url: URL): Promise<Response> {
  if (!appleConfigured(env)) return fail(url, 'apple_not_configured')
  if (!(await hit(env, `apple-start-ip:${clientIp(request)}`, START_PER_IP_PER_MINUTE, 60))) {
    return fail(url, 'rate_limited')
  }
  const state = randomHex(16)
  const nonce = randomHex(16)
  const lang = url.searchParams.get('lang')
  const target = new URL(env.APPLE_AUTH_URL ?? AUTH_URL)
  target.search = new URLSearchParams({
    client_id: env.APPLE_CLIENT_ID!,
    redirect_uri: redirectUri(url),
    response_type: 'code',
    response_mode: 'form_post',
    scope: 'name email',
    state,
    nonce,
  }).toString()
  const value = [state, nonce, isLang(lang) ? lang : ''].join('.')
  return redirect(target.toString(), [stateCookie('apple', url, value)])
}

/** Apple's form post: pass the fields on to the GET callback, where the visitor's cookies are sent. */
async function receivePost(request: Request, url: URL): Promise<Response> {
  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return fail(url, 'apple_failed')
  }
  const field = (k: string) => {
    const v = form.get(k)
    return typeof v === 'string' ? v : ''
  }
  const next = new URLSearchParams()
  for (const k of ['code', 'state', 'error']) {
    const v = field(k).slice(0, 2048)
    if (v) next.set(k, v)
  }
  // `user` comes only on the first sign-in: {"name":{"firstName":"..","lastName":".."},"email":".."}
  try {
    const user = JSON.parse(field('user') || 'null') as { name?: { firstName?: string; lastName?: string } } | null
    const name = [user?.name?.firstName, user?.name?.lastName].filter((s) => typeof s === 'string' && s).join(' ')
    if (name) next.set('name', name.slice(0, 64))
  } catch {
    // no name, the email is used instead
  }
  return redirect(`/api/auth/apple/callback?${next}`, [], 303)
}

function pemBody(pem: string): Uint8Array {
  const b64 = pem.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '')
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
}

/** Apple's "client secret" is a short-lived JWT signed (ES256) with the private key from the developer account. */
async function clientSecret(env: Env): Promise<string> {
  const key = await crypto.subtle.importKey(
    'pkcs8',
    pemBody(env.APPLE_PRIVATE_KEY!),
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign'],
  )
  const now = Math.floor(Date.now() / 1000)
  const header = base64urlText(JSON.stringify({ alg: 'ES256', kid: env.APPLE_KEY_ID }))
  const payload = base64urlText(
    JSON.stringify({ iss: env.APPLE_TEAM_ID, iat: now, exp: now + 300, aud: ISSUER, sub: env.APPLE_CLIENT_ID }),
  )
  // WebCrypto gives the raw r||s signature that JWS expects.
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(`${header}.${payload}`))
  return `${header}.${payload}.${base64url(sig)}`
}

interface IdClaims {
  iss?: string
  aud?: string
  sub?: string
  email?: string
  exp?: number
  nonce?: string
}

/** Exchanges the code for tokens. The ID token comes straight from Apple over TLS, so its claims can be trusted after checking them. */
async function exchangeCode(env: Env, url: URL, code: string, nonce: string): Promise<IdClaims | null> {
  let data: { id_token?: string }
  try {
    const res = await fetch(env.APPLE_TOKEN_URL ?? TOKEN_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: env.APPLE_CLIENT_ID!,
        client_secret: await clientSecret(env),
        redirect_uri: redirectUri(url),
        grant_type: 'authorization_code',
      }),
    })
    if (!res.ok) return null
    data = await res.json()
  } catch {
    return null
  }
  const claims = jwtClaims<IdClaims>(data.id_token)
  if (!claims) return null
  const valid =
    claims.iss === ISSUER &&
    claims.aud === env.APPLE_CLIENT_ID &&
    typeof claims.sub === 'string' &&
    typeof claims.exp === 'number' &&
    claims.exp * 1000 > Date.now() &&
    claims.nonce === nonce
  return valid ? claims : null
}

async function callback(request: Request, env: Env, url: URL): Promise<Response> {
  if (!appleConfigured(env)) return fail(url, 'apple_not_configured')
  const [state, nonce, lang] = (readStateCookie('apple', request) ?? '').split('.')
  const code = url.searchParams.get('code')
  if (url.searchParams.get('error')) return fail(url, 'apple_cancelled')
  if (!state || !nonce || !code || url.searchParams.get('state') !== state) return fail(url, 'apple_failed')

  const claims = await exchangeCode(env, url, code, nonce)
  if (!claims?.sub) return fail(url, 'apple_failed')
  const name = url.searchParams.get('name') ?? undefined
  return finishSignIn(
    'apple',
    request,
    env,
    url,
    { sub: claims.sub, email: claims.email, name },
    lang,
    env.APPLE_SIGNUP_ENABLED !== 'false',
  )
}

export async function handleApple(request: Request, env: Env, action: string): Promise<Response> {
  const url = new URL(request.url)
  if (action === 'callback' && request.method === 'POST') return receivePost(request, url)
  if (request.method !== 'GET') return json({ error: 'method_not_allowed' }, 405)
  if (action === 'start') return start(request, env, url)
  if (action === 'callback') return callback(request, env, url)
  return json({ error: 'not_found' }, 404)
}
