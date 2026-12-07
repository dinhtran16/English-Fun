import { Check, Plus } from 'lucide-react'
import { useI18n } from '../i18n'
import type { NewWord } from '../types'

interface Props {
  words: NewWord[]
  mode: 'reading' | 'writing'
  /** In the learner's bank already. */
  isSaved: (word: string) => boolean
  /** Waiting in the word panel. */
  isPending: (word: string) => boolean
  onAdd: (word: string, meaning: string) => void
}

/** The 2-3 new words the AI worked into the passage, ready to send to the word panel. */
export function NewWords({ words, mode, isSaved, isPending, onAdd }: Props) {
  const { t } = useI18n()
  if (!words.length) return null
  return (
    <div className="card new-words">
      <span className="eyebrow" style={{ margin: 0 }}>
        <span className="sw-fresh" /> {t.newWords.title}
      </span>
      <p className="small muted" style={{ margin: '4px 0 0' }}>
        {mode === 'reading' ? t.newWords.hintReading : t.newWords.hintWriting}
      </p>
      <ul className="chips">
        {words.map((w) => {
          const saved = isSaved(w.word)
          const pending = !saved && isPending(w.word)
          return (
            <li key={w.word}>
              <button
                className={`chip fresh ${saved ? 'used' : ''}`}
                onClick={() => onAdd(w.word, w.meaning)}
                disabled={saved}
                title={saved ? t.newWords.added : t.newWords.add}
              >
                {saved || pending ? <Check size={14} /> : <Plus size={14} />}
                <b>{w.word}</b> {w.meaning}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
