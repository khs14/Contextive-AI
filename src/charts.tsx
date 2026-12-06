import {
  ResponsiveContainer,
  BarChart,
  LineChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ReferenceArea,
} from 'recharts'
type Row = Record<string, number | string>
export function Chart({
  title,
  data,
  keys,
  line = false,
  range,
}: {
  title: string
  data: Row[]
  keys: string[]
  line?: boolean
  range?: [number, number]
}) {
  const Graph = line ? LineChart : BarChart
  return (
    <figure>
      <figcaption>
        <b>{title}</b>
      </figcaption>
      <div className="chart" role="img" aria-label={title}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <Graph
            data={data}
            margin={{ top: 15, left: -18, right: 12, bottom: 2 }}
          >
            <CartesianGrid stroke="var(--line)" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 10, fill: 'var(--muted)' }}
              minTickGap={14}
            />
            <YAxis tick={{ fontSize: 10, fill: 'var(--muted)' }} />
            <Tooltip
              contentStyle={{
                background: 'var(--card)',
                borderColor: 'var(--line)',
                color: 'var(--ink)',
              }}
            />
            {keys.length > 1 && <Legend />}
            {range && (
              <ReferenceArea
                x1={range[0]}
                x2={range[1]}
                fill="#9f86df"
                fillOpacity={0.15}
              />
            )}{' '}
            {keys.map((k, i) =>
              line ? (
                <Line
                  key={k}
                  type="monotone"
                  dataKey={k}
                  isAnimationActive={false}
                  stroke={['#8162d4', '#289281', '#c38536'][i % 3]}
                  strokeWidth={2.5}
                  dot={false}
                />
              ) : (
                <Bar
                  key={k}
                  dataKey={k}
                  isAnimationActive={false}
                  radius={[3, 3, 0, 0]}
                  fill={['#8062ce', '#72adab', '#c89855'][i % 3]}
                  fillOpacity={k === 'True count' ? 0.25 : 1}
                />
              ),
            )}
          </Graph>
        </ResponsiveContainer>
      </div>
    </figure>
  )
}
