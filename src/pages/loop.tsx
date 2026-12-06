import { useState } from 'react'
import { MessagesSquare } from 'lucide-react'
import posts from '../data/loop_posts.json'
import { analyze } from '../engine'
import { Feedback, Title } from '../ui'
const categories = ['Hate', 'Violence', 'Scam', 'Sexual', 'Harassment'],
  modes = ['Off', 'Warn', 'Block']
export default function Loop() {
  const [levels, setLevels] = useState<Record<string, number>>(
      Object.fromEntries(categories.map((c) => [c, 2])),
    ),
    [blur, setBlur] = useState(false),
    [basic, setBasic] = useState(false),
    [reveals, setReveals] = useState<number[]>([])
  const feed = posts.map((p) => {
      const a = analyze(p.text, {}, 'loop')
      return {
        ...p,
        category: a.labels[0],
        reason: a.explanation[0].sentence,
        level: levels[a.labels[0]] || 0,
      }
    }),
    hidden = feed.filter((p) => p.level === 2)
  return (
    <>
      <Title
        tag="Social media / Loop"
        title="A feed on your terms."
        sub="Adjust your filters and see which posts reach your feed across English, Hindi, and Hinglish."
      />
      <div className="grid2">
        <aside className="card stack">
          <h3>My controls</h3>
          {categories.map((c) => (
            <label key={c} className="field">
              {c} · {modes[levels[c]]}
              <input
                type="range"
                min="0"
                max="2"
                value={levels[c]}
                onChange={(e) => setLevels({ ...levels, [c]: +e.target.value })}
              />
            </label>
          ))}
          <label>
            <input
              type="checkbox"
              checked={blur}
              onChange={(e) => setBlur(e.target.checked)}
            />{' '}
            Blur blocked posts instead of removing them
          </label>
          <p>Users told us blurring makes people more curious.</p>
          <details>
            <summary>{hidden.length} posts hidden for you · Audit list</summary>
            {hidden.map((p) => (
              <p key={p.id}>
                Post {p.id} · {p.reason}
              </p>
            ))}
          </details>
        </aside>
        <section className="card">
          <h3>Loop feed</h3>
          <div className="scroller">
            {feed
              .filter((p) => p.level !== 2 || blur)
              .map((p) => (
                <article className="feeditem" key={p.id}>
                  <div className="row">
                    <span className="icon sky">
                      <MessagesSquare size={17} />
                    </span>
                    <b>{p.author}</b>
                  </div>
                  <small>
                    {p.language} · {p.time}
                  </small>
                  {p.level === 2 && !reveals.includes(p.id) ? (
                    <div className="soft">
                      <b>Hidden · {p.category}</b>
                      <p style={{ filter: 'blur(5px)' }} aria-hidden="true">
                        {p.text}
                      </p>
                      <button onClick={() => setReveals([...reveals, p.id])}>
                        Reveal post
                      </button>
                    </div>
                  ) : (
                    <>
                      {p.level === 1 && (
                        <span className="status warn">
                          Warning · {p.category}
                        </span>
                      )}
                      <p>{p.text}</p>
                    </>
                  )}
                  <Feedback item={'loop' + p.id} label={p.category} />
                </article>
              ))}
          </div>
        </section>
      </div>
      <section className="card">
        <h2>Multilingual spotlight</h2>
        <p>The same insult can use three different scripts or spellings.</p>
        <div className="tabs">
          {['Basic filter', 'Contextive'].map((s, i) => (
            <button
              className={basic === (i === 0) ? 'selected' : ''}
              key={s}
              onClick={() => setBasic(i === 0)}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="grid3">
          {['You fool.', 'तुम पागल हो।', 'Tum paagal ho yaar.'].map((t) => (
            <div className="soft" key={t}>
              <b>{t}</b>
              <p>
                {(
                  basic
                    ? /fool/i.test(t)
                    : analyze(t, {}, 'loop').labels[0] === 'Harassment'
                )
                  ? 'Flagged · Harassment'
                  : 'Passed · Keyword missed'}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
