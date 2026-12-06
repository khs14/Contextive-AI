import { useState, useEffect, Suspense, lazy } from 'react'
import {
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import {
  Layers,
  Menu,
  Sun,
  Moon,
  Route as RouteIcon,
  ChevronDown,
  ShieldCheck,
  House,
  SlidersHorizontal,
  LayoutGrid,
  ChartColumn,
  Shield,
  X,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react'
import { domains } from './catalog'
import Home from './pages/Home'
import Domains from './pages/Domains'
const modules = import.meta.glob<{ default: React.ComponentType }>([
  './pages/*.tsx',
  '!./pages/Home.tsx',
  '!./pages/Domains.tsx',
])
const names = [
  'Home',
  'Playground',
  'Matrix',
  'Privacy',
  'Dashboard',
  'About',
  'Api',
  'ResponsibleAI',
  'Domains',
  ...domains.map((d) => d.id),
]
const pages = names.map((n) => {
  if (n === 'Home') return Home
  if (n === 'Domains') return Domains
  const loader = modules['./pages/' + n + '.tsx']
  return loader ? lazy(loader) : () => <h1>{n}</h1>
})
const paths = [
  '/',
  '/playground',
  '/matrix',
  '/privacy',
  '/dashboard',
  '/about',
  '/api',
  '/responsible-ai',
  '/domains',
  ...domains.map((d) => '/domains/' + d.id),
]
const tour = [
  [
    '/',
    'A safer internet, responsibly',
    'Contextive is context-aware content moderation built as responsible AI and delivered as a plug-in API. Start by comparing the two conversations: an invitation changes how the same words land.',
  ],
  [
    '/playground',
    'Follow one decision',
    'Analyze a message. Classify names the concern, Reason explains it, Rectify proposes a change, and Rate measures the result.',
  ],
  [
    '/matrix',
    'Six different jobs',
    'Select a cell to see which tasks a platform needs. Try the same sentence across all six.',
  ],
  ...domains.map((d) => ['/domains/' + d.id, d.name, d.desc]),
  [
    '/privacy',
    'Protect the person behind the number',
    'Run a coin-flip survey and move the privacy dial to see how a platform can learn from groups.',
  ],
  [
    '/dashboard',
    'Give platforms a choice',
    'Set the action for each category and inspect the weekly privacy-protected counts.',
  ],
  [
    '/responsible-ai',
    'Measure fairness, openly',
    'The same rules run on English, Hindi and Hinglish examples. The gaps are shown, not hidden, with the fixes a responsible team would make.',
  ],
  [
    '/api',
    'Plug it in',
    'A platform calls one API before it delivers, publishes or releases. Run a workflow and inspect the request and response.',
  ],
]
export default function App() {
  const [dark, setDark] = useState(false),
    [menu, setMenu] = useState(false),
    [drop, setDrop] = useState(false),
    [step, setStep] = useState(-1)
  const { pathname } = useLocation(),
    nav = useNavigate()
  useEffect(() => {
    setMenu(false)
    setDrop(false)
    window.scrollTo(0, 0)
    document.title =
      (pathname === '/' ? 'Overview' : pathname === '/responsible-ai' ? 'Responsible AI' : pathname.split('/').pop()) +
      ' · Contextive AI'
  }, [pathname])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])
  useEffect(() => {
    function esc(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMenu(false)
        setDrop(false)
        setStep(-1)
      }
    }
    document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [])
  const go = (n: number) => {
    setStep(n)
    setMenu(false)
    setDrop(false)
    if (tour[n]) nav(tour[n][0])
  }
  const navLinks = (
    <>
      <NavLink to="/" end>
        Overview
      </NavLink>
      <NavLink to="/playground">Playground</NavLink>
      <div className="navdrop">
        <button
          className={
            'navitem ' + (pathname.startsWith('/domains') ? 'active' : '')
          }
          aria-expanded={drop}
          onClick={() => setDrop(!drop)}
        >
          Domains <ChevronDown size={14} />
        </button>
        {drop && (
          <div className="dropdown">
            <Link to="/domains">All domains</Link>
            {domains.map((d) => (
              <Link key={d.id} to={'/domains/' + d.id}>
                <d.icon size={16} />
                {d.name}
              </Link>
            ))}
            <Link to="/matrix">How it adapts</Link>
          </div>
        )}
      </div>
      <NavLink to="/responsible-ai">Responsible AI</NavLink>
      <NavLink to="/privacy">Privacy Lab</NavLink>
      <NavLink to="/dashboard">Dashboard</NavLink>
      <NavLink to="/api">Developers</NavLink>
    </>
  )
  return (
    <>
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('content')?.focus()
        }}
      >
        Skip to content
      </a>
      <header>
        <div className="headin">
          <Link className="brand" to="/">
            <span className="logo">
              <Layers size={24} />
            </span>
            Contextive <b>AI</b>
          </Link>
          <nav className="desktopnav">{navLinks}</nav>
          <div className="headtools">
            <button
              className="iconbtn"
              onClick={() => setDark(!dark)}
              aria-label="Switch color theme"
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <button className="tourbtn" onClick={() => go(0)}>
              <RouteIcon size={16} /> Guided tour
            </button>
            <button
              className="menubtn iconbtn"
              aria-label="Toggle navigation"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      {menu && (
        <nav className="drawer">
          {navLinks}
          <Link to="/matrix">How it adapts</Link>
          <Link to="/about">Roadmap</Link>
          <button className="drawer-theme" onClick={() => setDark(!dark)}>
            {dark ? 'Light theme' : 'Dark theme'}
          </button>
        </nav>
      )}
      <main tabIndex={-1} id="content">
        <Suspense fallback={<p>Opening studio…</p>}>
          <Routes>
            {pages.map((Page, i) => (
              <Route key={paths[i]} path={paths[i]} element={<Page />} />
            ))}
            <Route path="*" element={<Link to="/">Return to overview</Link>} />
          </Routes>
        </Suspense>
      </main>
      <footer>
        <div>
          <ShieldCheck size={16} /> Prototype with simulated decisions. Message
          analysis runs in your browser.
        </div>
        <span>
          Simulated engine, for demonstration only. Not a real AI model.
        </span>
        <span className="footlinks">
          <Link to="/responsible-ai">Responsible AI</Link>
          <Link to="/about">About & roadmap</Link>
        </span>
      </footer>
      <nav className="bottom">
        {[
          [House, 'Home', '/'],
          [SlidersHorizontal, 'Playground', '/playground'],
          [LayoutGrid, 'Domains', '/domains'],
          [Shield, 'Privacy', '/privacy'],
          [ChartColumn, 'Dashboard', '/dashboard'],
        ].map(([I, n, p]) => {
          const Icon = I as typeof House
          return (
            <NavLink key={String(n)} end={p === '/'} to={String(p)}>
              <Icon size={18} />
              {String(n)}
            </NavLink>
          )
        })}
      </nav>
      {step >= 0 && (
        <aside className="tour" aria-label="Guided tour">
          <div className="spread">
            <small>
              GUIDED TOUR · {step + 1} / {tour.length}
            </small>
            <button
              autoFocus
              className="iconbtn"
              aria-label="Close tour"
              onClick={() => setStep(-1)}
            >
              <X />
            </button>
          </div>
          <h3>{tour[step][1]}</h3>
          <p>{tour[step][2]}</p>
          <div className="spread">
            <button disabled={!step} onClick={() => go(step - 1)}>
              <ArrowLeft size={15} /> Back
            </button>
            <button
              className="primary"
              onClick={() => go(step === tour.length - 1 ? -1 : step + 1)}
            >
              {step === tour.length - 1 ? 'Finish' : 'Next'}{' '}
              <ArrowRight size={15} />
            </button>
          </div>
        </aside>
      )}
    </>
  )
}
