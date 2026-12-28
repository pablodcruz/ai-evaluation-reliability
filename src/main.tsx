import notices from '../THIRD-PARTY-NOTICES.txt?raw'
import { render, Component, type ComponentChildren } from 'preact'
import { useEffect, useState } from 'preact/hooks'
import {
  BookOpen,
  ChartNoAxesCombined,
  CircleHelp,
  Settings2,
  Check,
  Menu,
  ArrowRight,
  ArrowLeft,
  Clock3,
  RotateCcw,
  ChevronDown,
  HardDrive,
  NotebookText,
  ArrowUpRight,
} from 'lucide-preact'
import { modules } from './modules'
import { Provider, useSession } from './platform/session'
import { Sandbox } from './modules/Sandbox'
import { FlaskConical } from 'lucide-preact'
import { Dashboard } from './modules/Dashboard'
import { Dialog, Notice, repo } from './ui/common'
import { Glossary } from './ui/Glossary'
import { Sculpture } from './ui/Sculpture'
import './style.css'

import { labLink, routeInfo } from './content'
import { Workshops } from './modules/Workshops'
const path = () => location.hash
const two = (n: number) => String(n).padStart(2, '0')
function MenuList({ current, close }: { current: number; close?: () => void }) {
  const { completed, issue } = useSession()
  const { workshop } = routeInfo(location.hash)
  return (
    <>
      <div class="sidebar-top">
        <div class="spread">
          <b>Learning path</b>
          <span class="mono">
            {completed.length}/{modules.length}
          </span>
        </div>
        <progress aria-label="Modules completed" value={completed.length} max={modules.length} />
      </div>
      <nav class="lessons" aria-label="Learning path">
        {modules.map(({ name, icon: Icon }, i) => (
          <a
            aria-current={current === i + 1 ? 'page' : undefined}
            onClick={close}
            href={labLink(i + 1, workshop)}
            key={name}
          >
            <Icon />
            <span>{name}</span>
            {completed.includes(i + 1) ? (
              <span class="ok inline" role="img" aria-label="completed">
                <Check size={16} />
              </span>
            ) : null}
          </a>
        ))}
      </nav>
      <div class="side-end">
        <a href={workshop ? '#/workshops?workshop=' + workshop.id : '#/workshops'} onClick={close}>
          <NotebookText />
          Workshop guide
          <ArrowUpRight size={16} />
        </a>
        <div class="small inline">
          <HardDrive />
          {issue ? 'In memory only' : 'Progress saved locally'}
        </div>
      </div>
    </>
  )
}
class Guard extends Component<{ children: ComponentChildren }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <Notice tone="bad">
        This exercise could not be evaluated. No new verdict is available. Reload or try resetting
        local progress in Settings.
      </Notice>
    ) : (
      this.props.children
    )
  }
}
function App() {
  const [hash, setRoute] = useState(path),
    [modal, setModal] = useState('')
  const { revision, reset, completed, issue, runs } = useSession()
  const { route, n, workshop, previous, next, at } = routeInfo(hash)
  const link = (num: number) => labLink(num, workshop)
  const m = modules[n - 1],
    Lab = m?.component
  useEffect(() => {
    const update = () => {
      setRoute(path())
      setModal('')
      requestAnimationFrame(() => {
        document.getElementById('main')?.focus({ preventScroll: true })
        window.scrollTo(0, 0)
      })
    }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  useEffect(() => {
    document.title =
      (m?.title ||
        (
          { dashboard: 'Dashboard', workshops: 'Workshop guide', sandbox: 'Sandbox' } as Record<
            string,
            string
          >
        )[route] ||
        'Unknown exercise') + ' · AI Evaluation & Reliability Lab'
  }, [route])
  const close = () => setModal('')
  return (
    <>
      <a
        class="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        Skip to activity
      </a>
      <header class="masthead">
        <div class="mast-inner">
          <a class="brand" href="#/eval-1">
            <img src={import.meta.env.BASE_URL + 'mark.svg'} width="37" height="37" alt="" />
            Training Partner
          </a>
          <span class="product">AI Evaluation &amp; Reliability Lab</span>
          <div class="top-tools">
            <button class="icon" aria-label="Help" title="Help" onClick={() => setModal('Help')}>
              <CircleHelp />
            </button>
            <button
              class="icon"
              aria-label="Settings"
              title="Settings"
              onClick={() => setModal('Settings')}
            >
              <Settings2 />
            </button>
          </div>
          <nav class="topnav" aria-label="Workspace">
            <a href={link(n || 1)} aria-current={m ? 'page' : undefined}>
              <BookOpen />
              Learning lab
            </a>
            <a href="#/dashboard" aria-current={route === 'dashboard' ? 'page' : undefined}>
              <ChartNoAxesCombined />
              Dashboard
            </a>
            <a href="#/sandbox" aria-current={route === 'sandbox' ? 'page' : undefined}>
              <FlaskConical />
              Sandbox
            </a>
          </nav>
        </div>
      </header>
      <div class="shell">
        <aside>
          <MenuList current={n} />
        </aside>
        <div class="workspace">
          <button class="mobile-modules" onClick={() => setModal('Modules')}>
            <Menu />
            {m ? `${two(n)} · ${m.name}` : 'Learning path'}
            <ChevronDown />
          </button>
          <main id="main" tabIndex={-1}>
            {issue && <Notice tone="bad">{issue}</Notice>}
            <Guard key={route + revision}>
              {m ? (
                <>
                  {workshop && (
                    <div class="session-line">
                      <a class="inline" href={'#/workshops?workshop=' + workshop.id}>
                        <NotebookText size={17} /> {workshop.name} · {at + 1} of{' '}
                        {workshop.steps.length}
                      </a>
                      <a href={labLink(n)}>Leave session</a>
                    </div>
                  )}
                  <div class="intro">
                    <div class="intro-copy">
                      <div class="eyebrow inline">
                        Eval {two(n)}
                        <i />
                        <span class="inline">
                          <Clock3 size={14} />
                          {m.time} min
                        </span>
                      </div>
                      <h1>
                        {m.title}
                        <span>.</span>
                      </h1>
                      <p>{m.summary}</p>
                    </div>
                    <Sculpture variant={n} />
                  </div>
                  {workshop && (
                    <div class="session-task">
                      <strong>Group task · {workshop.steps[at].minutes} minutes</strong>
                      <p>{workshop.steps[at].task}</p>
                    </div>
                  )}
                  <div id="activity" tabIndex={-1}>
                    <Lab />
                  </div>
                  <div class="bottom-links">
                    {previous ? (
                      <a href={link(previous)}>
                        <ArrowLeft />
                        {modules[previous - 1].name}
                      </a>
                    ) : (
                      <span />
                    )}
                    {next ? (
                      <a href={link(next)}>
                        Next · {modules[next - 1].name}
                        <ArrowRight />
                      </a>
                    ) : workshop ? (
                      <a href={'#/workshops?workshop=' + workshop.id}>
                        Session debrief <ArrowRight />
                      </a>
                    ) : (
                      <a href="#/dashboard">
                        Review evidence <ArrowRight />
                      </a>
                    )}
                  </div>
                  {workshop && !next && (
                    <section class="panel stack">
                      <div class="eyebrow">Debrief · {workshop.debrief} min</div>
                      <h2>{workshop.question}</h2>
                      <p>Name the case, its consequence and the next test you would run.</p>
                    </section>
                  )}
                </>
              ) : route === 'workshops' ? (
                <Workshops plan={workshop} />
              ) : route === 'sandbox' ? (
                <Sandbox />
              ) : route === 'dashboard' ? (
                <Dashboard />
              ) : (
                <section class="panel stack">
                  <h1>Unknown exercise</h1>
                  <a class="link" href={link(1)}>
                    Open the learning lab
                  </a>
                </section>
              )}
            </Guard>
          </main>
        </div>
      </div>
      {modal && (
        <Dialog title={modal} close={close}>
          {modal === 'Modules' ? (
            <MenuList current={n} close={close} />
          ) : modal === 'Help' ? (
            <>
              <p>
                How do you know your AI system is working? Make a prediction, inspect the evidence,
                test a change and explain your decision.
              </p>
              <p>
                Each exercise saves your place in this browser. You can also{' '}
                <a class="link" href="#/workshops" onClick={close}>
                  choose a workshop
                </a>{' '}
                with a suggested timetable and discussion prompts.
              </p>
              <Glossary />
              <h3>Where the scores come from</h3>
              <p>
                Each activity names its evidence. Teaching fixtures are written examples. Recordings
                are stored outputs. Simulations follow published rules. Scores are calculated
                locally. No model is called.
              </p>
              <p>
                Use Tab to navigate, Enter or Space to select a control, and Escape to close this
                window. Open a case for the evidence behind its score.
              </p>
              <a
                class="link"
                href={repo + 'docs/methodology.md'}
                target="_blank"
                rel="noopener noreferrer"
              >
                Read the metric definitions <ArrowUpRight />
              </a>
            </>
          ) : modal === 'Settings' ? (
            <>
              <p>
                Progress is specific to this browser and site. Your last 50 runs are kept locally
                when storage is available.
              </p>
              <p>
                {completed.length} modules completed · {runs.length} saved runs
              </p>
              <a class="link" href="#/dashboard" onClick={close}>
                Open dashboard to export evidence
              </a>
              <details>
                <summary>
                  Evidence version and licences <ChevronDown />
                </summary>
                <p>SHA-256 fingerprint for the teaching data, catalogue and evaluators</p>
                <pre>{import.meta.env.LAB_FINGERPRINT}</pre>
                <pre>{notices}</pre>
              </details>
              <button class="secondary self" onClick={() => setModal('Reset progress?')}>
                <RotateCcw />
                Reset progress
              </button>
            </>
          ) : (
            <>
              <p>
                This removes all lab decisions, progress and saved runs in this browser. Files you
                downloaded will remain.
              </p>
              <div class="actions">
                <button class="secondary" onClick={close}>
                  Cancel
                </button>
                <button
                  class="primary"
                  onClick={() => {
                    close()
                    reset()
                  }}
                >
                  Reset all progress
                </button>
              </div>
            </>
          )}
        </Dialog>
      )}
    </>
  )
}
const root = document.getElementById('app')!
root.replaceChildren()
// Inline viewers (about:srcdoc) resolve relative links against the containing page.
// Keep lab routes on this document so navigation preserves the in-memory session.
if (location.protocol === 'about:') {
  root.addEventListener('click', (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey ||
      !(event.target instanceof Element)
    )
      return
    const route = event.target.closest('a[href^="#/"]')?.getAttribute('href')
    if (!route) return
    event.preventDefault()
    location.hash = route
  })
}
render(
  <Provider>
    <App />
  </Provider>,
  root,
)
