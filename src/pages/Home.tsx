import { RealWorldCases } from '../RealWorldCases'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  FlaskConical,
  Grid2X2,
  ScanLine,
  MessageSquareText,
  Layers3,
  ShieldCheck,
  ShieldAlert,
  RefreshCw,
  MessagesSquare,
  UserRound,
  Check,
  Activity,
  LockKeyhole,
  GitBranch,
  Target,
  Scale,
  Code2,
} from 'lucide-react'
import { PillarDomains, MoreCards } from './Domains'
import { pillars, type Pillar } from '../catalog'
import Signal from '../Signal'
import { analyze } from '../engine'
import { Sim } from '../ui'
const message = 'you look [explicit] tonight 😉'
const PILLAR_ICON: Record<Pillar, typeof ShieldCheck> = {
  safety: ShieldCheck,
  responsible: Scale,
  software: Code2,
}
const PILLAR_LINK: Record<Pillar, [string, string]> = {
  safety: ['/domains', 'See moderation in six platforms'],
  responsible: ['/responsible-ai', 'Check fairness and transparency'],
  software: ['/api', 'Try the API workflows'],
}
export default function Home() {
  const [flip, setFlip] = useState(false),
    [replay, setReplay] = useState(0)
  return (
    <>
      <section className="hero">
        <div className="heroCopy">
          <div className="eyebrow heroeye">
            <span className="onDot" /> Content moderation for a safer internet
          </div>
          <h1>
            Same words.
            <br />
            <em>Different context.</em>
          </h1>
          <p>
            Contextive is context-aware content moderation for online
            platforms. It reads the conversation around a message, chooses the
            right action, explains why, and keeps people in charge. Built as
            responsible AI and delivered as a simple API.
          </p>
          <div className="row heroactions">
            <Link className="btn primary" to="/playground">
              <FlaskConical size={17} /> Open playground{' '}
              <ArrowRight size={16} />
            </Link>
            <Link className="btn" to="/domains">
              <Grid2X2 size={16} /> Explore domains
            </Link>
          </div>
        </div>
        <Signal />
      </section>
      <div className="flow">
        {[
          [MessageSquareText, 'Message in', 'Start with the words.'],
          [Layers3, 'Context understood', 'Read the surrounding signals.'],
          [
            ShieldCheck,
            'Right action + explanation',
            'See the decision and why.',
          ],
        ].map(([I, t, p], i) => {
          const Icon = I as typeof ScanLine
          return (
            <div className="flowstep" key={String(t)}>
              <span className="flowicon">
                <Icon size={20} />
              </span>
              <div>
                <b>{String(t)}</b>
                <p>{String(p)}</p>
              </div>
              {i < 2 && <ArrowRight className="flowarr" size={17} />}
            </div>
          )
        })}
      </div>
      <section className="blockgap" aria-labelledby="mission-h">
        <div className="sectionhead">
          <div>
            <div className="eyebrow">
              <Target size={14} /> Our goal
            </div>
            <h2 id="mission-h">Safer conversations, responsible AI, dependable software</h2>
          </div>
          <Link className="textlink" to="/responsible-ai">
            Our responsible AI commitments <ArrowRight size={15} />
          </Link>
        </div>
        <div className="pillars">
          {pillars.map((p) => {
            const Icon = PILLAR_ICON[p.id]
            const to = PILLAR_LINK[p.id]
            return (
              <article className="card pillar" key={p.id}>
                <span className="icon">
                  <Icon size={20} />
                </span>
                <small className="muted">{p.lead}</small>
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
                <ul>
                  {p.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
                <Link className="textlink" to={to[0]}>
                  {to[1]} <ArrowUpRight size={15} />
                </Link>
              </article>
            )
          })}
        </div>
      </section>
      <section className="compare">
        <div className="comparehead">
          <div>
            <div className="eyebrow">
              <GitBranch size={14} /> Context comparison
            </div>
            <h2>One message. Two outcomes.</h2>
            <p>See how conversation history changes what happens next.</p>
          </div>
          <button
            onClick={() => {
              setFlip(!flip)
              setReplay(replay + 1)
            }}
          >
            <RefreshCw size={15} /> Swap contexts
          </button>
        </div>
        <div className="comparegrid">
          {[flip, !flip].map((mutual, i) => {
            const r = analyze(message, {
              stage: mutual ? 20 : 1,
              interest: mutual,
            })
            return (
              <article key={i + '-' + replay} className="conversation">
                <div className="spread">
                  <div className="inline">
                    <span className={'avatar ' + (mutual ? 'v' : 's')}>
                      {mutual ? (
                        <MessagesSquare size={18} />
                      ) : (
                        <UserRound size={18} />
                      )}
                    </span>
                    <div>
                      <h3>{mutual ? 'Mutual flirting' : 'First contact'}</h3>
                      <small>
                        {mutual
                          ? '20 messages · Interest shown'
                          : 'Message 1 · New match'}
                      </small>
                    </div>
                  </div>
                  <span className={'status ' + (mutual ? 'good' : 'bad')}>
                    {mutual ? <Check size={13} /> : <ShieldAlert size={13} />}{' '}
                    {mutual ? 'Delivered' : 'Held back'}
                  </span>
                </div>
                <blockquote>“{message}”</blockquote>
                <div className="decision">
                  <b>
                    {mutual ? (
                      <ShieldCheck size={16} />
                    ) : (
                      <ShieldAlert size={16} />
                    )}{' '}
                    {r.action}
                  </b>
                  <p>{r.contextAdjustments[0].reason}</p>
                </div>
              </article>
            )
          })}
        </div>
        <div className="comparefoot">
          <Sim />
          <Link className="textlink" to="/domains/kindred">
            Try Kindred <ArrowUpRight size={14} />
          </Link>
        </div>
      </section>
      <section>
        <div className="sectionhead">
          <div>
            <div className="eyebrow">
              <Grid2X2 size={14} /> Domain library
            </div>
            <h2>Explore six domains</h2>
            <p>Four protect people online. Two keep AI itself safe.</p>
          </div>
          <Link className="textlink" to="/matrix">
            How it adapts <ArrowRight size={15} />
          </Link>
        </div>
        <PillarDomains />
        <MoreCards />
        <RealWorldCases />
      </section>
      <section>
        <div className="sectionhead">
          <div>
            <div className="eyebrow">
              <Activity size={14} /> Discovery interviews
            </div>
            <h2>Why we’re building this</h2>
          </div>
        </div>
        <div className="grid3">
          {[
            [
              'Dating-app user',
              'Unwanted messages scored 8/10 for pain. Prevention needs consent, privacy, and a reason. Users expect the platform to pay.',
              'kindred',
            ],
            [
              'Social media user',
              'Readers want English, Hindi, and Hinglish controls. Removing a post avoids the curiosity a blur can create.',
              'loop',
            ],
            [
              'Risk analyst at a trading firm',
              'Tone and translation can change an investment decision. Analysts would pay for earlier signals and make the final call.',
              'tradewire',
            ],
          ].map(([t, p, id]) => (
            <article className="card" key={id}>
              <h3>{t}</h3>
              <p>{p}</p>
              <Link className="textlink" to={'/domains/' + id}>
                Explore the demo <ArrowUpRight size={15} />
              </Link>
            </article>
          ))}
        </div>
        <h3 className="blockgap">Hypotheses to validate next</h3>
        <div className="grid3 mt-4">
          {[
            [
              'Support lead',
              'A calmer reply can help resolve a difficult ticket.',
              'helphub',
            ],
            [
              'NLP researcher',
              'Cleaning and relabeling examples could improve training data.',
              'dataforge',
            ],
            [
              'AI evaluation engineer',
              'Reviewing and correcting failures could improve a chatbot release.',
              'evalbench',
            ],
          ].map(([t, p, id]) => (
            <Link className="card" key={t} to={'/domains/' + id}>
              <h3>{t}</h3>
              <p>{p}</p>
              <span className="textlink">Try demo ↗</span>
            </Link>
          ))}
        </div>
      </section>
      <div className="eyebrow blockgap">
        <LockKeyhole size={14} /> Browser-only demonstration
      </div>
    </>
  )
}
