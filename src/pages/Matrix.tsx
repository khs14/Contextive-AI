import { useState } from 'react'
import { X } from 'lucide-react'
import { domains, type Domain } from '../catalog'
import cells from '../data/domain_matrix.json'
import presets from '../data/presets.json'
import { analyze, profiles } from '../engine'
import { DomainSelect, Title, Diff } from '../ui'
const names = ['Classification', 'Reasoning', 'Rectification', 'Rating'],
  weights = [
    [3, 3, 1, 2],
    [3, 2, 1, 2],
    [2, 3, 2, 3],
    [3, 3, 3, 3],
    [3, 2, 3, 3],
    [3, 3, 3, 3],
  ]
export default function Matrix() {
  const [d, setD] = useState<Domain>('kindred'),
    [sel, setSel] = useState<number[] | null>(null),
    [sentence, setSentence] = useState(
      'This is absolutely useless, fix it now or I’m done.',
    )
  const cell = (i: number, j: number) => (
    <button key={j} className="cell" onClick={() => setSel([i, j])}>
      <small>
        {'●'.repeat(weights[i][j]) + '○'.repeat(3 - weights[i][j])} ·{' '}
        {['', 'Optional', 'Supporting', 'Core'][weights[i][j]]}
      </small>
      {cells[i][j]}
    </button>
  )
  const id = sel ? domains[sel[0]].id : d,
    example = presets.find((p) => p.domain === id)!,
    r = analyze(example.text, example, id)
  return (
    <>
      <Title
        tag="Domain profiles"
        title="How it adapts"
        sub="The same engine does four jobs. Each platform decides which ones matter most."
      />
      <div className="matrix hide-mobile">
        <b>Domain / task</b>
        {names.map((n) => (
          <b key={n}>{n}</b>
        ))}
        {domains.flatMap((dom, i) => [
          <strong key={dom.id}>{dom.name}</strong>,
          ...names.map((_, j) => <div key={dom.id + j}>{cell(i, j)}</div>),
        ])}
      </div>
      <div className="hide-desktop">
        <DomainSelect value={d} set={setD} />
        {names.map((n, j) => (
          <div key={n}>
            <b>{n}</b>
            {cell(
              domains.findIndex((x) => x.id === d),
              j,
            )}
          </div>
        ))}
      </div>
      <section className="card stack">
        <h2>Same sentence, six domains</h2>
        <label className="field">
          Try your own sentence
          <textarea
            value={sentence}
            onChange={(e) => setSentence(e.target.value)}
          />
        </label>
        <div className="grid3">
          {domains.map((dom) => {
            const x = analyze(sentence, {}, dom.id)
            return (
              <article className="soft" key={dom.id}>
                <span className={'icon ' + dom.color}>
                  <dom.icon size={18} />
                </span>
                <h3>{dom.name}</h3>
                <b>
                  {x.labels[0]} · {x.action}
                </b>
                <p>{x.explanation[0].sentence}</p>
                <small>{Object.entries(x.ratings)[0].join(' · ')} / 100</small>
              </article>
            )
          })}
        </div>
      </section>
      <section className="card stack">
        <h2>Inside a domain profile</h2>
        <DomainSelect value={d} set={setD} />
        <p>
          The profile sets the point where a message needs action, the signals
          to read, and the scores to show.
        </p>
        <p>
          <b>Categories</b> {profiles[d].categories.join(', ')}
        </p>
        <p>
          <b>Action threshold</b> {profiles[d].threshold}/100 ·{' '}
          {profiles[d].action}
        </p>
        <p>
          <b>Context</b> {profiles[d].context}
        </p>
        <p>
          <b>Scores</b> {profiles[d].dimensions.join(', ')}
        </p>
        <p>
          <b>Correction style</b> {profiles[d].style}
        </p>
      </section>
      {sel && (
        <aside
          className="sheet"
          role="dialog"
          aria-label="Task example"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setSel(null)
          }}
        >
          <div className="spread">
            <small>{domains[sel[0]].name}</small>
            <button
              autoFocus
              aria-label="Close example"
              onClick={() => setSel(null)}
            >
              <X size={16} />
            </button>
          </div>
          <h2>{names[sel[1]]}</h2>
          <p>{cells[sel[0]][sel[1]]}</p>
          <blockquote>{example.text}</blockquote>
          <b>{r.action}</b>
          <p>{r.explanation.map((x) => x.sentence).join(' ')}</p>
          {sel[1] === 2 && (
            <Diff a={example.text} b={r.rectification!.variants[0]} />
          )}
          <p>
            Severity {r.severity}/5 · {r.confidence}% confidence
          </p>
        </aside>
      )}
    </>
  )
}
