import { RealWorldCases } from '../RealWorldCases'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Shield, Grid2X2 } from 'lucide-react'
import { domains } from '../catalog'
import { Title } from '../ui'
export function DomainCards() {
  return (
    <div className="domains">
      {domains.map((d) => (
        <Link className="card domaincard" key={d.id} to={'/domains/' + d.id}>
          <div className="spread">
            <span className={'icon ' + d.color}>
              <d.icon size={21} />
            </span>
            <span className="chip">{d.task}</span>
          </div>
          <h3>{d.name}</h3>
          <small>{d.area}</small>
          <p>{d.desc}</p>
          <span className="textlink">
            Try it <ArrowUpRight size={15} />
          </span>
        </Link>
      ))}
    </div>
  )
}
export function MoreCards() {
  return (
    <div className="grid2 blockgap">
      {[
        [
          Shield,
          'Privacy Lab',
          'Explore how group statistics can protect individuals.',
          '/privacy',
        ],
        [
          Grid2X2,
          'How it adapts',
          'Compare four tasks across all six domains.',
          '/matrix',
        ],
      ].map(([I, title, desc, path]) => {
        const Icon = I as typeof Shield
        return (
          <Link className="card" key={String(path)} to={String(path)}>
            <span className="icon">
              <Icon />
            </span>
            <h3>{String(title)}</h3>
            <p>{String(desc)}</p>
            <span className="textlink">
              Explore <ArrowUpRight size={15} />
            </span>
          </Link>
        )
      })}
    </div>
  )
}
export default function Domains() {
  return (
    <>
      <Title
        tag="Domain library"
        title="Six domains, one engine."
        sub="Choose a fictional platform to try its decisions, controls, and human review tools."
      />
      <DomainCards />
      <MoreCards />
      <RealWorldCases />
    </>
  )
}
