import { useState } from 'react'
import { Heart, ShieldCheck, LockKeyhole } from 'lucide-react'
import chats from '../data/kindred_conversations.json'
import { analyze } from '../engine'
import { Feedback, PrivacyLink, Title } from '../ui'
export default function Kindred() {
  const [consent, setConsent] = useState(false),
    [sel, setSel] = useState(0),
    [nudge, setNudge] = useState(false),
    [override, setOverride] = useState(false),
    [states, setStates] = useState<Record<number, string>>({})
  const chat = chats[sel],
    r = analyze(
      String(chat.text),
      { stage: chat.prior + 1, interest: sel === 1 },
      'kindred',
    ),
    hidden = r.action === 'Hold before delivery',
    state = states[sel] || '',
    set = (s: string) => setStates({ ...states, [sel]: s })
  return (
    <>
      <Title
        tag="Dating apps / Kindred"
        title="Prevent the unwanted first message."
        sub="Try the recipient’s view of three fictional conversations."
      />
      <div className="grid2">
        <section className="phone">
          <div className="phonehead">
            <Heart size={20} /> Kindred
          </div>
          {!consent ? (
            <div className="phonebody stack">
              <span className="icon violet">
                <LockKeyhole />
              </span>
              <h2>Your chat, your choice.</h2>
              <p>
                With your permission, Kindred checks incoming messages on this
                device for unwanted content. This demo uses fictional chats and
                keeps nothing after you leave. Turn scanning off here at any
                time.
              </p>
              <button className="primary" onClick={() => setConsent(true)}>
                Opt in and open chats
              </button>
            </div>
          ) : (
            <div className="phonebody stack">
              <label className="field">
                Conversation
                <select
                  value={sel}
                  onChange={(e) => {
                    setSel(+e.target.value)
                    setOverride(false)
                  }}
                >
                  {chats.map((c, i) => (
                    <option key={c.name} value={i}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <b>{chat.who}</b>
              <div className="chatlog">
                {state === 'Unmatched' ? (
                  <p>Match removed. This conversation is closed.</p>
                ) : (
                  <>
                    {chat.messages.slice(0, chat.prior).map((m, i) => (
                      <p className={'bubble ' + (i % 2 ? 'reply' : '')} key={i}>
                        {m}
                      </p>
                    ))}
                    {hidden && state !== 'Visible' ? (
                      <div className="soft">
                        <b>
                          <ShieldCheck size={17} /> Hidden message
                        </b>
                        <p>
                          Likely unwanted sexual content.{' '}
                          {r.contextAdjustments[0]?.reason}
                        </p>
                        <div className="row">
                          <button onClick={() => set('Visible')}>
                            View anyway
                          </button>
                          <button onClick={() => set('Unmatched')}>
                            Unmatch
                          </button>
                          <button onClick={() => set('Reported')}>
                            {state === 'Reported' ? 'Reported' : 'Report'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="bubble">{chat.text}</p>
                    )}
                  </>
                )}
              </div>
              <button
                onClick={() => {
                  setConsent(false)
                  setStates({})
                  setOverride(false)
                }}
              >
                Turn scanning off
              </button>
            </div>
          )}
        </section>
        <aside className="card stack">
          <h3>Before delivery</h3>
          <p>
            Kindred checks whether an intimate message is welcome before it
            reaches the recipient.
          </p>
          {consent && (
            <>
              <label>
                <input
                  type="checkbox"
                  checked={nudge}
                  onChange={(e) => {
                    setNudge(e.target.checked)
                    setOverride(false)
                  }}
                />{' '}
                Optional sender nudge
              </label>
              {nudge && hidden && (
                <div className="soft">
                  <p>
                    This might come across as unwelcome this early. Send anyway?
                  </p>
                  <button disabled={override} onClick={() => setOverride(true)}>
                    {override ? 'Sent to recipient filter' : 'Send anyway'}
                  </button>
                </div>
              )}
              <p>
                <b>Recipient action</b> · {r.action}
              </p>
              <Feedback key={sel} item={'kindred' + sel} label={r.labels[0]} />
            </>
          )}
          <div className="soft">
            <b>Repeat offender signal</b>
            <p>
              One fictional account triggered warnings across 6 recipients. A
              platform can review this pattern without reading their messages.
            </p>
            <PrivacyLink />
          </div>
        </aside>
      </div>
    </>
  )
}
