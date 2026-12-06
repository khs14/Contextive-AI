import { useState, useSyncExternalStore } from 'react'
import { diffWords } from 'diff'
import {
  ThumbsUp,
  ThumbsDown,
  Check,
  Star,
  RefreshCw,
  FlaskConical,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { domains, type Domain } from './catalog'
import { analyze, type Context, defaults } from './engine'
export function Title({
  tag,
  title,
  sub,
}: {
  tag: string
  title: string
  sub: string
}) {
  return (
    <div className="titleblock">
      <div className="eyebrow">
        <span className="dash" /> {tag}
      </div>
      <h1>{title}</h1>
      <p>{sub}</p>
    </div>
  )
}
export function DomainSelect({
  value,
  set,
}: {
  value: Domain
  set: (s: Domain) => void
}) {
  return (
    <label className="field">
      Domain
      <select value={value} onChange={(e) => set(e.target.value as Domain)}>
        {domains.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name} · {d.area}
          </option>
        ))}
      </select>
    </label>
  )
}
const definitions: Record<string, string> = {
  'Factual risk': 'Higher means the claim needs checking.',
  'PII exposure': 'How much identifying information is present.',
  Confidence:
    'How sure the rules are, like a weather forecast’s chance of rain.',
  Toxicity: 'How hurtful the words appear.',
  Sentiment: 'Higher means a more positive message.',
  'Intent clarity': 'How easy it is to understand the intended meaning.',
  'Policy compliance': 'How well the answer follows the example policy.',
}
export function Bars({ scores }: { scores: Record<string, number> }) {
  return (
    <div>
      {Object.entries(scores).map(([k, v]) => (
        <div className="metric" key={k}>
          <div className="spread">
            <span
              title={
                definitions[k] || 'Higher means more ' + k.toLowerCase() + '.'
              }
            >
              {k}
            </span>
            <b>{Math.round(v)} / 100</b>
          </div>
          <div className="bar">
            <i style={{ width: v + '%' }} />
          </div>
        </div>
      ))}
      <details>
        <summary>What do these scores mean?</summary>
        {Object.keys(scores).map((k) => (
          <p key={k}>
            <b>{k}.</b>{' '}
            {definitions[k] ||
              'A higher score means the example shows more ' +
                k.toLowerCase() +
                '.'}
          </p>
        ))}
      </details>
    </div>
  )
}
type Vote = { key: string; agree: boolean; label: string; stars: number }
let votes: Vote[] = []
const listeners = new Set<() => void>()
function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}
export function Feedback({ item, label }: { item: string; label: string }) {
  const all = useSyncExternalStore(subscribe, () => votes)
  const v = all.find((v) => v.key === item)
  const [stars, setStars] = useState(v?.stars || 3),
    [correction, setCorrection] = useState(v?.label || label),
    [agree, setAgree] = useState(v?.agree ?? true)
  function save() {
    votes = [
      ...votes.filter((x) => x.key !== item),
      { key: item, agree, stars, label: correction },
    ]
    listeners.forEach((f) => f())
  }
  return (
    <details className="soft">
      <summary>Human rating · Review this result</summary>
      <div className="stack">
        <div className="row">
          <button
            aria-pressed={agree}
            className={agree ? 'selected' : ''}
            onClick={() => setAgree(true)}
          >
            <ThumbsUp size={15} /> Agree
          </button>
          <button
            className={!agree ? 'selected' : ''}
            aria-pressed={!agree}
            onClick={() => setAgree(false)}
          >
            <ThumbsDown size={15} /> Disagree
          </button>
        </div>
        <label className="field">
          Correct the label
          <input
            value={correction}
            onChange={(e) => setCorrection(e.target.value)}
          />
        </label>
        <label className="field">
          Your rating
          <select value={stars} onChange={(e) => setStars(+e.target.value)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n} / 5
              </option>
            ))}
          </select>
        </label>
        <button onClick={save}>
          <Star size={15} /> Save rating
        </button>
        <b>Your feedback so far</b>
        <p>
          {all.length} reviewed ·{' '}
          {all.length
            ? Math.round((all.filter((x) => x.agree).length / all.length) * 100)
            : 0}
          % agreement. Feedback stays in memory for this visit. In a real
          product, it helps improve future decisions.
        </p>
      </div>
    </details>
  )
}
export function Diff({ a, b }: { a: string; b: string }) {
  return (
    <p aria-label="Word-level changes">
      {diffWords(a, b).map((x, i) =>
        x.added ? (
          <ins key={i}>{x.value}</ins>
        ) : x.removed ? (
          <del key={i}>{x.value}</del>
        ) : (
          <span key={i}>{x.value}</span>
        ),
      )}
    </p>
  )
}
export function Rewrite({
  text,
  domain,
  context = {},
  override,
}: {
  text: string
  domain: Domain
  context?: Partial<Context>
  override?: string
}) {
  const [target, setTarget] = useState('Neutral'),
    [variant, setVariant] = useState(0),
    [editing, setEditing] = useState(false),
    [custom, setCustom] = useState(''),
    [accepted, setAccepted] = useState(false)
  const r = analyze(text, { ...context, target }, domain),
    variants = r.rectification!.variants,
    suggest = override || variants[variant % variants.length],
    value = editing ? custom : suggest
  return (
    <div className="stack">
      <label className="field">
        Tone target
        <select
          value={target}
          onChange={(e) => {
            setTarget(e.target.value)
            setEditing(false)
            setAccepted(false)
          }}
        >
          {['Neutral', 'Polite', 'Formal', 'Empathetic'].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <Diff a={r.redactedText} b={value} />
      {editing && (
        <label className="field">
          Edit suggestion
          <textarea
            value={custom}
            onChange={(e) => {
              setCustom(e.target.value)
              setAccepted(false)
            }}
          />
        </label>
      )}
      <div className="row">
        <button className="primary" onClick={() => setAccepted(true)}>
          <Check size={16} />
          {accepted ? 'Accepted' : 'Accept'}
        </button>
        <button
          onClick={() => {
            setCustom(value)
            setEditing(true)
            setAccepted(false)
          }}
        >
          Edit
        </button>
        {!override && (
          <button
            onClick={() => {
              setVariant(variant + 1)
              setEditing(false)
              setAccepted(false)
            }}
          >
            <RefreshCw size={15} /> Regenerate
          </button>
        )}
      </div>
      <details>
        <summary>Compare before and after</summary>
        <div className="grid2">
          <div>
            <b>Before</b>
            <Bars scores={r.ratings} />
          </div>
          <div>
            <b>After</b>
            <Bars
              scores={
                analyze(value, { ...defaults, ...context }, domain).ratings
              }
            />
          </div>
        </div>
      </details>
    </div>
  )
}
export function Sim() {
  return (
    <span className="sim">
      <FlaskConical size={13} /> Simulated engine, for demonstration only. Not a
      real AI model.
    </span>
  )
}
export function PrivacyLink() {
  return (
    <Link to="/privacy" className="textlink">
      Explore the Privacy Lab →
    </Link>
  )
}
export function download(name: string, body: string, type = 'text/csv') {
  const url = URL.createObjectURL(new Blob([body], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
export function Section({
  n,
  title,
  children,
}: {
  n: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="card">
      <div className="eyebrow">{n}</div>
      <h2 style={{ margin: '8px 0 15px' }}>{title}</h2>
      {children}
    </section>
  )
}
