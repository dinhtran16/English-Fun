import { passagesFor } from './data/passages'
import type { NewWord, Passage, VocabWord } from './types'

export interface WritingExercise {
  passage: Passage
  /** Vocab words the learner should use; those found in the passage come first. */
  targets: VocabWord[]
}

/** Few enough bank words that the passage still reads naturally; the AI adds 2-3 new words too. */
const MAX_TARGETS = 3

/** Below this many saved words, exercises don't ask the learner to use words from their bank. */
export const MIN_BANK_FOR_TARGETS = 15

/** True if `text` contains `word` or a simple inflection of it (plural, -ed, -ing...). */
export function containsWord(text: string, word: string): boolean {
  if (word.length <= 3) return new RegExp(`\\b${escape(word)}s?\\b`, 'i').test(text)
  const stem = word.replace(/(e|y)$/, '')
  const re = new RegExp(`\\b${escape(stem)}[a-z]{0,4}\\b`, 'i')
  return re.test(text)
}

/** True if a passage token (already normalized) is one of the AI's new words. */
export function isNewWordToken(token: string, w: NewWord): boolean {
  return token === w.word || token === w.form || containsWord(token, w.word)
}

/** True if `token` is `word` itself or a regular inflection of it (plural, -ed, -ing, -er, -est, -ly). */
export function isFormOf(token: string, word: string): boolean {
  if (token === word) return true
  const rest = (stem: string) => (token.startsWith(stem) ? token.slice(stem.length) : null)
  const SUFFIX = /^(s|es|ed|ing|er|est|ly)$/
  if (word.endsWith('e')) {
    // care: cares, cared, carer, caring (not "career")
    return /^(s|d|r|ly)$/.test(rest(word) ?? '') || /^(ing|ed|er|est)$/.test(rest(word.slice(0, -1)) ?? '')
  }
  if (/[^aeiou]y$/.test(word) && /^(ies|ied|ier|iest|ily)$/.test(rest(word.slice(0, -1)) ?? '')) return true
  if (/[^aeiou][aeiou][^aeiouwxy]$/.test(word) && /^(ed|ing|er|est)$/.test(rest(word + word.slice(-1)) ?? ''))
    return true
  return SUFFIX.test(rest(word) ?? '')
}

/**
 * The passage's own meaning for a token, when it is one of the AI's new words: the learner should
 * save the meaning shown with the passage, not a dictionary's guess. Returns the word's base form.
 */
export function passageMeaning(token: string, words: NewWord[] = []): NewWord | undefined {
  return words.find((w) => token === w.form || isFormOf(token, w.word))
}

/** A meaning the app already has for a token: the passage's new words first, then the learner's bank. */
export function knownMeaning(
  token: string,
  newWords: NewWord[] = [],
  bank: VocabWord[] = [],
): { word: string; meaning: string } | undefined {
  return passageMeaning(token, newWords) ?? bank.find((w) => w.meaning && isFormOf(token, w.word))
}

function escape(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Least-practiced, newest words first, with some randomness so exercises vary. */
function rankWords(words: VocabWord[]): VocabWord[] {
  return shuffle(words).sort(
    (a, b) => a.practiceCount - b.practiceCount || b.addedAt - a.addedAt,
  )
}

/** Up to three words to practise (none while the bank is small): words already in `preferred` first, then same topic, then the rest. */
export function pickTargets(
  bank: VocabWord[],
  topicId: string,
  preferred: VocabWord[] = [],
): VocabWord[] {
  if (bank.length < MIN_BANK_FOR_TARGETS) return []
  const others = rankWords(bank).filter((w) => !preferred.includes(w))
  const sameTopic = others.filter((w) => w.topicId === topicId)
  const rest = others.filter((w) => w.topicId !== topicId)
  return [...rankWords(preferred), ...sameTopic, ...rest].slice(0, MAX_TARGETS)
}

/**
 * Builds a writing exercise for a topic: picks the passage that reuses the most
 * words from the learner's bank, then chooses up to three target words to practise.
 */
export function buildExercise(
  topicId: string,
  bank: VocabWord[],
  excludePassageId?: string,
): WritingExercise {
  const all = passagesFor(topicId)
  const candidates = all.length > 1 ? all.filter((p) => p.id !== excludePassageId) : all

  const scored = shuffle(candidates).map((p) => ({
    passage: p,
    hits: bank.filter((w) => containsWord(p.en, w.word)),
  }))
  scored.sort((a, b) => b.hits.length - a.hits.length)
  const { passage, hits } = scored[0]

  return { passage: { ...passage, source: 'builtin' }, targets: pickTargets(bank, topicId, hits) }
}

/** Rough share of the reference's words that appear in the learner's text (0-100). */
export function overlapScore(answer: string, reference: string): number {
  const tokens = (s: string) =>
    s
      .toLowerCase()
      .split(/[^a-z']+/)
      .filter((t) => t.length > 2)
  const ref = new Set(tokens(reference))
  const ans = new Set(tokens(answer))
  if (ref.size === 0) return 0
  let hit = 0
  ref.forEach((t) => ans.has(t) && hit++)
  return Math.round((hit / ref.size) * 100)
}
