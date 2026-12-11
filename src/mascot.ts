/** Lets any screen make the 3D mascot celebrate (a new word saved, an exercise finished...). */
const EVENT = 'english-fun:celebrate'

export const celebrate = () => window.dispatchEvent(new Event(EVENT))

export function onCelebrate(fn: () => void) {
  window.addEventListener(EVENT, fn)
  return () => window.removeEventListener(EVENT, fn)
}

/**
 * The mascot's file: the plain owl, or the owl with the topic's item (chef's hat, graduation cap...).
 * Materials named "Accent" take the selected topic's color. Built by scripts/make-mascot.mjs.
 */
const TOPIC_MODELS = new Set(['work', 'travel', 'technology', 'health', 'daily', 'education', 'food', 'shopping', 'family', 'sports', 'entertainment', 'environment', 'money', 'science'])
export const mascotSrc = (topicId?: string | null) =>
  topicId && TOPIC_MODELS.has(topicId) ? `/models/mascot-${topicId}.glb` : '/models/mascot.glb'
