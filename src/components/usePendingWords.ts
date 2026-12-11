import { useCallback, useEffect } from 'react'
import { useDraft } from '../persist'
import type { LookupResult } from '../dictionary'
import { normalizeWord } from '../storage'

export interface PendingWord {
  word: string
  status: 'loading' | 'done'
  info?: LookupResult
  meaning: string
  /** Already added to the word bank; it stays in the list until the topic or skill changes. */
  saved?: boolean
}

/** Draft key of the word list; App keeps it when a new exercise starts. */
export const PENDING_KEY = 'pending'

interface Stored {
  scope: string
  words: PendingWord[]
}

/**
 * Holds the words dragged into the panel; each new word is looked up automatically by WordPanel.
 * The list belongs to one topic and skill (`scope`): it survives a new passage, a page reload and
 * leaving to the home screen, and starts empty when the learner picks another topic or skill.
 */
export function usePendingWords(
  scope: string,
  /** A meaning the app already knows for a word (from the passage or the bank), preferred over the dictionary's. */
  knownMeaning?: (word: string) => { word: string; meaning: string } | undefined,
) {
  const [stored, setStored] = useDraft<Stored>(PENDING_KEY, { scope, words: [] })
  const pending = stored.scope === scope && Array.isArray(stored.words) ? stored.words : []

  // A list from another topic or skill is dropped, so it doesn't come back later.
  useEffect(() => {
    if (stored.scope !== scope) setStored({ scope, words: [] })
  }, [stored.scope, scope, setStored])

  // Stable, since WordPanel's lookup effect depends on it.
  const setPending = useCallback<React.Dispatch<React.SetStateAction<PendingWord[]>>>(
    (action) =>
      setStored((prev) => {
        const words = prev.scope === scope && Array.isArray(prev.words) ? prev.words : []
        return { scope, words: typeof action === 'function' ? action(words) : action }
      }),
    [scope, setStored],
  )

  /**
   * `meaning` pre-fills the meaning (e.g. from the AI); otherwise the passage's or the bank's meaning
   * is used when there is one. The dictionary lookup still runs, for phonetics and examples, but
   * only fills the meaning when nothing else did.
   */
  const addPending = (raw: string, meaning = '') => {
    let word = normalizeWord(raw)
    if (!word) return
    if (!meaning) {
      const known = knownMeaning?.(word)
      if (known?.meaning) {
        word = normalizeWord(known.word) || word
        meaning = known.meaning
      }
    }
    setPending((prev) => {
      const found = prev.find((p) => p.word === word)
      // A word dragged in again moves back to the top, ready to edit. A known meaning replaces one
      // the dictionary filled in, but never one the learner typed.
      if (found) {
        const auto = !found.meaning || found.meaning === found.info?.meaning
        const next = { ...found, saved: false, meaning: meaning && auto ? meaning : found.meaning }
        return [next, ...prev.filter((p) => p !== found)]
      }
      return [{ word, status: 'loading', meaning }, ...prev]
    })
  }

  return { pending, setPending, addPending }
}
