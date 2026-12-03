/** Lets any screen make the 3D mascot celebrate (a new word saved, an exercise finished...). */
const EVENT = 'english-fun:celebrate'

export const celebrate = () => window.dispatchEvent(new Event(EVENT))

export function onCelebrate(fn: () => void) {
  window.addEventListener(EVENT, fn)
  return () => window.removeEventListener(EVENT, fn)
}

/** The mascot's file. Materials named "Accent" take the selected topic's color. */
export const MASCOT_SRC = '/models/mascot.glb'
