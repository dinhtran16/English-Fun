import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n'
import { onPraise } from '../mascot'
import { toneClass } from '../topicIcons'
import { Mascot } from './Mascot'

const SPEAK_MS = 9000

interface Props {
  topicId?: string | null
  /** The screen or exercise being shown; what the owl said about another one disappears. */
  scope: string
}

/** The small owl in the corner, which praises the learner when an exercise is finished. */
export function MascotCompanion({ topicId, scope }: Props) {
  const { t } = useI18n()
  const [said, setSaid] = useState<{ text: string; scope: string } | null>(null)
  const lastText = useRef('')

  useEffect(
    () =>
      onPraise((kind) => {
        // Never the same line twice in a row.
        const lines = t.praise[kind].filter((l) => l !== lastText.current)
        const text = lines[Math.floor(Math.random() * lines.length)]
        lastText.current = text
        setSaid({ text, scope })
      }),
    [t, scope],
  )

  useEffect(() => {
    if (!said) return
    const timer = window.setTimeout(() => setSaid(null), SPEAK_MS)
    return () => window.clearTimeout(timer)
  }, [said])

  const text = said?.scope === scope ? said.text : null
  return (
    <div className={`companion ${text ? 'talking' : ''} ${topicId ? toneClass(topicId) : ''}`}>
      <div role="status">
        {text && (
          <button key={text} className="speech" onClick={() => setSaid(null)}>
            {text}
          </button>
        )}
      </div>
      <Mascot variant="corner" topicId={topicId} label="" />
    </div>
  )
}
