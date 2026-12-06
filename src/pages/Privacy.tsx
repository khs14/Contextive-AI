import { useMemo, useState } from 'react'
import { FlipHorizontal, RefreshCw, ShieldCheck } from 'lucide-react'
import { Title, Section } from '../ui'
import { Chart } from '../charts'
import { seeded, laplace } from '../engine'
import glossary from '../data/glossary.json'
const cities = [
    'Smalltown',
    'Northbay',
    'Elmport',
    'Hillford',
    'Bayview',
    'Oakmere',
    'Riverton',
    'Eastmere',
    'Pinehill',
    'Westport',
  ],
  counts = [41, 78, 8, 28, 19, 5, 54, 32, 4, 24]
const pct = (x: number) => (x * 100).toFixed(1) + '%'
const noisy = (n: number, u: number, e: number) =>
  Math.max(0, Math.round(n + laplace(u, e)))
export default function Privacy() {
  const [left, setLeft] = useState(false),
    [rate, setRate] = useState(12),
    [pop, setPop] = useState(500),
    [run, setRun] = useState(1),
    [eps, setEps] = useState(1),
    [sample, setSample] = useState(17),
    [god, setGod] = useState(false),
    [budget, setBudget] = useState(30),
    [answers, setAnswers] = useState<number[]>([])
  const survey = useMemo(() => {
    const random = seeded(run * 177)
    return Array.from({ length: pop }, (_, i) => {
      const truth = i < Math.round((pop * rate) / 100)
      return random() < 0.5 ? truth : random() < 0.5
    })
  }, [run, pop, rate])
  const observed = survey.filter(Boolean).length / pop,
    estimate = 2 * observed - 0.5
  const rnd = seeded(sample * 111),
    cityData = cities.map((name, i) => ({
      name,
      Published: noisy(counts[i], rnd(), eps),
      'True count': counts[i],
    }))
  const after = noisy(40, rnd(), eps)
  return (
    <>
      <Title
        tag="Privacy Lab"
        title="Learn from groups. Protect people."
        sub="Explore what a platform can learn from counts, and what a single number might reveal about one person."
      />
      <Section
        n="A / Exact counts"
        title="One missing person changes the answer"
      >
        <div className="grid2">
          <div>
            <p>
              Kindred counts people with at least one harassment flag this week.
              Smalltown has 41. If one known person leaves and the count drops
              by one, an observer can infer that person was flagged. Comparing
              those releases is called a differencing attack.
            </p>
            <button className="mt-4" onClick={() => setLeft(!left)}>
              {left ? 'Replay example' : 'One person leaves'}{' '}
              <FlipHorizontal size={16} />
            </button>
          </div>
          <div className="soft">
            <small>Smalltown · exact weekly total</small>
            <div className="stat">{left ? '41 → 40' : '41 flagged people'}</div>
            <p aria-live="polite">
              {left
                ? 'The change reveals something about the person who left.'
                : 'What happens when a known person leaves?'}
            </p>
          </div>
        </div>
      </Section>
      <Section n="B / A private survey" title="Let a coin answer for you">
        <p>
          Each phone secretly flips a coin. Heads means answer truthfully. Tails
          means flip again and answer yes for heads or no for tails. Either
          answer could come from chance.
        </p>
        <div className="grid2 mt-4">
          <div className="stack">
            <label className="field">
              True flagged rate · {rate}%
              <input
                type="range"
                min="0"
                max="100"
                value={rate}
                onChange={(e) => setRate(+e.target.value)}
              />
            </label>
            <label className="field">
              People surveyed · {pop.toLocaleString()}
              <input
                type="range"
                min="500"
                max="2000"
                step="100"
                value={pop}
                onChange={(e) => setPop(+e.target.value)}
              />
            </label>
            <button className="primary" onClick={() => setRun(run + 1)}>
              Run survey <RefreshCw size={16} />
            </button>
            <p>
              Observed yes rate <b>{pct(observed)}</b>. Corrected estimate{' '}
              <b>{pct(estimate)}</b>. Hidden true rate <b>{rate}%</b>.
            </p>
            <small>
              Estimate = 2 × observed yes rate − 0.5. Larger samples reduce
              typical uncertainty. Individual runs still vary, and estimates
              near the limits can fall outside 0–100%.
            </small>
          </div>
          <div>
            <div
              key={run}
              className="people"
              role="img"
              aria-label={
                survey.filter(Boolean).length + ' yes answers out of ' + pop
              }
            >
              {survey.map((yes, i) => (
                <i key={i} className={yes ? 'yes' : ''} />
              ))}
            </div>
            <small>
              Each mark is one phone · solid purple = yes · outline = no
            </small>
          </div>
        </div>
        <p className="soft mt-4">
          A truthful “yes” changes the chance of reporting yes from ¼ to ¾, a
          ratio of 3. The privacy level is ε = ln(3) ≈ 1.10. We call ε (epsilon)
          the privacy dial.
        </p>
      </Section>
      <Section n="C / The privacy dial" title="Add uncertainty to a city count">
        <p>
          Each person contributes at most one flag to one city for this release.
          Low ε adds more random noise for stronger privacy. High ε gives a more
          precise figure with less protection.
        </p>
        <div className="grid2 mt-4">
          <div>
            <label className="field">
              Privacy dial · ε = {eps.toFixed(1)}
              <input
                type="range"
                min=".1"
                max="5"
                step=".1"
                value={eps}
                onChange={(e) => setEps(+e.target.value)}
              />
            </label>
            <div className="row">
              <label>
                <input
                  type="checkbox"
                  checked={god}
                  onChange={(e) => setGod(e.target.checked)}
                />{' '}
                God mode · show true counts
              </label>
              <button onClick={() => setSample(sample + 1)}>
                <RefreshCw size={15} /> Re-sample
              </button>
            </div>
            <Chart
              title="Published totals vary around the true counts"
              data={cityData}
              keys={god ? ['Published', 'True count'] : ['Published']}
            />
          </div>
          <div>
            <Chart
              title="Smaller privacy settings spread the noise farther"
              line
              data={Array.from({ length: 41 }, (_, i) => ({
                name: i - 20,
                Density: (eps / 2) * Math.exp(-eps * Math.abs(i - 20)),
              }))}
              keys={['Density']}
            />
            <p>
              Noise uses a Laplace distribution. Its scale is sensitivity / ε ={' '}
              {(1 / eps).toFixed(2)}. Sensitivity is 1 because a single person
              can change a city count by at most one.
            </p>
          </div>
        </div>
        <div className="soft">
          <b>Try the comparison again</b>
          <p>
            Smalltown publishes {cityData[0].Published} before the person leaves
            and {after} after. Independent noise means the difference cannot
            tell you with certainty whether the person was flagged.
          </p>
        </div>
        <Chart
          title="More privacy increases the expected count error"
          line
          data={[0.1, 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 5].map((n) => ({
            name: n,
            'Average absolute error': 1 / n,
          }))}
          keys={['Average absolute error']}
          range={[0.5, 1]}
        />
        <p>
          The shaded 0.5–1 range is a starting point for this demo. Expected
          absolute error is 1/ε before rounding. Rounding to whole counts and
          clamping negatives to zero are post-processing and preserve the
          privacy guarantee.
        </p>
      </Section>
      <Section n="D / Privacy budget" title="Repeated questions have a cost">
        <p>
          Independent answers can be averaged to reduce the noise. This
          dashboard starts with a total budget of 3.0 ε and charges the current
          dial setting for every release.
        </p>
        <div className="metric">
          <b>Budget remaining · {(budget / 10).toFixed(1)} ε</b>
          <div className="bar">
            <i style={{ width: (budget / 30) * 100 + '%' }} />
          </div>
        </div>
        <div className="row">
          <button
            disabled={Math.round(eps * 10) > budget}
            onClick={() => {
              setBudget(budget - Math.round(eps * 10))
              setAnswers([
                ...answers,
                noisy(41, seeded(183413 + answers.length * 719)(), eps),
              ])
            }}
          >
            Run another query
          </button>
          <button
            onClick={() => {
              setBudget(30)
              setAnswers([])
            }}
          >
            Reset demo
          </button>
        </div>
        <p aria-live="polite">
          {Math.round(eps * 10) > budget
            ? 'Answer blocked. The next query exceeds the remaining budget.'
            : 'The next answer costs ' + eps.toFixed(1) + ' ε.'}{' '}
          {answers.length > 0 && 'Published answers: ' + answers.join(', ')}
        </p>
      </Section>
      <Section n="E / Protection in practice" title="Follow the message">
        <div className="architecture">
          {[
            'Consent · choose whether scanning is on',
            'On-device analysis · scan locally where possible',
            'Redaction · replace personal details',
            'Local privacy · randomize device reports',
            'Central privacy · add noise to shared totals',
            'No message storage by default',
          ].map((s, i) => (
            <div className="soft" key={s}>
              <ShieldCheck size={17} />
              <b>
                {i + 1}. {s.split(' · ')[0]}
              </b>
              <p>{s.split(' · ')[1]}</p>
            </div>
          ))}
        </div>
        <div className="grid2 mt-4">
          <div className="soft">
            <b>What differential privacy protects</b>
            <p>
              It mathematically limits what published group statistics reveal
              about any one contributor.
            </p>
          </div>
          <div className="soft">
            <b>What needs separate safeguards</b>
            <p>
              The classifier still reads the input. Consent and local redaction
              matter. Fairness needs testing, and raw records need their own
              protections.
            </p>
          </div>
        </div>
        <details>
          <summary>Privacy glossary</summary>
          {Object.entries(glossary).map(([k, v]) => (
            <p key={k}>
              <b>{k}.</b> {v}
            </p>
          ))}
        </details>
      </Section>
    </>
  )
}
