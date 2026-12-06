import { useState, useEffect } from 'react'
import feed from '../data/tradewire_feed.json'
import { Title, Feedback } from '../ui'
export default function Tradewire() {
  const [limit, setLimit] = useState(8),
    [playing, setPlaying] = useState(true),
    [sel, setSel] = useState(0),
    [verdict, setVerdict] = useState<Record<number, boolean>>({})
  useEffect(() => {
    if (!playing || limit >= feed.length) return
    const t = setTimeout(() => setLimit(limit + 1), 3200)
    return () => clearTimeout(t)
  }, [playing, limit])
  const item = feed[sel],
    queue = feed
      .slice(0, limit)
      .filter(
        (x) => (!x.reliable || x.original) && verdict[x.id] === undefined,
      ),
    judged = Object.entries(verdict),
    correct = judged.filter(([id, v]) => v === !feed[+id - 1].reliable).length
  return (
    <>
      <Title
        tag="Market news / Tradewire Desk"
        title="Read beyond the headline."
        sub="Track fictional statements, compare translations, and review uncertain signals before acting."
      />
      <div className="grid2">
        <section className="card">
          <div className="spread">
            <h3>Statement feed</h3>
            <button onClick={() => setPlaying(!playing)}>
              {playing ? 'Pause' : 'Resume'} ticker
            </button>
          </div>
          <div className="scroller">
            {feed
              .slice(0, limit)
              .reverse()
              .map((x) => (
                <button
                  key={x.id}
                  className={'listbtn ' + (sel === x.id - 1 ? 'selected' : '')}
                  onClick={() => setSel(x.id - 1)}
                >
                  <small>
                    {x.source} · Signal {x.id}
                  </small>
                  <p>{x.text}</p>
                  <small>
                    {x.tone} · {x.reliable ? 'Routine' : 'Urgent'}{' '}
                    {x.original ? '· Translation check' : ''}
                  </small>
                </button>
              ))}
          </div>
        </section>
        <section className="card stack">
          <span className="eyebrow">Selected statement</span>
          <h3>{item.text}</h3>
          <p>
            {item.tone} ·{' '}
            {item.reliable
              ? 'Low factual risk · corroborated fictional source'
              : 'High factual risk · single unverified source contradicts the release'}
          </p>
          {item.original && (
            <div className="soft">
              <b>Lost in translation</b>
              <p>Original · {item.original}</p>
              <p>Literal · {item.literal}</p>
              <p>Intended · {item.intent}</p>
            </div>
          )}
          <h3>Estimated cross-asset impact</h3>
          <div className="assetgrid">
            {['Oil', 'Gold', 'Bitcoin', 'FX', 'Equities'].map((s, i) => (
              <div key={s} className="soft">
                <b>{s}</b>
                <p>
                  {item.assets[i] > 0
                    ? '↑ Up'
                    : item.assets[i] < 0
                      ? '↓ Down'
                      : '→ Flat'}{' '}
                  · {Math.abs(item.assets[i])}/3
                </p>
              </div>
            ))}
          </div>
          <small>
            Similar event · {item.analog}. Illustrative only. A human analyst
            makes the call.
          </small>
          <Feedback key={sel} item={'desk' + sel} label={item.tone} />
        </section>
      </div>
      <section className="card">
        <h2>Analyst review queue</h2>
        <p>
          Confirm a factual concern or dismiss it after checking the source.
          Accuracy against fictional ground truth · {correct}/{judged.length}.
        </p>
        {queue.length ? (
          queue.map((x) => (
            <div className="feeditem" key={x.id}>
              <b>{x.text}</b>
              <div className="row">
                <button onClick={() => setSel(x.id - 1)}>Inspect</button>
                <button
                  onClick={() => setVerdict({ ...verdict, [x.id]: true })}
                >
                  Confirm
                </button>
                <button
                  onClick={() => setVerdict({ ...verdict, [x.id]: false })}
                >
                  Dismiss
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="soft">Queue clear.</div>
        )}
      </section>
    </>
  )
}
