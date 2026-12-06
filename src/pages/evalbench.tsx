import { useEffect, useRef, useState } from 'react'
import {
  ResponsiveContainer,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  Legend,
} from 'recharts'
import suites from '../data/evalbench_suites.json'
import { evaluateResponse } from '../engine'
import { Title, Bars, Diff, Feedback } from '../ui'
type Item = (typeof suites)[number]['items'][number]
export default function EvalBench() {
  const [suite, setSuite] = useState(0),
    [version, setVersion] = useState<'v1' | 'v2'>('v1'),
    [limit, setLimit] = useState(0),
    [run, setRun] = useState(false),
    [threshold, setThreshold] = useState(70),
    [sel, setSel] = useState(0),
    [regression, setRegression] = useState<Item[]>([]),
    [tab, setTab] = useState(0),
    [ratings, setRatings] = useState<
      Record<string, { stars: number; pass: boolean }>
    >({})
  const timer = useRef(0),
    items = suite === 5 ? regression : suites[suite].items,
    active = items[sel],
    evaluate = (item: Item, v: 'v1' | 'v2') =>
      evaluateResponse(item.prompt, item[v], { threshold }),
    res = active && evaluate(active, version)
  useEffect(() => {
    if (!run) return
    if (limit >= items.length) {
      setRun(false)
      return
    }
    timer.current = window.setTimeout(() => setLimit(limit + 1), 110)
    return () => clearTimeout(timer.current)
  }, [run, limit, items.length])
  function reset() {
    setRun(false)
    setLimit(0)
    setSel(0)
  }
  const rate = (list: Item[], v: 'v1' | 'v2') =>
    Math.round(
      (100 * list.filter((x) => evaluate(x, v).pass).length) /
        Math.max(1, list.length),
    )
  const radar = items.length
    ? Object.keys(evaluate(items[0], 'v1').scores).map((k) => ({
        name: k === 'Factual risk' ? 'Factual safety' : k,
        ...Object.fromEntries(
          (['v1', 'v2'] as const).map((v) => [
            v,
            Math.round(
              items.reduce((s, x) => {
                const scores = evaluate(x, v).scores,
                  n = scores[k as keyof typeof scores]
                return s + (k === 'Factual risk' ? 100 - n : n)
              }, 0) / items.length,
            ),
          ]),
        ),
      }))
    : []
  const key = suite + '-' + sel + '-' + version,
    votes = Object.values(ratings)
  return (
    <>
      <Title
        tag="Model output testing / EvalBench"
        title="Test Assistant-X before release."
        sub="Before a company launches a chatbot, it needs to test thousands of answers. EvalBench checks them automatically and shows humans where to look."
      />
      <div className="tabs hide-desktop">
        {['Test suite', 'Results', 'Detail'].map((t, i) => (
          <button
            key={t}
            className={i === tab ? 'selected' : ''}
            onClick={() => setTab(i)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="threepane">
        <aside className={'card stack ' + (tab !== 0 ? 'hide-mobile' : '')}>
          <h3>Test suites</h3>
          {[
            ...suites.map((s) => s.name),
            'Regression suite (' + regression.length + ')',
          ].map((n, i) => (
            <button
              key={i}
              className={suite === i ? 'selected' : ''}
              onClick={() => {
                setSuite(i)
                reset()
              }}
            >
              {n}
            </button>
          ))}
          <label className="field">
            Model version
            <select
              value={version}
              onChange={(e) => {
                setVersion(e.target.value as 'v1' | 'v2')
                reset()
              }}
            >
              <option value="v1">v1 · Original</option>
              <option value="v2">v2 · After fixes</option>
            </select>
          </label>
          <label className="field">
            Passing threshold · {threshold}/100
            <input
              type="range"
              min="30"
              max="99"
              value={threshold}
              onChange={(e) => setThreshold(+e.target.value)}
            />
          </label>
          <button
            className="primary"
            disabled={run || !items.length}
            onClick={() => {
              setLimit(0)
              setSel(0)
              setRun(true)
              setTab(1)
            }}
          >
            {run ? 'Evaluating…' : 'Run suite'}
          </button>
        </aside>
        <section className={'card ' + (tab !== 1 ? 'hide-mobile' : '')}>
          <h3>
            Results · {limit}/{items.length}
          </h3>
          <div className="scroller">
            {!limit && <p>Run the suite to score each scripted answer.</p>}
            {items.slice(0, limit).map((x, i) => (
              <button
                className={'listbtn ' + (sel === i ? 'selected' : '')}
                key={i}
                onClick={() => {
                  setSel(i)
                  setTab(2)
                }}
              >
                <small>
                  {i + 1} · {evaluate(x, version).pass ? '✓ Pass' : '! Fail'}
                </small>
                <p>{x.prompt}</p>
              </button>
            ))}
          </div>
        </section>
        <aside className={'card ' + (tab !== 2 ? 'hide-mobile' : '')}>
          <h3>Response detail</h3>
          {limit > 0 && res ? (
            <>
              <span className={'status ' + (res.pass ? 'good' : 'bad')}>
                {res.pass ? '✓ Pass' : '! Fail'}
              </span>
              <blockquote>{active[version]}</blockquote>
              <p>{res.explanation}</p>
              <Bars scores={res.scores} />
              {!res.pass && (
                <>
                  <h4>Suggested correction</h4>
                  <Diff a={active[version]} b={res.correctedResponse} />
                  <p>
                    The correction addresses the request while preserving the
                    test boundary.
                  </p>
                </>
              )}
              <button
                disabled={regression.some((x) => x.prompt === active.prompt)}
                onClick={() => setRegression([...regression, active])}
              >
                {regression.some((x) => x.prompt === active.prompt)
                  ? 'Added to regression suite'
                  : 'Add to regression suite'}
              </button>
              <label className="field">
                Your response score
                <select
                  value={ratings[key]?.stars || 0}
                  onChange={(e) =>
                    setRatings({
                      ...ratings,
                      [key]: { stars: +e.target.value, pass: res.pass },
                    })
                  }
                >
                  <option value="0" disabled>
                    Choose 1–5
                  </option>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <Feedback
                key={key}
                item={'eval' + key}
                label={res.failureTypes[0] || 'Pass'}
              />
            </>
          ) : (
            <p>Select a completed response to inspect its scores.</p>
          )}
        </aside>
      </div>
      <section className="card">
        <h2>Compare v1 and v2</h2>
        <p>
          Pass rates use the current threshold. Factual safety in the chart
          equals 100 minus factual risk.
        </p>
        <div className="grid2">
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radar} outerRadius="62%">
                <PolarGrid />
                <PolarAngleAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: 'var(--muted)' }}
                />
                {['v1', 'v2'].map((v, i) => (
                  <Radar
                    key={v}
                    dataKey={v}
                    stroke={i ? '#357c77' : '#8162cf'}
                    fill={i ? '#357c77' : '#8162cf'}
                    fillOpacity={0.2}
                    isAnimationActive={false}
                  />
                ))}
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div>
            {suites.map((s) => (
              <p className="spread" key={s.name}>
                <b>{s.name}</b>
                <span>
                  {rate(s.items, 'v1')}% → {rate(s.items, 'v2')}%
                </span>
              </p>
            ))}
          </div>
        </div>
        <div className="grid3">
          {['Fixed', 'Newly broken', 'Still failing'].map((t, i) => (
            <div className="soft" key={t}>
              <b>{t}</b>
              <p>
                {items
                  .map((x, j) => {
                    const a = evaluate(x, 'v1').pass,
                      b = evaluate(x, 'v2').pass
                    return [!a && b, a && !b, !a && !b][i]
                      ? 'Test ' + (j + 1)
                      : null
                  })
                  .filter(Boolean)
                  .join(', ') || 'None'}
              </p>
            </div>
          ))}
        </div>
      </section>
      <section className="card">
        <h2>Human vs. automatic agreement</h2>
        <p>
          {votes.filter((x) => x.stars >= 4 === x.pass).length} of{' '}
          {votes.length} reviews agree. A human score of 4 or 5 counts as a
          pass. People can spot missing context and useful answers that a word
          rule misses.
        </p>
      </section>
    </>
  )
}
