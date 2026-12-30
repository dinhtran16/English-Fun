import { useEffect, useRef, useState } from 'react'
import { mascotSrc, onCelebrate } from '../mascot'
import { toneClass } from '../topicIcons'

/** <model-viewer> (with three.js) is loaded only when a mascot is first shown, so the app starts as fast as before. */
let viewerReady: Promise<unknown> | null = null
const loadViewer = () => (viewerReady ??= import('@google/model-viewer'))

interface ModelViewerElement extends HTMLElement {
  model?: { materials: { name: string; pbrMetallicRoughness: { setBaseColorFactor(c: string): void } }[] }
  availableAnimations: string[]
  animationName: string
  play(options?: { repetitions?: number }): void
  loaded: boolean
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

interface Props {
  /** Topic whose accent color the mascot wears; none uses the app's accent. */
  topicId?: string | null
  /** "hero" can be turned with the mouse or finger; "corner" is a small, non-interactive companion. */
  variant: 'hero' | 'corner'
  label: string
}

export function Mascot({ topicId, variant, label }: Props) {
  const wrap = useRef<HTMLDivElement>(null)
  const viewer = useRef<ModelViewerElement>(null)
  const [ready, setReady] = useState(false)
  /** Counts model loads: a new topic loads a new model, which needs its color again. */
  const [loads, setLoads] = useState(0)
  const loaded = loads > 0
  const [hopping, setHopping] = useState(false)

  useEffect(() => {
    let alive = true
    loadViewer().then(
      () => alive && setReady(true),
      () => {}, // No mascot is better than a broken screen.
    )
    return () => {
      alive = false
    }
  }, [])

  // Wear the topic's color (read from CSS so it follows light/dark mode).
  useEffect(() => {
    const el = viewer.current
    if (!el || loads === 0 || !wrap.current) return
    const paint = () => {
      const style = getComputedStyle(wrap.current!)
      const color = (style.getPropertyValue('--tone') || style.getPropertyValue('--accent')).trim()
      if (!color) return
      for (const m of el.model?.materials ?? []) {
        if (m.name === 'Accent') m.pbrMetallicRoughness.setBaseColorFactor(color)
      }
    }
    paint()
    const dark = window.matchMedia('(prefers-color-scheme: dark)')
    dark.addEventListener('change', paint)
    return () => dark.removeEventListener('change', paint)
  }, [loads, topicId])

  // Celebrate: play the model's "Hop" animation once, or a CSS hop for models without one.
  const hopRef = useRef(() => {})
  const hopOnLoad = useRef(false)
  useEffect(() => {
    const hop = () => {
      if (reducedMotion()) return
      const el = viewer.current
      // Not on screen yet (e.g. the corner owl on a phone): hop once the model has loaded.
      if (!el?.loaded) {
        hopOnLoad.current = true
        return
      }
      if (el.availableAnimations.includes('Hop')) {
        el.animationName = 'Hop'
        el.play({ repetitions: 1 })
      } else {
        setHopping(false)
        requestAnimationFrame(() => setHopping(true))
      }
    }
    hopRef.current = hop
    return onCelebrate(hop)
  }, [])

  // A new topic gets a little hop too, once its model has loaded.
  const shownTopic = useRef(topicId)
  useEffect(() => {
    if (topicId !== shownTopic.current) {
      shownTopic.current = topicId
      if (topicId) hopOnLoad.current = true
    }
  }, [topicId])

  useEffect(() => {
    const el = viewer.current
    if (!el) return
    const onLoad = () => {
      setLoads((n) => n + 1)
      if (hopOnLoad.current) {
        hopOnLoad.current = false
        hopRef.current()
      } else if (!reducedMotion() && el.availableAnimations.includes('Idle')) {
        el.animationName = 'Idle'
        el.play()
      }
    }
    // After the one-off "Hop", go back to idling.
    const onFinished = () => {
      if (el.availableAnimations.includes('Idle')) {
        el.animationName = 'Idle'
        el.play()
      }
    }
    el.addEventListener('load', onLoad)
    el.addEventListener('finished', onFinished)
    return () => {
      el.removeEventListener('load', onLoad)
      el.removeEventListener('finished', onFinished)
    }
  }, [ready])

  const interactive = variant === 'hero'
  return (
    <div
      ref={wrap}
      className={`mascot mascot-${variant} ${topicId ? toneClass(topicId) : ''} ${loaded ? 'is-loaded' : ''} ${hopping ? 'hop' : ''}`}
      onAnimationEnd={() => setHopping(false)}
      aria-hidden={interactive ? undefined : true}
    >
      {/* A fixed camera keeps the owl the same size whatever item it holds. */}
      {ready && (
        <model-viewer
          ref={viewer}
          src={mascotSrc(topicId)}
          alt={label}
          camera-controls={interactive ? '' : undefined}
          disable-zoom=""
          disable-pan=""
          interaction-prompt="none"
          touch-action="pan-y"
          camera-target="0m 0.1m 0m"
          camera-orbit="20deg 80deg 6.2m"
          field-of-view="30deg"
          min-camera-orbit="auto auto 6.2m"
          max-camera-orbit="auto auto 6.2m"
          shadow-intensity="0.6"
          shadow-softness="1"
          exposure="1.05"
          tabIndex={interactive ? 0 : -1}
        />
      )}
    </div>
  )
}
