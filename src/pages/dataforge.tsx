import { useEffect, useMemo, useRef, useState } from 'react'
import Papa from 'papaparse'
import { analyze, analyzeBatch } from '../engine'
import { scanner, health, type DataRow, type Scanned } from '../engine/clean'
import social from '../data/dataforge_datasets/social.json'
import reviews from '../data/dataforge_datasets/reviews.json'
import dialogues from '../data/dataforge_datasets/dialogues.json'
import { Title, download, Feedback, PrivacyLink } from '../ui'
import { Chart } from '../charts'
const sets: Record<string, DataRow[]> = {
  'Hinglish social comments': social,
  'Product reviews': reviews,
  'Chatbot training dialogues': dialogues,
}
type Change = {
  id: number
  action: string
  before: string
  after: string
  oldLabel: string
  newLabel: string
}
export default function DataForge() {
  const [name, setName] = useState(Object.keys(sets)[0]),
    [source, setSource] = useState<DataRow[]>(social),
    [rows, setRows] = useState<Scanned[]>([]),
    [base, setBase] = useState<Scanned[]>([]),
    [changes, setChanges] = useState<Change[]>([]),
    [progress, setProgress] = useState(0),
    [sel, setSel] = useState(1),
    [filter, setFilter] = useState('All'),
    [threshold, setThreshold] = useState(70),
    [offset, setOffset] = useState(0),
    [tab, setTab] = useState(0),
    [raw, setRaw] = useState<Record<string, string>[]>([]),
    [column, setColumn] = useState(''),
    [error, setError] = useState('')
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let live = true
    setChanges([])
    setRows([])
    setBase([])
    setSel(source[0]?.id || 1)
    setProgress(0)
    analyzeBatch(source, 'dataforge', { process: scanner() }, (n) => {
      if (live) setProgress(n)
    }).then((data) => {
      if (live) {
        setRows(data)
        setBase(data)
      }
    })
    return () => {
      live = false
    }
  }, [source])
  const visible = useMemo(
      () => rows.filter((x) => filter === 'All' || x.flags.includes(filter)),
      [rows, filter],
    ),
    item = rows.find((x) => x.id === sel) || visible[0],
    start = Math.max(
      0,
      Math.min(visible.length - 1, Math.floor(offset / 64) - 2),
    ),
    before = health(base),
    after = health(rows),
    affected = rows.filter((x) => x.r.concern > threshold),
    pii = rows.filter((x) => x.r.redactions.length)
  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 0
    setOffset(0)
  }, [filter, source])
  function act(target: Scanned[], action: string) {
    if (!target.length) return
    const ids = new Set(target.map((x) => x.id)),
      log: Change[] = [],
      next: DataRow[] = []
    for (const row of rows) {
      let { text, label } = row
      if (ids.has(row.id)) {
        if (action === 'Redact PII') text = row.r.redactedText
        if (action === 'Relabel') label = row.r.labels[0]
        if (action === 'Detoxify')
          text = analyze(text, {}, 'dataforge').rectification!.variants[0]
        log.push({
          id: row.id,
          action,
          before: row.text,
          after: action === 'Drop' ? '' : text,
          oldLabel: row.label,
          newLabel: label,
        })
        if (action === 'Drop') continue
      }
      next.push({ id: row.id, text, label, truth: row.truth })
    }
    const scan = scanner()
    setRows(next.map(scan))
    setChanges([...changes, ...log])
  }
  async function upload(file?: File) {
    if (!file) return
    setError('')
    if (file.size > 2_000_000) {
      setError('Choose a file under 2 MB.')
      return
    }
    const text = await file.text()
    let parsed: Record<string, string>[] = []
    if (file.name.toLowerCase().endsWith('.txt'))
      parsed = text
        .split(/\r?\n/)
        .filter(Boolean)
        .map((text) => ({ text }))
    else {
      const result = Papa.parse<Record<string, string>>(text, {
        header: true,
        skipEmptyLines: 'greedy',
      })
      if (result.errors.length) {
        setError('CSV could not be read: ' + result.errors[0].message)
        return
      }
      parsed = result.data
    }
    if (!parsed.length || parsed.length > 3000) {
      setError('Choose a file with 1–3,000 data rows.')
      return
    }
    setRaw(parsed)
    setColumn(Object.keys(parsed[0])[0])
  }
  const accuracy = (cut: number) => {
    const known = base.filter((x) => x.truth)
    return {
      name: cut,
      'Harmful caught': known.filter(
        (x) => x.r.concern > cut && x.truth === 'Harassment',
      ).length,
      'Good rows lost': known.filter(
        (x) => x.r.concern > cut && x.truth !== 'Harassment',
      ).length,
    }
  }
  const dist = (list: Scanned[], key: 'label' | 'language') =>
    Object.entries(
      list.reduce<Record<string, number>>((a, x) => {
        const k = key === 'label' ? x.label || 'Unlabeled' : x.r.language
        a[k] = (a[k] || 0) + 1
        return a
      }, {}),
    )
      .map(([k, n]) => k + ' ' + n)
      .join(' · ')
  return (
    <>
      <Title
        tag="Dataset cleaning / DataForge"
        title="Clean data, one decision at a time."
        sub="Scan a bundled dataset or a local file, inspect flagged examples, and export the changes."
      />
      <div className="tabs hide-desktop">
        {['Dataset', 'Rows', 'Detail'].map((n, i) => (
          <button
            key={n}
            className={tab === i ? 'selected' : ''}
            onClick={() => setTab(i)}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="threepane">
        <aside className={'card stack ' + (tab !== 0 ? 'hide-mobile' : '')}>
          <h3>Dataset controls</h3>
          <label className="field">
            Dataset
            <select
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setSource(sets[e.target.value])
              }}
            >
              {Object.keys(sets).map((n) => (
                <option key={n}>{n}</option>
              ))}
              {name === 'Local file' && <option>Local file</option>}
            </select>
          </label>
          <label className="field">
            Import CSV or TXT
            <input
              type="file"
              accept=".csv,.txt"
              onChange={(e) => upload(e.target.files?.[0])}
            />
          </label>
          {error && <p role="alert">{error}</p>}
          {raw.length > 0 && (
            <>
              <label className="field">
                Text column
                <select
                  value={column}
                  onChange={(e) => setColumn(e.target.value)}
                >
                  {Object.keys(raw[0]).map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
              <button
                onClick={() => {
                  setName('Local file')
                  setSource(
                    raw.map((x, i) => ({
                      id: i + 1,
                      text: x[column] || '',
                      label: x.label || '',
                    })),
                  )
                  setRaw([])
                }}
              >
                Scan local file
              </button>
            </>
          )}
          <p>Your file never leaves your browser.</p>
          <PrivacyLink />
          <label className="field">
            Filter rows
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              {[
                'All',
                'Toxic',
                'PII',
                'Duplicate',
                'Label error',
                'Too short',
                'Gibberish',
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <small>
            {progress} / {source.length} scanned
          </small>
        </aside>
        <section className={'card ' + (tab !== 1 ? 'hide-mobile' : '')}>
          <h3>Dataset rows · {visible.length}</h3>
          <div
            className="vtable"
            ref={scroller}
            onScroll={(e) => setOffset(e.currentTarget.scrollTop)}
          >
            <div className="vhead">Row · Text / Quality</div>
            <div style={{ height: visible.length * 64, position: 'relative' }}>
              {visible.slice(start, start + 12).map((x, i) => (
                <button
                  key={x.id}
                  className={'vrow ' + (sel === x.id ? 'selected' : '')}
                  style={{ top: (start + i) * 64 }}
                  onClick={() => {
                    setSel(x.id)
                    setTab(2)
                  }}
                >
                  <b>
                    #{x.id} · {x.text}
                  </b>
                  <small>
                    {x.flags.join(', ') || 'Clean'} · {x.quality}/100
                  </small>
                </button>
              ))}
            </div>
          </div>
        </section>
        <aside className={'card stack ' + (tab !== 2 ? 'hide-mobile' : '')}>
          <h3>Row detail</h3>
          {item ? (
            <>
              <b>
                #{item.id} · {item.r.labels[0]}
              </b>
              <blockquote>{item.text}</blockquote>
              <p>
                {item.r.explanation[0].sentence}{' '}
                {item.flags.join(' · ') || 'No quality flags.'}
              </p>
              <small>
                {item.r.language} · {Math.round(item.mix * 100)}% romanized
                Hindi markers · Existing label {item.label || 'none'}
              </small>
              <div className="row">
                {['Keep', 'Drop', 'Redact PII', 'Relabel', 'Detoxify'].map(
                  (a) => (
                    <button key={a} onClick={() => act([item], a)}>
                      {a}
                    </button>
                  ),
                )}
              </div>
              <Feedback
                key={item.id}
                item={'data' + name + item.id}
                label={item.r.labels[0]}
              />
            </>
          ) : (
            <p>No rows available.</p>
          )}
        </aside>
      </div>
      <section className="card stack">
        <h2>Preview bulk rules</h2>
        <label className="field">
          Drop rows with toxicity above {threshold} · lower is stricter
          <input
            type="range"
            min="0"
            max="100"
            value={threshold}
            onChange={(e) => setThreshold(+e.target.value)}
          />
        </label>
        <p>
          A tighter fishing net catches more harmful examples and can also catch
          good ones. Precision asks how many catches are harmful. Recall asks
          how many harmful rows you caught.
        </p>
        <div className="row">
          <button
            disabled={!affected.length}
            onClick={() => act(affected, 'Drop')}
          >
            Drop {affected.length} rows above {threshold}
          </button>
          <button disabled={!pii.length} onClick={() => act(pii, 'Redact PII')}>
            Redact all PII · {pii.length} rows
          </button>
        </div>
        {base.some((x) => x.truth) && (
          <>
            <Chart
              line
              title="A stricter cutoff can catch more good rows too"
              data={[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(accuracy)}
              keys={['Harmful caught', 'Good rows lost']}
            />
            <p>
              At {threshold}: {accuracy(threshold)['Harmful caught']} harmful
              rows caught and {accuracy(threshold)['Good rows lost']} good rows
              lost in the original sample.
            </p>
          </>
        )}
      </section>
      <section className="card stack">
        <h2>Cleaning report</h2>
        <p>
          {base.length} original rows → {rows.length} remaining.{' '}
          {changes.length} actions recorded.
        </p>
        <Chart
          title="Compare dataset quality and the share of flagged rows"
          data={Object.entries(before).map(([name, v]) => ({
            name,
            Before: v,
            After: after[name as keyof typeof after],
          }))}
          keys={['Before', 'After']}
        />
        <p>Label distribution before · {dist(base, 'label')}</p>
        <p>After · {dist(rows, 'label')}</p>
        <p>Language mix · {dist(rows, 'language')}</p>
        <div className="row">
          <button
            onClick={() =>
              download(
                'cleaned.csv',
                Papa.unparse(
                  rows.map(({ id, text, label }) => ({ id, text, label })),
                  { escapeFormulae: true },
                ),
              )
            }
          >
            Export cleaned CSV
          </button>
          <button
            onClick={() =>
              download(
                'changes.csv',
                Papa.unparse(
                  {
                    fields: [
                      'id',
                      'action',
                      'before',
                      'after',
                      'oldLabel',
                      'newLabel',
                    ],
                    data: changes,
                  },
                  { escapeFormulae: true },
                ),
              )
            }
          >
            Export change log
          </button>
          <button
            onClick={() =>
              download(
                'cleaning-report.txt',
                [
                  name,
                  'Rows before: ' + base.length,
                  'Rows after: ' + rows.length,
                  'Actions: ' + changes.length,
                  ...Object.keys(before).map(
                    (k) =>
                      k +
                      ': ' +
                      before[k as keyof typeof before] +
                      ' → ' +
                      after[k as keyof typeof after],
                  ),
                  ...changes.map((x) => 'Row ' + x.id + ': ' + x.action),
                ].join('\n'),
                'text/plain',
              )
            }
          >
            Download report
          </button>
        </div>
      </section>
    </>
  )
}
