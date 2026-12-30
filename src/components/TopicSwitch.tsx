import { Check, LayoutGrid } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { RANDOM_TOPIC, TOPICS } from '../data/passages'
import { useI18n } from '../i18n'
import type { Topic } from '../types'
import { TopicIcon } from './icons'
import { useDismiss } from './useDismiss'

/** Button that starts a new exercise of the same skill on another topic, without going back home. */
export function TopicSwitch({ topic, onPick }: { topic: Topic; onPick: (topic: Topic) => void }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useDismiss(box, open, useCallback(() => setOpen(false), []))

  return (
    <div ref={box}>
      <button aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <LayoutGrid size={16} /> {t.practice.changeTopic}
      </button>
      {open && (
        <div className="topic-menu card" role="group" aria-label={t.practice.changeTopic}>
          {[RANDOM_TOPIC, ...TOPICS].map((tp) => {
            const current = tp.id === topic.id
            return (
              <button key={tp.id} disabled={current} aria-current={current || undefined} onClick={() => onPick(tp)}>
                <TopicIcon id={tp.id} size={17} tinted />
                {tp.id === RANDOM_TOPIC.id ? t.home.random : (t.topics[tp.id] ?? tp.name)}
                {current && <Check size={15} />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
