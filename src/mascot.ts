/** Lets any screen make the 3D mascot celebrate (a new word saved, an exercise finished...). */
const EVENT = 'english-fun:celebrate'

export const celebrate = () => window.dispatchEvent(new Event(EVENT))

export function onCelebrate(fn: () => void) {
  window.addEventListener(EVENT, fn)
  return () => window.removeEventListener(EVENT, fn)
}

/** How the exercise went, which picks what the mascot says (`praise` in the locale files). */
export type PraiseKind = 'great' | 'done' | 'effort' | 'reading'
const PRAISE_EVENT = 'english-fun:praise'

/** An exercise is finished: the mascot hops and says something encouraging. */
export function praise(kind: PraiseKind) {
  window.dispatchEvent(new CustomEvent<PraiseKind>(PRAISE_EVENT, { detail: kind }))
  celebrate()
}

export function onPraise(fn: (kind: PraiseKind) => void) {
  const listener = (e: Event) => fn((e as CustomEvent<PraiseKind>).detail)
  window.addEventListener(PRAISE_EVENT, listener)
  return () => window.removeEventListener(PRAISE_EVENT, listener)
}

/**
 * The mascot's file: the plain owl, or the owl with the topic's item (chef's hat, graduation cap...).
 * Materials named "Accent" take the selected topic's color. Built by scripts/make-mascot.mjs.
 */
const TOPIC_MODELS = new Set(['work', 'travel', 'technology', 'health', 'daily', 'education', 'food', 'shopping', 'family', 'sports', 'entertainment', 'environment', 'money', 'science'])
export const mascotSrc = (topicId?: string | null) =>
  topicId && TOPIC_MODELS.has(topicId) ? `/models/mascot-${topicId}.glb` : '/models/mascot.glb'
