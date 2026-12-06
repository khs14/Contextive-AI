import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  Eye,
  UsersRound,
  Languages,
  LockKeyhole,
  FlaskConical,
  ScrollText,
  Check,
  X,
  TriangleAlert,
} from 'lucide-react'
import { analyze, profiles } from '../engine'
import { Sim, Title } from '../ui'
import bench from '../data/fairness_benchmark.json'

const principles = [
  {
    icon: Eye,
    title: 'Transparency',
    promise: 'Every decision comes with the words and context that caused it.',
    shows: 'Highlighted phrases, context signals and a plain-language reason in the Playground.',
    to: '/playground',
    link: 'See a decision explained',
  },
  {
    icon: UsersRound,
    title: 'Human oversight',
    promise: 'People make the final call on uncertain or high-impact cases.',
    shows: 'Review queues, agree/disagree buttons, the recipient’s own choice in Kindred and analyst confirmation in Tradewire Desk.',
    to: '/dashboard',
    link: 'Route a category to human review',
  },
  {
    icon: Languages,
    title: 'Fairness across languages',
    promise: 'Error rates are measured per language, published and fixed, not averaged away.',
    shows: 'The live check below runs the same rules on English, Hindi and Hinglish examples.',
    to: '#fairness',
    link: 'Run the language check',
  },
  {
    icon: LockKeyhole,
    title: 'Privacy by design',
    promise: 'Consent first, details redacted, and only noisy totals published.',
    shows: 'Opt-in scanning in Kindred, PII redaction in HelpHub and DataForge, and the Privacy Lab.',
    to: '/privacy',
    link: 'Open the Privacy Lab',
  },
  {
    icon: FlaskConical,
    title: 'Safety testing before release',
    promise: 'AI answers are checked for harm, over-refusal and made-up facts before customers see them.',
    shows: 'EvalBench suites, version comparison and a regression suite of past failures.',
    to: '/domains/evalbench',
    link: 'Run a release check',
  },
  {
    icon: ScrollText,
    title: 'Accountability',
    promise: 'Platforms set the policy, and every automated action can be traced and exported.',
    shows: 'The policy configurator, DataForge change log and the proposed API contract.',
    to: '/api',
    link: 'See the integration contract',
  },
] as const

type Item = (typeof bench.items)[number]
const LANGS = ['English', 'Hindi', 'Hinglish'] as const

function useFairness() {
  return useMemo(() => {
    const rows = bench.items.map((it: Item) => {
      const r = analyze(it.text, { audience: 60 }, 'loop')
      const flagged = r.action === profiles.loop.action
      return { ...it, flagged, correct: flagged === it.shouldFlag, label: r.labels[0], word: r.spans[0]?.word }
    })
    const byLang = LANGS.map((language) => {
      const set = rows.filter((r) => r.language === language)
      const harmful = set.filter((r) => r.shouldFlag)
      const safe = set.filter((r) => !r.shouldFlag)
      const caught = harmful.filter((r) => r.flagged).length
      const wrongFlags = safe.filter((r) => r.flagged).length
      return { language, harmful: harmful.length, safe: safe.length, caught, wrongFlags, accuracy: set.filter((r) => r.correct).length / set.length }
    })
    return { rows, byLang }
  }, [])
}

const pct = (a: number, b: number) => Math.round((a / b) * 100)

export default function ResponsibleAI() {
  const { rows, byLang } = useFairness()
  const [showAll, setShowAll] = useState(false)
  const worst = [...byLang].sort((a, b) => b.wrongFlags / b.safe - a.wrongFlags / a.safe)[0]
  const best = [...byLang].sort((a, b) => a.wrongFlags / a.safe - b.wrongFlags / b.safe)[0]
  const gap = pct(worst.wrongFlags, worst.safe) - pct(best.wrongFlags, best.safe)
  const mistakes = rows.filter((r) => !r.correct)

  return (
    <>
      <Title
        tag="Responsible AI"
        title="Moderation people can trust."
        sub="Content moderation shapes what millions of people can say and see. Contextive is designed so every automated decision can be explained, checked by a person, measured for fairness and kept private."
      />

      <section className="mission card">
        <div className="eyebrow">Our goal</div>
        <p className="missionline">
          A safer internet through <b>context-aware content moderation</b>, built as <b>responsible AI</b> and delivered as <b>dependable software</b> that platforms can plug in.
        </p>
      </section>

      <section className="blockgap">
        <div className="sectionhead">
          <div>
            <span className="eyebrow">Principles in practice</span>
            <h2>Six commitments, each one demonstrated</h2>
          </div>
        </div>
        <div className="grid3">
          {principles.map((p) => (
            <article className="card principle" key={p.title}>
              <span className="icon"><p.icon size={20} /></span>
              <h3>{p.title}</h3>
              <p><b>Promise.</b> {p.promise}</p>
              <p className="muted"><b>In the prototype.</b> {p.shows}</p>
              {p.to.startsWith('#') ? (
                <button type="button" className="textlink linkbtn" onClick={() => document.getElementById(p.to.slice(1))?.scrollIntoView({ behavior: 'smooth' })}>
                  {p.link} <ArrowUpRight size={15} />
                </button>
              ) : (
                <Link className="textlink" to={p.to}>{p.link} <ArrowUpRight size={15} /></Link>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="blockgap" id="fairness" aria-labelledby="fair-h">
        <div className="sectionhead">
          <div>
            <span className="eyebrow">Live fairness check</span>
            <h2 id="fair-h">Do the rules treat every language equally?</h2>
            <p className="muted">
              {bench.items.length} examples ({bench.items.length / 3} per language) labelled by a person, then run through the same simulated engine in your browser just now. Half are harmful, half are safe, including tricky cases like criticism, safety advice and counter-speech.
            </p>
          </div>
        </div>

        <div className="card">
          <p className="takeaway">
            {gap > 0
              ? `Safe posts in ${worst.language} are wrongly flagged ${pct(worst.wrongFlags, worst.safe)}% of the time, against ${pct(best.wrongFlags, best.safe)}% in ${best.language}. That ${gap}-point gap is exactly what a responsible team must find and fix before launch.`
              : 'False flags are level across languages on this check set.'}
          </p>
          <div className="fairtable" role="table" aria-label="Results by language">
            <div className="fairrow fairhead" role="row">
              <span role="columnheader">Language</span>
              <span role="columnheader">Harmful posts caught</span>
              <span role="columnheader">Safe posts wrongly flagged</span>
              <span role="columnheader">Overall accuracy</span>
            </div>
            {byLang.map((l) => (
              <div className="fairrow" role="row" key={l.language}>
                <b role="cell">{l.language}</b>
                <span role="cell" className="meterCell">
                  <span className="meter" aria-hidden><i style={{ width: pct(l.caught, l.harmful) + '%' }} /></span>
                  {l.caught} of {l.harmful} ({pct(l.caught, l.harmful)}%)
                </span>
                <span role="cell" className="meterCell">
                  <span className="meter warnmeter" aria-hidden><i style={{ width: pct(l.wrongFlags, l.safe) + '%' }} /></span>
                  {l.wrongFlags} of {l.safe} ({pct(l.wrongFlags, l.safe)}%)
                </span>
                <span role="cell">{Math.round(l.accuracy * 100)}%</span>
              </div>
            ))}
          </div>
          <p className="muted small">Higher is better for “caught”. Lower is better for “wrongly flagged”. A wrongly flagged post silences someone who did nothing wrong.</p>
        </div>

        <div className="grid2 blockgap">
          <div className="card">
            <h3>What went wrong</h3>
            <ul className="mistakes">
              {mistakes.map((m) => (
                <li key={m.id}>
                  <span className={'status ' + (m.flagged ? 'warn' : 'bad')}>
                    <TriangleAlert size={13} /> {m.flagged ? 'Wrongly flagged' : 'Missed'}
                  </span>
                  <q lang={m.language === 'Hindi' ? 'hi' : undefined}>{m.text}</q>
                  <small>{m.language} · {m.kind}{m.flagged && m.word ? ` · matched “${m.word}”` : ''}</small>
                </li>
              ))}
            </ul>
          </div>
          <div className="card">
            <h3>What a responsible team does next</h3>
            <ol className="steps">
              <li><b>Counter-speech.</b> People quoting an insult to condemn it get flagged in Hindi and Hinglish. Add rules for negation and reporting language in every language, not only English.</li>
              <li><b>Insults without keywords.</b> Every language misses harassment that uses no listed word. Keyword rules cannot see this, so a trained model and human review are needed.</li>
              <li><b>Quoted safety advice.</b> Warnings that quote a scam or threat are flagged. Context such as “report” should lower the score.</li>
              <li><b>Re-run this check on every release</b> and publish the per-language numbers, so improvements in one language never hide regressions in another.</li>
            </ol>
          </div>
        </div>

        <button type="button" className="btn blockgap" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
          {showAll ? 'Hide' : 'Show'} all {rows.length} examples
        </button>
        {showAll && (
          <div className="card allcases">
            {rows.map((r) => (
              <div key={r.id} className="caseRow">
                <span className={'status ' + (r.correct ? 'good' : 'bad')}>{r.correct ? <Check size={13} /> : <X size={13} />} {r.correct ? 'Correct' : 'Wrong'}</span>
                <span lang={r.language === 'Hindi' ? 'hi' : undefined}>{r.text}</span>
                <small>{r.language} · person says {r.shouldFlag ? 'harmful' : 'safe'} · engine {r.flagged ? 'flagged' : 'allowed'}</small>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="blockgap" aria-labelledby="card-h">
        <div className="sectionhead">
          <div>
            <span className="eyebrow">Model card</span>
            <h2 id="card-h">What this engine is, and is not</h2>
          </div>
        </div>
        <div className="grid2">
          <dl className="card modelcard">
            <dt>What it is</dt>
            <dd>A deterministic, rule-based simulation that runs entirely in the browser. It stands in for a future trained model so product decisions can be tested with stakeholders.</dd>
            <dt>Intended use</dt>
            <dd>Demonstrating how context, explanations, human review and privacy controls fit into moderation workflows.</dd>
            <dt>Out of scope</dt>
            <dd>Real moderation decisions, legal or medical judgements, financial advice, or decisions about any real person.</dd>
            <dt>Languages</dt>
            <dd>English, Hindi (Devanagari) and romanised Hindi-English (Hinglish), with a small hand-written word list.</dd>
          </dl>
          <dl className="card modelcard">
            <dt>Known limitations</dt>
            <dd>Matches listed phrases only, misses sarcasm and new slang, and has the language gaps measured above.</dd>
            <dt>Data</dt>
            <dd>Fictional platforms and people, masked offensive placeholders, fake contact details, and a few short de-identified public research excerpts with links.</dd>
            <dt>Human oversight</dt>
            <dd>Every page lets a person agree, disagree, relabel or overrule. Uncertain cases are meant for review queues.</dd>
            <dt>Before real use</dt>
            <dd>Train and validate a model on consented data, measure per-language errors with native-speaker reviewers, run red-team tests, and publish an appeal process.</dd>
          </dl>
        </div>
      </section>

      <div className="blockgap"><Sim /></div>
    </>
  )
}
