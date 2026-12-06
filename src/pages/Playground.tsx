import { useState, useEffect } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Play,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react'
import { languageCases } from '../data/offensive-examples'
import presets from '../data/presets.json'
import { tasks, type Domain, type Task } from '../catalog'
import { analyze, defaults } from '../engine'
import { Title, DomainSelect, Feedback, Rewrite, Bars, Sim } from '../ui'
const steps = [
  ['Privacy first', ''],
  ['Language detection', ''],
  ['Meaning and tone', 'Classify'],
  ['Context check', 'Reason'],
  ['Classification', 'Classify'],
  ['Rating', 'Rate'],
  ['Reasoning', 'Reason'],
  ['Rectification', 'Rectify'],
  ['Human rating', 'Rate'],
]
export default function Playground() {
  const [domain, setDomain] = useState<Domain>('kindred'),
    [text, setText] = useState(presets[0].text),
    [input, setInput] = useState(text),
    [c, setC] = useState(defaults),
    [enabled, setEnabled] = useState<Task[]>([...tasks]),
    [step, setStep] = useState(0),
    [auto, setAuto] = useState(false),
    [source, setSource] = useState(-1),
    [signal, setSignal] = useState(''),
    [panel, setPanel] = useState(0),
    [caseIndex, setCaseIndex] = useState(0)
  const example = languageCases[caseIndex]
  const r = analyze(text, c, domain, enabled),
    visible = steps.filter(([, t]) => !t || enabled.includes(t as Task)),
    idx = Math.min(step, visible.length - 1),
    name = visible[idx][0],
    reduced = useReducedMotion()
  useEffect(() => {
    if (!auto) return
    if (idx >= visible.length - 1) {
      setAuto(false)
      return
    }
    const timer = setTimeout(() => setStep(idx + 1), 1500)
    return () => clearTimeout(timer)
  }, [idx, visible.length, auto])
  const jump = (i: number) => {
    setStep(i)
    setAuto(false)
  }
  const preset = (i: number) => {
    const p = presets[i]
    setDomain(p.domain as Domain)
    setC({ ...defaults, ...p })
    setText(p.text)
    setInput(p.text)
    jump(0)
  }
  function loadExcerpt(message: string) {
    setText(message)
    setInput(message)
    setDomain('loop')
    setC({ ...defaults, audience: 100 })
    setEnabled([...tasks])
    setSource(-1)
    setSignal('')
    jump(4)
    setPanel(2)
  }
  const spans = () => {
    let end = 0
    return (
      <p>
        {r.spans.map((s, i) => {
          const before = r.redactedText.slice(end, s.start)
          end = s.end
          return (
            <span key={i}>
              {before}
              <mark
                style={{
                  outline: source === i ? '2px solid #8766ca' : undefined,
                }}
              >
                {s.word}
              </mark>
            </span>
          )
        })}
        {r.redactedText.slice(end)}
      </p>
    )
  }
  return (
    <>
      <Title
        tag="Engine studio"
        title="Live Playground"
        sub="Try a message, change its context, and follow the decision one step at a time."
      />
      <section className="card case-examples">
        <div className="sectionhead">
          <div>
            <span className="eyebrow">Public moderation datasets</span>
            <h2>Spot a personal attack</h2>
          </div>
          <div className="row">
            {languageCases.map((item, i) => (
              <button
                key={item.language}
                aria-pressed={caseIndex === i}
                className={caseIndex === i ? 'selected' : ''}
                onClick={() => setCaseIndex(i)}
              >
                {item.language}
              </button>
            ))}
          </div>
        </div>
        <p>
          Compare two messages under the same public-feed policy. Run either one
          to see the engine’s decision, then edit the wording in Message input.
        </p>
        <div className="grid2 mt-4">
          {[false, true].map((compare) => (
            <article className="soft" key={String(compare)}>
              <small>
                {compare && caseIndex !== 2
                  ? 'Written comparison'
                  : 'Public excerpt'}
              </small>
              <blockquote lang={example.lang}>
                {compare ? example.comparison : example.attack}
              </blockquote>
              <p>{compare ? example.comparisonMeaning : example.meaning}</p>
              <button
                onClick={() =>
                  loadExcerpt(compare ? example.comparison : example.attack)
                }
              >
                <Play size={15} />
                {compare ? 'Run comparison' : 'Run excerpt'}
              </button>
            </article>
          ))}
        </div>
        <div role="status">
          {domain === 'loop' &&
            input === text &&
            (text === example.attack || text === example.comparison) && (
              <p className="soft mt-4">
                <b>
                  {r.language} · {r.labels[0]} · {r.action}
                </b>
                <br />
                {r.explanation[0].sentence}
              </p>
            )}
        </div>
        <p className="note">
          Excerpts omit identifying context and normalize spacing.{' '}
          <a className="textlink" href={example.url}>
            {example.source} ↗
          </a>
        </p>
      </section>
      <div className="tabs hide-desktop">
        {['Message', 'Context', 'Pipeline'].map((label, i) => (
          <button
            key={label}
            className={panel === i ? 'selected' : ''}
            onClick={() => setPanel(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="workbench">
        <div className="grid2 playground">
          <section
            className={'card stack ' + (panel !== 0 ? 'hide-mobile' : '')}
          >
            <h3>Message input</h3>
            <DomainSelect value={domain} set={setDomain} />
            <label className="field">
              Your message
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
            </label>
            <div>
              <b>Tasks to run</b>
              <div className="row">
                {tasks.map((t) => (
                  <label key={t}>
                    <input
                      type="checkbox"
                      checked={enabled.includes(t)}
                      onChange={() => {
                        setEnabled(
                          enabled.includes(t)
                            ? enabled.filter((x) => x !== t)
                            : [...enabled, t],
                        )
                        jump(0)
                      }}
                    />
                    {t}
                  </label>
                ))}
              </div>
            </div>
            <button
              className="primary"
              disabled={!input.trim()}
              onClick={() => {
                setText(input)
                setPanel(2)
                setStep(0)
                setAuto(true)
              }}
            >
              <Play size={16} /> Analyze message
            </button>
            <details>
              <summary>Try these examples ({presets.length})</summary>
              <div className="row">
                {presets.map((p, i) => (
                  <button key={p.name} onClick={() => preset(i)}>
                    {p.name}
                  </button>
                ))}
              </div>
            </details>
          </section>
          <section
            className={'card stack ' + (panel !== 1 ? 'hide-mobile' : '')}
          >
            <h3 className="inline">
              <SlidersHorizontal size={19} /> Conversation context
            </h3>
            <label className="field">
              Conversation length · {c.stage} messages
              <input
                type="range"
                min="1"
                max="30"
                value={c.stage}
                onChange={(e) => setC({ ...c, stage: +e.target.value })}
              />
            </label>
            <label>
              <input
                type="checkbox"
                checked={c.interest}
                onChange={(e) => setC({ ...c, interest: e.target.checked })}
              />{' '}
              Recipient has shown interest
            </label>
            <label className="field">
              Language
              <select
                value={c.language}
                onChange={(e) => setC({ ...c, language: e.target.value })}
              >
                {['Auto', 'English', 'Hindi', 'Hinglish'].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Audience ·{' '}
              {c.audience === 1 ? 'Private chat' : c.audience + ' people'}
              <input
                type="range"
                min="1"
                max="100"
                value={c.audience}
                onChange={(e) => setC({ ...c, audience: +e.target.value })}
              />
            </label>
            <div className="soft" aria-live="polite">
              {enabled.includes('Rectify') && <b>{r.action}</b>}
              {enabled.includes('Reason') && (
                <p>
                  {r.contextAdjustments[0]?.reason || r.explanation[0].sentence}
                </p>
              )}
              {!enabled.includes('Reason') && !enabled.includes('Rectify') && (
                <p>Context is applied to the selected tasks.</p>
              )}
            </div>
          </section>
        </div>
        <section
          className={'card resultpane ' + (panel !== 2 ? 'hide-mobile' : '')}
        >
          <div className="sectionhead">
            <div>
              <div className="eyebrow">Decision pipeline</div>
              <h2>Follow the message</h2>
            </div>
            <Sim />
          </div>
          <div className="pipeline">
            {visible.map(([s], i) => (
              <button
                key={s}
                className={idx === i ? 'selected' : ''}
                onClick={() => jump(i)}
              >
                {i + 1}. {s}
              </button>
            ))}
          </div>
          <motion.div
            key={name}
            initial={{ opacity: reduced ? 1 : 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="stage"
          >
            <div className="eyebrow">
              Step {idx + 1} / {visible.length}
            </div>
            <h3>{name}</h3>
            {name === 'Privacy first' ? (
              <>
                <p>
                  Personal details are removed before anything else happens.
                </p>
                <blockquote>{r.redactedText}</blockquote>
                <small>{r.redactions.length} personal details replaced</small>
              </>
            ) : name === 'Language detection' ? (
              <p>
                {r.language} · {r.languageConfidence}% rule confidence. Hinglish
                mixes Hindi and English in Latin script.
              </p>
            ) : name === 'Meaning and tone' ? (
              <>
                {spans()}
                <span className="chip">
                  Underline = matched phrase · {r.tone}
                </span>
              </>
            ) : name === 'Context check' ? (
              <>
                {r.contextAdjustments.length ? (
                  r.contextAdjustments.map((s) => (
                    <p key={s.signal}>
                      <b>
                        {s.delta > 0 ? '+' : ''}
                        {s.delta} · {s.signal}
                      </b>{' '}
                      {s.reason}
                    </p>
                  ))
                ) : (
                  <p>No context rule raised or lowered concern.</p>
                )}
              </>
            ) : name === 'Classification' ? (
              <>
                <h4>
                  {r.labels.join(', ')} · Severity {r.severity}/5
                </h4>
                <p>
                  {
                    [
                      'Minimal concern',
                      'Mild concern',
                      'Moderate concern',
                      'High concern',
                      'Severe concern',
                    ][r.severity - 1]
                  }
                </p>
                <Bars scores={{ Confidence: r.confidence }} />
              </>
            ) : name === 'Rating' ? (
              <Bars scores={r.ratings} />
            ) : name === 'Reasoning' ? (
              <>
                {spans()}
                <div className="row">
                  {r.contextAdjustments.map((x) => (
                    <span
                      key={x.signal}
                      className={signal === x.signal ? 'chip selected' : 'chip'}
                      style={{
                        outline:
                          signal === x.signal
                            ? '2px solid var(--brand)'
                            : undefined,
                      }}
                    >
                      {x.signal} · {x.delta > 0 ? '+' : ''}
                      {x.delta}
                    </span>
                  ))}
                </div>
                {r.explanation.map((s, i) => (
                  <button
                    className="listbtn"
                    key={i}
                    onMouseEnter={() => {
                      setSource(s.sourceSpanIds[0] ?? -1)
                      setSignal(s.sourceSignals[0] || '')
                    }}
                    onClick={() => {
                      setSource(s.sourceSpanIds[0] ?? -1)
                      setSignal(s.sourceSignals[0] || '')
                    }}
                  >
                    {s.sentence} {s.sourceSignals.join(' · ')}
                  </button>
                ))}
              </>
            ) : name === 'Rectification' ? (
              <>
                <h4>{r.action}</h4>
                <Rewrite
                  key={text + domain}
                  text={text}
                  domain={domain}
                  context={c}
                />
              </>
            ) : (
              <Feedback
                key={text + domain}
                item={domain + text}
                label={r.labels[0]}
              />
            )}
          </motion.div>
          <div className="spread">
            <button disabled={!idx} onClick={() => jump(idx - 1)}>
              <ChevronLeft size={16} /> Back
            </button>
            <button onClick={() => setAuto(!auto)}>
              {auto ? 'Pause' : 'Auto-play'}
            </button>
            <button
              disabled={idx === visible.length - 1}
              onClick={() => jump(idx + 1)}
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </section>
      </div>
      <details className="card blockgap">
        <summary>Under the hood (for the curious)</summary>
        <p>
          These rules work like a simple spam filter. They look for known
          phrases, then check signals like conversation length. A trained model
          learns patterns from examples. We use rules here so you can replay the
          same decision and trace each step.
        </p>
      </details>
    </>
  )
}
