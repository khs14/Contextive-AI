import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import metrics from '../data/dashboard_metrics.json'
import { domains, type Domain } from '../catalog'
import { seeded, laplace } from '../engine'
import tickets from '../data/helphub_tickets.json'
import suites from '../data/evalbench_suites.json'
import { analyze, evaluateResponse } from '../engine'
import { Chart } from '../charts'
import { Title, DomainSelect } from '../ui'
const cats = ['Harassment', 'Scam', 'Hate', 'Sexual', 'Violence'],
  actions = ['Tag', 'Warn', 'Hide', 'Block', 'Human review']
export default function Dashboard() {
  const [domain, setDomain] = useState<Domain>('kindred'),
    [policies, setPolicies] = useState<Record<string, string>>({})
  const data = useMemo(() => {
    const random = seeded(247)
    return metrics.cube[domain].flatMap((categories, w) =>
      categories.flatMap((languages, k) =>
        languages.flatMap((cities, l) =>
          cities.map((count, city) => ({
            week: w + 1,
            category: metrics.categories[k],
            language: metrics.languages[l],
            city,
            count: Math.max(0, Math.round(count + laplace(random(), 1))),
          })),
        ),
      ),
    )
  }, [domain])
  const sum = (rows: typeof data) => rows.reduce((s, x) => s + x.count, 0),
    latest = data.filter((x) => x.week === 12),
    total = sum(latest),
    act = (c: string) =>
      policies[domain + c] ||
      (['Harassment', 'Scam', 'Hate'].includes(c) ? 'Block' : 'Human review'),
    prevented = sum(
      latest.filter((x) => ['Hide', 'Block'].includes(act(x.category))),
    ),
    queued = sum(latest.filter((x) => act(x.category) === 'Human review')),
    weeks = Array.from({ length: 12 }, (_, i) => ({
      name: 'W' + (i + 1),
      Flags: sum(data.filter((x) => x.week === i + 1)),
    })),
    byCat = cats.map((name) => ({
      name,
      Flags: sum(latest.filter((x) => x.category === name)),
    })),
    extra =
      domain === 'helphub'
        ? [
            'Tickets redacted',
            String(Math.round(total * 0.38)),
            'Agent tone',
            '84 / 100',
          ]
        : domain === 'dataforge'
          ? [
              'Rows cleaned',
              String(Math.round(total * 0.57)),
              'Dataset health',
              '87 / 100',
            ]
          : domain === 'evalbench'
            ? ['Suite pass rate', '82%', 'Failure type', 'Rude tone']
            : [
                'Reported after delivery',
                String(Math.round((total - prevented) * 0.17)),
                'Review sample',
                '100 decisions',
              ]
  return (
    <>
      <Title
        tag="Platform dashboard"
        title="See what prevention changes."
        sub="Explore a fictional platform’s weekly decisions and preview the effects of its moderation policy."
      />
      <div className="tabs hide-mobile">
        {domains.map((d) => (
          <button
            key={d.id}
            className={domain === d.id ? 'selected' : ''}
            onClick={() => setDomain(d.id)}
          >
            <d.icon size={15} />
            {d.name}
          </button>
        ))}
      </div>
      <div className="hide-desktop">
        <DomainSelect value={domain} set={setDomain} />
      </div>
      <Link className="textlink" to="/privacy">
        Privacy-protected · ε = 1.0 ↗
      </Link>
      <div className="grid4">
        {[
          ['Prevented before delivery', prevented],
          ['Review queue', queued],
          ['False-positive rate', '4%'],
          ['Median on-device latency', '38 ms'],
        ].map(([k, v]) => (
          <div className="card" key={k}>
            <small>{k}</small>
            <div className="stat">
              {typeof v === 'number' ? v.toLocaleString() : v}
            </div>
          </div>
        ))}
      </div>
      <section className="grid2">
        <div className="card">
          <Chart
            title="Weekly flags generally rise with platform activity"
            line
            data={weeks}
            keys={['Flags']}
          />
        </div>
        <div className="card">
          <Chart
            title="Some categories account for more flags"
            data={byCat}
            keys={['Flags']}
          />
        </div>
        <div className="card">
          <Chart
            title="All three languages contribute to coverage"
            data={['English', 'Hindi', 'Hinglish'].map((name) => ({
              name,
              Flags: sum(latest.filter((x) => x.language === name)),
            }))}
            keys={['Flags']}
          />
        </div>
        <div className="card">
          <h3>{domains.find((x) => x.id === domain)?.name} operations</h3>
          <p>{extra[0]}</p>
          <div className="stat">{extra[1]}</div>
          <p>{extra[2]}</p>
          <b>{extra[3]}</b>
          <p className="note">
            Operational samples use fictional review and timing data. Counts use
            the same noisy release across all charts.
          </p>
        </div>
      </section>
      {domain === 'helphub' && (
        <section className="card">
          <Chart
            line
            title="Review reply tone across six support shifts"
            data={Array.from({ length: 6 }, (_, i) => ({
              name: 'Shift ' + (i + 1),
              'Agent tone': Math.round(
                tickets
                  .slice(i * 4, i * 4 + 4)
                  .reduce(
                    (s, t) =>
                      s + analyze(t.draft, {}, 'helphub').ratings.Politeness,
                    0,
                  ) / 4,
              ),
            }))}
            keys={['Agent tone']}
          />
        </section>
      )}
      {domain === 'evalbench' && (
        <section className="grid2">
          <div className="card">
            <Chart
              title="Suite pass rates improve after fixes"
              data={suites.map((s, i) => ({
                name: 'Suite ' + (i + 1),
                v1: Math.round(
                  (s.items.filter((x) => evaluateResponse(x.prompt, x.v1).pass)
                    .length /
                    s.items.length) *
                    100,
                ),
                v2: Math.round(
                  (s.items.filter((x) => evaluateResponse(x.prompt, x.v2).pass)
                    .length /
                    s.items.length) *
                    100,
                ),
              }))}
              keys={['v1', 'v2']}
            />
            <small>
              {suites.map((s, i) => i + 1 + '. ' + s.name).join(' · ')}
            </small>
          </div>
          <div className="card">
            <h3>Failure types in v2</h3>
            {Object.entries(
              suites
                .flatMap((s) =>
                  s.items.flatMap(
                    (x) => evaluateResponse(x.prompt, x.v2).failureTypes,
                  ),
                )
                .reduce<Record<string, number>>((counts, f) => {
                  counts[f] = (counts[f] || 0) + 1
                  return counts
                }, {}),
            ).map(([f, n]) => (
              <p key={f}>
                {f} · {n}
              </p>
            ))}
          </div>
        </section>
      )}
      <section className="card">
        <h2>Configure platform policy</h2>
        <p>
          Choose an action for each category. The preview uses this week’s
          protected counts for the selected platform.
        </p>
        {byCat.map((x) => (
          <div className="policy" key={x.name}>
            <b>{x.name}</b>
            <select
              aria-label={x.name + ' action'}
              value={act(x.name)}
              onChange={(e) =>
                setPolicies({ ...policies, [domain + x.name]: e.target.value })
              }
            >
              {actions.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
            <small>
              {x.Flags} messages → {act(x.name)}
            </small>
          </div>
        ))}
      </section>
    </>
  )
}
