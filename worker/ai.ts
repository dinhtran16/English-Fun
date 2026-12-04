/**
 * AI features, backed by DeepSeek's chat completions API (JSON output mode).
 *
 *   POST /api/ai/passage  { topicId, topicName, mode: 'reading'|'writing', level, lang, targetWords? }
 *                         -> { passage: { id, topicId, title, en, tr, lang, source: 'ai' }, remaining }
 *   POST /api/ai/grade    { source, reference, answer, lang, targetWords? }
 *                         -> { feedback: Feedback, remaining }
 *
 * `lang` is the learner's own language (see src/i18n/languages.ts): translations and
 * feedback are written in it. Both need a signed-in user and count towards a per-user daily limit.
 */
import { currentUser } from './auth'
import { ensureSchema, json, type Env } from './http'
import { isLang, languageInfo, type LangCode } from '../src/i18n/languages'

const DEFAULT_BASE_URL = 'https://api.deepseek.com'
const DEFAULT_MODEL = 'deepseek-chat'
const DEFAULT_DAILY_LIMIT = 50
const DEFAULT_NEW_USER_LIMIT = 10
const DEFAULT_GLOBAL_DAILY_LIMIT = 1000
const GLOBAL = '*' // ai_usage row that counts every user's calls together
const LEVELS = ['A2', 'B1', 'B2', 'C1'] as const
const LENGTH_BY_LEVEL: Record<string, string> = {
  A2: '60-80 words, short simple sentences, everyday vocabulary',
  B1: '80-110 words, mostly simple and compound sentences',
  B2: '110-150 words, varied sentence structures and some idioms',
  C1: '150-190 words, natural and nuanced, advanced vocabulary',
}

interface TargetWord {
  word: string
  meaning?: string
}

interface ChatMessage {
  role: 'system' | 'user'
  content: string
}

class AiError extends Error {
  constructor(
    public code: string,
    public status = 502,
  ) {
    super(code)
  }
}

async function chatJson<T>(env: Env, messages: ChatMessage[], maxTokens: number): Promise<T> {
  if (!env.DEEPSEEK_API_KEY) throw new AiError('ai_not_configured', 503)
  const res = await fetch(`${env.DEEPSEEK_BASE_URL ?? DEFAULT_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${env.DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: env.DEEPSEEK_MODEL ?? DEFAULT_MODEL,
      messages,
      response_format: { type: 'json_object' },
      max_tokens: maxTokens,
      temperature: 1.0,
    }),
  })
  if (res.status === 401) throw new AiError('ai_bad_key', 503)
  if (res.status === 402) throw new AiError('ai_no_balance', 503)
  if (res.status === 429) throw new AiError('ai_busy', 503)
  if (!res.ok) throw new AiError('ai_failed')
  const data = (await res.json()) as {
    choices?: { message?: { content?: string }; finish_reason?: string }[]
  }
  const content = data.choices?.[0]?.message?.content
  if (!content) throw new AiError('ai_empty')
  try {
    return JSON.parse(content) as T
  } catch {
    throw new AiError('ai_bad_json')
  }
}

const today = () => new Date().toISOString().slice(0, 10)

async function bump(env: Env, key: string): Promise<number> {
  const row = await env.DB.prepare(
    `INSERT INTO ai_usage (username, day, count) VALUES (?, ?, 1)
     ON CONFLICT (username, day) DO UPDATE SET count = count + 1
     RETURNING count`,
  )
    .bind(key, today())
    .first<{ count: number }>()
  return row?.count ?? 1
}

/**
 * Reserves one AI call; returns how many the user has left today, or throws when over a limit.
 * New accounts (first 24 hours) get a smaller allowance, and the whole app has a daily cap.
 */
async function takeQuota(env: Env, user: string): Promise<number> {
  const account = await env.DB.prepare('SELECT created_at FROM users WHERE username = ?')
    .bind(user)
    .first<{ created_at: number }>()
  const isNew = !account || Date.now() - account.created_at < 24 * 3600 * 1000
  const limit = isNew
    ? Number(env.AI_NEW_USER_LIMIT) || DEFAULT_NEW_USER_LIMIT
    : Number(env.AI_DAILY_LIMIT) || DEFAULT_DAILY_LIMIT
  const used = await bump(env, user)
  if (used > limit) throw new AiError(isNew ? 'new_user_limit' : 'daily_limit', 429)
  const globalLimit = Number(env.AI_GLOBAL_DAILY_LIMIT) || DEFAULT_GLOBAL_DAILY_LIMIT
  if ((await bump(env, GLOBAL)) > globalLimit) throw new AiError('global_limit', 429)
  return limit - used
}

/** Passages use at most three bank words so they read naturally; grading accepts older exercises with more. */
function cleanTargets(value: unknown, max = 3): TargetWord[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((w): w is TargetWord => !!w && typeof w.word === 'string' && w.word.length <= 64)
    .slice(0, max)
    .map((w) => ({
      word: w.word,
      meaning: typeof w.meaning === 'string' ? w.meaning.slice(0, 100) : undefined,
    }))
}

/** Words the learner already has, so the AI doesn't offer them as new words. */
function cleanKnown(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((w): w is string => typeof w === 'string' && w.length > 0 && w.length <= 40)
    .slice(0, 300)
    .map((w) => w.toLowerCase())
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** True if `text` contains `word` or a simple inflection of it. Mirrors containsWord in src/exercise.ts. */
function appearsIn(text: string, word: string): boolean {
  if (word.length <= 3) return new RegExp(`\\b${escapeRe(word)}s?\\b`, 'i').test(text)
  const stem = word.replace(/(e|y)$/, '')
  return new RegExp(`\\b${escapeRe(stem)}[a-z]{0,4}\\b`, 'i').test(text)
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '')

/** The learner's language from the request; Vietnamese for older clients that don't send one. */
const langOf = (v: unknown): LangCode => (isLang(v) ? v : 'vi')

async function generatePassage(request: Request, env: Env, user: string): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>
  const topicId = str(body.topicId, 40)
  const topicName = str(body.topicName, 60) || topicId
  const mode = body.mode === 'writing' ? 'writing' : 'reading'
  const level = LEVELS.includes(body.level as (typeof LEVELS)[number]) ? (body.level as string) : 'B1'
  const targets = cleanTargets(body.targetWords)
  const known = cleanKnown(body.knownWords)
  const lang = langOf(body.lang)
  const language = languageInfo(lang).english
  if (!topicId) return json({ error: 'missing_topic' }, 400)

  const recent = await env.DB.prepare(
    'SELECT data FROM passages WHERE username = ? AND topic_id = ? ORDER BY created_at DESC LIMIT 8',
  )
    .bind(user, topicId)
    .all<{ data: string }>()
  const recentTitles = [...new Set(recent.results.map((r) => (JSON.parse(r.data) as { title: string }).title))]

  const remaining = await takeQuota(env, user)

  const targetLine = targets.length
    ? `Work these words from the learner's word bank into the passage where they fit naturally (any inflection is fine): ${targets
        .map((t) => (t.meaning ? `"${t.word}" (${t.meaning})` : `"${t.word}"`))
        .join(', ')}. Natural, fluent English matters more than using every word: never force a word into an awkward sentence. List the ones you used in "usedWords".`
    : 'Set "usedWords" to an empty array.'

  const newWordsLine =
    `Also use 2 or 3 useful single words that are new for a ${level} learner and fit the topic, ` +
    `just slightly above the level, the kind a native speaker would naturally use here. ` +
    (known.length ? `Do not pick any of these words the learner already knows: ${known.join(', ')}. ` : '') +
    `List them in "newWords" as {"word": the base (dictionary) form, "form": the exact form used in the passage, "meaning": a short ${language} meaning as used in this passage}.`

  const purpose =
    mode === 'writing'
      ? `The learner will see only the ${language} version and must translate it into English, so the ${language} must be natural and its meaning must map clearly onto the English passage.`
      : 'The learner will read the English passage and may try to translate it.'

  const result = await chatJson<{
    title?: string
    en?: string
    tr?: string
    usedWords?: string[]
    newWords?: { word?: unknown; form?: unknown; meaning?: unknown }[]
  }>(
    env,
    [
      {
        role: 'system',
        content:
          `You write short, engaging English practice passages for an adult learner whose native language is ${language}. ` +
          'Write about realistic adult life (work, travel, technology, health, money, relationships...). ' +
          'Avoid lists and dialogues; write one coherent paragraph. ' +
          'Reply with a json object only: {"title": string, "en": string, "tr": string, "usedWords": string[], "newWords": [{"word": string, "form": string, "meaning": string}]}. ' +
          `"title" is in English. "tr" is a faithful, natural ${language} translation of "en".`,
      },
      {
        role: 'user',
        content: [
          `Topic: ${topicName}.`,
          `CEFR level: ${level} (${LENGTH_BY_LEVEL[level]}).`,
          purpose,
          targetLine,
          newWordsLine,
          recentTitles.length
            ? `Choose a different angle from these recent passages: ${recentTitles.map((t) => `"${t}"`).join(', ')}.`
            : '',
        ]
          .filter(Boolean)
          .join('\n'),
      },
    ],
    1500,
  )

  const en = str(result.en, 3000).trim()
  const tr = str(result.tr, 4000).trim()
  if (!en || !tr) throw new AiError('ai_bad_json')
  const targetSet = new Set(targets.map((t) => t.word.toLowerCase()))
  const newWords = (Array.isArray(result.newWords) ? result.newWords : [])
    .map((w) => {
      const word = str(w?.word, 40).trim().toLowerCase()
      const form = str(w?.form, 40).trim().toLowerCase()
      return { word, form: form && form !== word ? form : undefined, meaning: str(w?.meaning, 100).trim() }
    })
    .filter(
      (w) =>
        /^[a-z][a-z'-]*$/.test(w.word) &&
        !known.includes(w.word) &&
        !targetSet.has(w.word) &&
        (appearsIn(en, w.word) || (!!w.form && appearsIn(en, w.form))),
    )
    .slice(0, 3)
  const passage = {
    id: crypto.randomUUID(),
    topicId,
    title: str(result.title, 120).trim() || topicName,
    en,
    tr,
    lang,
    level,
    usedWords: Array.isArray(result.usedWords) ? result.usedWords.filter((w) => typeof w === 'string') : [],
    newWords,
    source: 'ai' as const,
  }
  await env.DB.prepare(
    'INSERT INTO passages (id, username, topic_id, mode, data, created_at) VALUES (?, ?, ?, ?, ?, ?)',
  )
    .bind(passage.id, user, topicId, mode, JSON.stringify(passage), Date.now())
    .run()
  return json({ passage, remaining })
}

export interface Feedback {
  score: number
  summary: string
  corrections: { original: string; suggestion: string; explanation: string }[]
  improved: string
  wordNotes: { word: string; used: boolean; note: string }[]
}

async function grade(request: Request, env: Env, user: string): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>
  // `vi` is the field name older clients send.
  const source = str(body.source ?? body.vi, 4000)
  const reference = str(body.reference, 3000)
  const answer = str(body.answer, 4000).trim()
  const targets = cleanTargets(body.targetWords, 6)
  const language = languageInfo(langOf(body.lang)).english
  if (!source || !answer) return json({ error: 'missing_fields' }, 400)

  const remaining = await takeQuota(env, user)
  const raw = await chatJson<Partial<Feedback>>(
    env,
    [
      {
        role: 'system',
        content:
          `You are a kind but precise English teacher for an adult learner whose native language is ${language}. ` +
          `Grade the learner's English translation of a ${language} passage. Judge meaning, grammar, word choice and naturalness; ` +
          'a different but correct wording is fine and must not be penalised. ' +
          `Write "summary", "explanation" and "note" in ${language}; quote English as English. ` +
          'Reply with a json object only: {"score": number 0-10, "summary": string, ' +
          '"corrections": [{"original": string, "suggestion": string, "explanation": string}], ' +
          '"improved": string, "wordNotes": [{"word": string, "used": boolean, "note": string}]}. ' +
          'List at most 6 corrections, most important first. "improved" is the learner\'s text with your fixes applied, keeping their style. ' +
          '"wordNotes" has one entry per target word: whether it was used and whether it was used correctly.',
      },
      {
        role: 'user',
        content: [
          `${language} passage:\n${source}`,
          reference ? `A reference translation (one possible answer):\n${reference}` : '',
          targets.length ? `Target words: ${targets.map((t) => t.word).join(', ')}` : 'Target words: none',
          `Learner's translation:\n${answer}`,
        ]
          .filter(Boolean)
          .join('\n\n'),
      },
    ],
    1800,
  )

  const feedback: Feedback = {
    score: Math.max(0, Math.min(10, Number(raw.score) || 0)),
    summary: str(raw.summary, 1000),
    corrections: (Array.isArray(raw.corrections) ? raw.corrections : []).slice(0, 8).map((c) => ({
      original: str(c?.original, 400),
      suggestion: str(c?.suggestion, 400),
      explanation: str(c?.explanation, 600),
    })),
    improved: str(raw.improved, 4000),
    wordNotes: (Array.isArray(raw.wordNotes) ? raw.wordNotes : []).slice(0, 8).map((n) => ({
      word: str(n?.word, 64),
      used: !!n?.used,
      note: str(n?.note, 400),
    })),
  }
  return json({ feedback, remaining })
}

export async function handleAi(request: Request, env: Env, action: string): Promise<Response> {
  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)
  const user = await currentUser(request, env)
  if (!user) return json({ error: 'not_signed_in' }, 401)
  await ensureSchema(env)
  try {
    if (action === 'passage') return await generatePassage(request, env, user)
    if (action === 'grade') return await grade(request, env, user)
    return json({ error: 'not_found' }, 404)
  } catch (err) {
    if (err instanceof AiError) return json({ error: err.code }, err.status)
    throw err
  }
}
