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
import { randomHex } from './auth'
import { clientIp, hit, json, type Env } from './http'
import { base64url, fail as failWith, finishSignIn, hasProvider, jwtClaims, readStateCookie, redirect, stateCookie } from './oauth'

const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const ISSUERS = ['https://accounts.google.com', 'accounts.google.com']
const START_PER_IP_PER_MINUTE = 20

export const googleConfigured = (env: Env) => !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET)

export const hasGoogle = (env: Env, username: string) => hasProvider(env, 'google', username)

const redirectUri = (url: URL) => `${url.origin}/api/auth/google/callback`

const fail = (url: URL, code: string) => failWith('google', url, code)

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
  return redirect(target.toString(), [stateCookie('google', url, value)])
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
  const claims = jwtClaims<IdClaims>(data.id_token)
  if (!claims) return null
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

async function callback(request: Request, env: Env, url: URL): Promise<Response> {
  if (!googleConfigured(env)) return fail(url, 'google_not_configured')
  const [state, verifier, lang] = (readStateCookie('google', request) ?? '').split('.')
  const code = url.searchParams.get('code')
  if (url.searchParams.get('error')) return fail(url, 'google_cancelled')
  if (!state || !verifier || !code || url.searchParams.get('state') !== state) return fail(url, 'google_failed')

  const claims = await exchangeCode(env, url, code, verifier)
  if (!claims?.sub) return fail(url, 'google_failed')
  return finishSignIn('google', request, env, url, { sub: claims.sub, email: claims.email }, lang, env.GOOGLE_SIGNUP_ENABLED !== 'false')
}

export async function handleGoogle(request: Request, env: Env, action: string): Promise<Response> {
  if (request.method !== 'GET') return json({ error: 'method_not_allowed' }, 405)
  const url = new URL(request.url)
  if (action === 'start') return start(request, env, url)
  if (action === 'callback') return callback(request, env, url)
  return json({ error: 'not_found' }, 404)
}
