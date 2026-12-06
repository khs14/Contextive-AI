import { useState } from 'react'
import Papa from 'papaparse'
import tickets from '../data/helphub_tickets.json'
import { analyze, analyzeBatch } from '../engine'
import { Title, Rewrite, Feedback, Bars, download } from '../ui'
import { Chart } from '../charts'
const batch = Array.from({ length: 500 }, (_, i) => ({
  ...tickets[i % tickets.length],
  id: 2001 + i,
}))
const process = (t: (typeof tickets)[number]) => {
  const r = analyze(t.customer, { contacts: t.contacts }, 'helphub')
  return {
    id: t.id,
    issue: t.issue,
    transcript: r.redactedText,
    removed: r.redactions.length,
    abusive: r.labels[0] === 'Harassment',
    tone: analyze(t.draft, {}, 'helphub').ratings.Politeness,
    escalated: r.action === 'Escalate ticket',
  }
}
export default function HelpHub() {
  const [sel, setSel] = useState(0),
    [draft, setDraft] = useState(tickets[0].draft),
    [supervisor, setSupervisor] = useState(false),
    [original, setOriginal] = useState(false),
    [shield, setShield] = useState(true),
    [tab, setTab] = useState(0),
    [progress, setProgress] = useState(0),
    [busy, setBusy] = useState(false),
    [results, setResults] = useState<ReturnType<typeof process>[]>([])
  const ticket = tickets[sel],
    r = analyze(ticket.customer, { contacts: ticket.contacts }, 'helphub'),
    agent = analyze(draft, {}, 'helphub'),
    abusive = r.labels[0] === 'Harassment'
  async function run() {
    setBusy(true)
    setProgress(0)
    try {
      setResults(await analyzeBatch(batch, 'helphub', { process }, setProgress))
    } finally {
      setBusy(false)
    }
  }
  const trend = Array.from({ length: 6 }, (_, i) => {
    const rows = tickets.slice(i * 4, i * 4 + 4).map(process)
    return {
      name: 'W' + (i + 1),
      'Agent tone': Math.round(rows.reduce((s, r) => s + r.tone, 0) / 4),
      Escalations: rows.filter((r) => r.escalated).length,
    }
  })
  return (
    <>
      <Title
        tag="Customer service / HelpHub"
        title="Support the person answering."
        sub="Nimbus Mobile’s support desk separates frustration from abuse, protects personal details, and helps agents reply."
      />
      <div className="tabs hide-desktop">
        {['Inbox', 'Ticket', 'Assist'].map((n, i) => (
          <button
            className={i === tab ? 'selected' : ''}
            key={n}
            onClick={() => setTab(i)}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="threepane">
        <aside className={'card ' + (tab !== 0 ? 'hide-mobile' : '')}>
          <h3>Ticket inbox · {tickets.length}</h3>
          <div className="scroller">
            {tickets.map((x, i) => (
              <button
                key={x.id}
                className={'listbtn ' + (i === sel ? 'selected' : '')}
                onClick={() => {
                  setSel(i)
                  setDraft(x.draft)
                  setTab(1)
                }}
              >
                #{x.id} · {x.issue}
                <p>
                  {x.channel} · {x.contacts} contacts
                </p>
              </button>
            ))}
          </div>
        </aside>
        <section className={'card stack ' + (tab !== 1 ? 'hide-mobile' : '')}>
          <h3>Ticket #{ticket.id}</h3>
          <label>
            <input
              type="checkbox"
              checked={shield}
              onChange={(e) => setShield(e.target.checked)}
            />{' '}
            Agent well-being shield
          </label>
          <label>
            <input
              type="checkbox"
              checked={supervisor}
              onChange={(e) => {
                setSupervisor(e.target.checked)
                setOriginal(false)
              }}
            />{' '}
            Supervisor role
          </label>
          <label>
            <input
              type="checkbox"
              disabled={!supervisor}
              checked={original}
              onChange={(e) => setOriginal(e.target.checked)}
            />{' '}
            Show original transcript
          </label>
          <div className="soft">
            <b>
              {ticket.channel} · {ticket.issue}
            </b>
            <p>{ticket.history[0]}</p>
            <blockquote>
              {shield && abusive
                ? '[Insult hidden] The customer asks for a billing correction.'
                : original && supervisor
                  ? ticket.customer
                  : r.redactedText}
            </blockquote>
            <p>{r.redactions.length} personal details detected</p>
          </div>
          <label className="field">
            Agent draft
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          </label>
        </section>
        <aside className={'card stack ' + (tab !== 2 ? 'hide-mobile' : '')}>
          <h3>Contextive assist</h3>
          <span className="chip">{r.action}</span>
          <b>
            {ticket.issue} · {r.tone}
          </b>
          <p>
            {abusive
              ? 'Abusive · a personal insult targets the agent.'
              : r.tone === 'Frustrated'
                ? 'Frustrated · strong criticism without a personal insult.'
                : 'No direct personal insult detected.'}{' '}
            Urgency is {r.concern > 44 ? 'high' : 'routine'}. Churn risk is{' '}
            {/cancel|done/i.test(ticket.customer) ? 'high' : 'low'}.
          </p>
          <p>{r.explanation.map((x) => x.sentence).join(' ')}</p>
          <details>
            <summary>Agent reply scores</summary>
            <Bars scores={agent.ratings} />
          </details>
          <Rewrite key={sel + draft} text={draft} domain="helphub" />
          <Feedback key={sel} item={'support' + sel} label={r.labels[0]} />
        </aside>
      </div>
      <section className="card stack">
        <h2>Batch processing</h2>
        <p>
          Remove personal details from 500 fictional transcripts before
          analytics or training.
        </p>
        <button className="primary" disabled={busy} onClick={run}>
          {busy ? 'Processing…' : 'Process 500 transcripts'}
        </button>
        <progress value={progress} max="500" aria-label="Batch progress" />
        <span aria-live="polite">{progress} / 500 processed</span>
        {results.length > 0 && (
          <>
            <div className="grid3">
              {[
                [
                  'PII items removed',
                  results.reduce((s, x) => s + x.removed, 0),
                ],
                ['Abusive tickets', results.filter((x) => x.abusive).length],
                [
                  'Average agent tone',
                  Math.round(
                    results.reduce((s, x) => s + x.tone, 0) / results.length,
                  ),
                ],
              ].map(([k, v]) => (
                <div className="soft" key={k}>
                  <b>{k}</b>
                  <div className="stat">{v}</div>
                </div>
              ))}
            </div>
            <Chart
              title="These issue types account for the batch"
              data={['Billing', 'Network', 'Refund', 'Cancellation'].map(
                (name) => ({
                  name,
                  Tickets: results.filter((x) => x.issue === name).length,
                }),
              )}
              keys={['Tickets']}
            />
            <button
              onClick={() =>
                download(
                  'redacted-transcripts.csv',
                  Papa.unparse(results, { escapeFormulae: true }),
                )
              }
            >
              Export redacted CSV
            </button>
          </>
        )}
      </section>
      {supervisor && (
        <section className="card">
          <h2>Supervisor view</h2>
          <Chart
            line
            title="Track agent tone and escalation counts by week"
            data={trend}
            keys={['Agent tone', 'Escalations']}
          />
        </section>
      )}
    </>
  )
}
