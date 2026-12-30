import { Check, Eye, EyeOff, Loader2, RefreshCw, Sparkles, Volume2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { logExercise } from '../activity'
import { fallbackNotice, generatePassage } from '../ai'
import { randomPassage } from '../data/passages'
import { useDraft } from '../persist'
import { praise } from '../mascot'
import { speak } from '../dictionary'
import { useI18n, useTranslationOf } from '../i18n'
import { isNewWordToken, knownMeaning } from '../exercise'
import type { VocabStore } from '../storage'
import type { Passage, PracticeSettings, Topic } from '../types'
import { TopicIcon } from './icons'
import { NewWords } from './NewWords'
import { PassageText } from './PassageText'
import { TopicSwitch } from './TopicSwitch'
import { usePendingWords } from './usePendingWords'
import { WordPanel } from './WordPanel'

interface Props {
  topic: Topic
  vocab: VocabStore
  settings: PracticeSettings
  onChangeTopic: (topic: Topic) => void
}

const builtin = (topicId: string, excludeId?: string): Passage => ({
  ...randomPassage(topicId, excludeId),
  source: 'builtin',
})

export function ReadingView({ topic, vocab, settings, onChangeTopic }: Props) {
  const { t } = useI18n()
  const translationOf = useTranslationOf()
  const [passage, setPassage] = useDraft<Passage | null>('reading:passage', () =>
    settings.aiEnabled ? null : builtin(topic.id),
  )
  const [notice, setNotice] = useState('')
  const [translating, setTranslating] = useDraft('reading:translating', false)
  const [translation, setTranslation] = useDraft('reading:translation', '')
  const [showRef, setShowRef] = useDraft('reading:showRef', false)
  const [finished, setFinished] = useDraft('reading:finished', false)
  const started = useRef(passage !== null)
  const { pending, setPending, addPending } = usePendingWords(`${topic.id}:reading`, (w) =>
    knownMeaning(w, passage?.newWords, vocab.words),
  )
  // Sent so the AI picks new words the learner doesn't have yet.
  const bank = vocab.words

  const load = useCallback(
    async (excludeId?: string) => {
      setTranslation('')
      setShowRef(false)
      setFinished(false)
      setNotice('')
      if (!settings.aiEnabled) {
        setPassage(builtin(topic.id, excludeId))
        return
      }
      setPassage(null)
      try {
        setPassage(await generatePassage(topic, 'reading', settings.level, settings.lang, [], bank))
      } catch (err) {
        setNotice(fallbackNotice(t, err))
        setPassage(builtin(topic.id, excludeId))
      }
    },
    [settings.aiEnabled, settings.level, settings.lang, topic, t, bank, setPassage, setShowRef, setTranslation, setFinished],
  )

  // Generate the first passage once, unless one was restored from a draft.
  useEffect(() => {
    if (started.current) return
    started.current = true
    generatePassage(topic, 'reading', settings.level, settings.lang, [], bank)
      .then(setPassage)
      .catch((err) => {
        setNotice(fallbackNotice(t, err))
        setPassage(builtin(topic.id))
      })
  }, [settings.level, settings.lang, topic, t, bank, setPassage])

  // Each passage shown counts as one reading exercise.
  const passageId = passage?.id
  useEffect(() => {
    if (passageId) logExercise(`reading:${passageId}`)
  }, [passageId])

  const topicName = t.topics[topic.id] ?? topic.name
  if (!passage) {
    return <LoadingPassage text={t.reading.loading(topicName, settings.level)} />
  }

  const newWords = passage.newWords ?? []

  const finish = () => {
    setFinished(true)
    praise('reading')
  }

  return (
    <div className="split">
      <section className="main">
        <div className="practice-head">
          <div>
            <div className="meta">
              <TopicIcon id={topic.id} size={15} tinted /> {topicName} · {t.reading.name}
              <SourceTag passage={passage} />
            </div>
            <h1>{passage.title}</h1>
          </div>
          <div className="row">
            <button onClick={() => speak(passage.en)} title={t.reading.listenAll}>
              <Volume2 size={16} /> {t.reading.listen}
            </button>
            <button onClick={() => load(passage.id)}>
              <RefreshCw size={16} /> {t.reading.another}
            </button>
            <TopicSwitch topic={topic} onPick={onChangeTopic} />
          </div>
        </div>
        {notice && <div className="callout warn">{notice}</div>}

        <div className="card">
          <PassageText
            text={passage.en}
            isKnown={vocab.has}
            isNew={(w) => newWords.some((n) => isNewWordToken(w, n))}
            onPick={addPending}
          />
        </div>
        <div className="legend">
          <span>
            <span className="sw" />
            {t.reading.legendKnown}
          </span>
          {newWords.length > 0 && (
            <span>
              <span className="sw-fresh" />
              {t.newWords.title}
            </span>
          )}
          <span>{t.reading.legendHint}</span>
        </div>

        <NewWords
          words={newWords}
          mode="reading"
          isSaved={vocab.has}
          isPending={(w) => pending.some((p) => p.word === w)}
          onAdd={addPending}
        />

        <div className="toolbar">
          <label className="toggle">
            <input
              type="checkbox"
              checked={translating}
              onChange={(e) => setTranslating(e.target.checked)}
            />
            {t.reading.writeMine}
          </label>
          <button onClick={() => setShowRef((v) => !v)}>
            {showRef ? <EyeOff size={16} /> : <Eye size={16} />}
            {showRef ? t.reading.hideReference : t.reading.showReference}
          </button>
        </div>

        <div className="stack">
          {translating && (
            <textarea
              value={translation}
              onChange={(e) => setTranslation(e.target.value)}
              placeholder={t.reading.translationPlaceholder}
              rows={6}
            />
          )}
          {showRef && (
            <div className="reference">
              <div className="eyebrow">{t.reading.reference}</div>
              <p>{translationOf(passage)}</p>
            </div>
          )}
        </div>

        <div className="toolbar">
          <button className="primary lg" onClick={finish} disabled={finished}>
            <Check size={18} /> {t.reading.finish}
          </button>
        </div>
      </section>

      <WordPanel
        pending={pending}
        setPending={setPending}
        addPending={addPending}
        vocab={vocab}
        topicId={topic.id}
      />
    </div>
  )
}

export function SourceTag({ passage }: { passage: Passage }) {
  const { t } = useI18n()
  return passage.source === 'ai' ? (
    <span className="badge ai">
      <Sparkles size={12} /> {t.practice.aiBadge}
    </span>
  ) : (
    <span className="badge">{t.practice.builtinBadge}</span>
  )
}

export function LoadingPassage({ text }: { text: string }) {
  return (
    <section className="main loading-box">
      <Loader2 size={28} className="spin" />
      <p>{text}...</p>
      <div className="skeleton" aria-hidden>
        <div style={{ width: '92%' }} />
        <div style={{ width: '100%' }} />
        <div style={{ width: '85%' }} />
        <div style={{ width: '60%' }} />
      </div>
    </section>
  )
}
