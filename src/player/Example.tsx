import { useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react'
import { useContext } from 'react'
import { CaseBar, CaseContext } from './CaseBar'
import './example.css'

interface TraceStep {
  line: number
  message: string
}
interface ExampleProps {
  title: string
  lecture: string
  question: string
  steps: TraceStep[]
  pseudocode: string[]
  source: string
  canvas: (index: number) => ReactNode
  diagram?: (index: number) => ReactNode
  controls?: ReactNode
  state?: (index: number) => ReactNode
  notes: { title: string; body: string }[]
  resetKey: string
  initialStep?: number
  actionLabel?: string
  keyStep?: (index: number) => boolean
}

function TransportIcon({ name }: { name: 'play' | 'pause' | 'previous' | 'next' }) {
  return (
    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none">
      {name === 'play' && (
        <path
          d="M7 4.9a.7.7 0 0 1 1.1-.6l11 7.1a.75.75 0 0 1 0 1.2l-11 7.1A.7.7 0 0 1 7 19z"
          fill="currentColor"
        />
      )}
      {name === 'pause' && (
        <path d="M7 5v14m10-14v14" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      )}
      {(name === 'next' || name === 'previous') && (
        <g
          transform={name === 'previous' ? 'translate(24 0) scale(-1 1)' : undefined}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6.5 5.5 7 6.5-7 6.5M17.5 5.5v13" />
        </g>
      )}
    </svg>
  )
}

function highlight(line: string) {
  const chunks = line.split(
    /(\/\/.*$|'[^']*'|"[^"]*"|\b(?:export|import|from|function|type|interface|const|let|for|of|if|else|return|while|break|as|boolean|number|string|void|true|false|undefined|new|in|require)\b|\b\d+(?:\.\d+)?\b)/g,
  )
  return chunks.map((part, i) => {
    if (i % 2 === 0) return part
    const kind = part.startsWith('//')
      ? 'comment'
      : /^['"]/.test(part)
        ? 'literal'
        : /^\d/.test(part)
          ? 'number'
          : 'keyword'
    return (
      <span key={i} className={'example-token-' + kind}>
        {part}
      </span>
    )
  })
}

function CodePanel({
  pseudocode,
  line,
  source,
}: {
  pseudocode: string[]
  line: number
  source: string
}) {
  const [mode, setMode] = useState<'pseudo' | 'ts'>('pseudo')
  const [copyState, setCopyState] = useState('')
  const id = useId()
  const block = useRef<HTMLElement>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  useEffect(() => {
    if (!copyState) return
    const timeout = window.setTimeout(() => setCopyState(''), 2200)
    return () => window.clearTimeout(timeout)
  }, [copyState])

  async function copy() {
    try {
      await navigator.clipboard.writeText(source)
      setCopyState('Copied')
    } catch {
      const selection = window.getSelection()
      if (!selection || !block.current) {
        setCopyState('Select source to copy')
        return
      }
      const range = document.createRange()
      range.selectNodeContents(block.current)
      selection.removeAllRanges()
      selection.addRange(range)
      setCopyState(document.execCommand('copy') ? 'Copied' : 'Source selected')
    }
  }
  function chooseTab(event: KeyboardEvent<HTMLButtonElement>) {
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? 1
          : event.key === 'ArrowLeft' || event.key === 'ArrowRight'
            ? mode === 'pseudo'
              ? 1
              : 0
            : -1
    if (next < 0) return
    event.preventDefault()
    setMode(next === 0 ? 'pseudo' : 'ts')
    tabs.current[next]?.focus()
  }
  return (
    <section className="example-code-card" aria-label="Algorithm code">
      <div className="example-code-bar">
        <div className="example-tabs" role="tablist" aria-label="Code language">
          {(['pseudo', 'ts'] as const).map((key, i) => (
            <button
              type="button"
              key={key}
              id={id + '-tab-' + key}
              ref={(el) => {
                tabs.current[i] = el
              }}
              role="tab"
              aria-controls={id + '-panel'}
              aria-selected={mode === key}
              tabIndex={mode === key ? 0 : -1}
              onKeyDown={chooseTab}
              onClick={() => setMode(key)}
            >
              {key === 'pseudo' ? 'Pseudocode' : 'TypeScript'}
            </button>
          ))}
        </div>
        {mode === 'ts' && (
          <button
            type="button"
            className="example-copy"
            onClick={copy}
            aria-label="Copy TypeScript source"
          >
            {copyState || 'Copy'}
          </button>
        )}
      </div>
      <div role="tabpanel" id={id + '-panel'} aria-labelledby={id + '-tab-' + mode}>
        {mode === 'pseudo' ? (
          <ol className="example-pseudo">
            {pseudocode.map((text, i) => (
              <li
                key={i}
                className={i === line ? 'example-active-line' : undefined}
                aria-current={i === line ? 'step' : undefined}
              >
                <span aria-hidden="true" className="example-line-number">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <code>{highlight(text)}</code>
              </li>
            ))}
          </ol>
        ) : (
          <pre tabIndex={0} className="example-real-code">
            <code ref={block}>
              {source
                .trimEnd()
                .split('\n')
                .map((text, i, lines) => (
                  <span key={i}>
                    {highlight(text)}
                    {i < lines.length - 1 ? '\n' : ''}
                  </span>
                ))}
            </code>
          </pre>
        )}
      </div>
    </section>
  )
}

export function Example({
  title,
  lecture,
  question,
  steps,
  pseudocode,
  source,
  canvas,
  diagram,
  controls,
  state,
  notes,
  resetKey,
  initialStep = 0,
  actionLabel,
  keyStep,
}: ExampleProps) {
  const context = useContext(CaseContext)
  const last = Math.max(0, steps.length - 1)
  const clamp = (n: number) => Math.max(0, Math.min(last, n))
  const [transport, setTransport] = useState(() => ({
    trace: steps,
    key: resetKey,
    index: clamp(initialStep),
    playing: false,
  }))
  const [speed, setSpeed] = useState(1)
  // Reset the playback position without remounting a diagram being dragged.
  const changed = transport.key !== resetKey || transport.trace !== steps
  const index = clamp(changed && transport.key !== resetKey ? initialStep : transport.index)
  const playing = !changed && transport.playing
  if (changed) setTransport({ key: resetKey, trace: steps, index, playing: false })

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      setTransport((old) => {
        const next = Math.min(old.index + 1, last)
        return { ...old, index: next, playing: next < last }
      })
    }, 1250 / speed)
    return () => window.clearTimeout(timer)
  }, [playing, index, last, speed])
  function seek(to: number) {
    setTransport((old) => ({ ...old, index: clamp(to), playing: false }))
  }
  function toggle() {
    setTransport((old) => ({
      ...old,
      index: old.index >= last ? 0 : old.index,
      playing: !old.playing,
    }))
  }
  const step = steps[index]
  const nextKey = keyStep ? steps.findIndex((_, i) => i > index && keyStep(i)) : -1
  return (
    <article className="example-page">
      <nav className="example-crumb" aria-label="Breadcrumb">
        <a href="#/">Course map</a>
        <span aria-hidden="true">/</span>
        {context && (
          <>
            <a href={'#/lectures/' + String(context.lecture).padStart(2, '0')}>
              Lecture {String(context.lecture).padStart(2, '0')}
            </a>
            <span aria-hidden="true">/</span>
          </>
        )}
        <span aria-current="page">{title}</span>
      </nav>
      <header className="example-heading">
        <p>{lecture}</p>
        <h1>{title}</h1>
        <div>{question}</div>
      </header>
      <CaseBar />
      <div className="example-columns">
        <div className="example-workbench">
          {step && <div className="example-stage">{canvas(index)}</div>}
          {step && (
            <div className="example-playback">
              <div className="example-time-row">
                <span>
                  Step <strong>{index + 1}</strong> of {steps.length}
                </span>
                <input
                  aria-label="Timeline"
                  type="range"
                  min="0"
                  max={last}
                  step="1"
                  value={index}
                  aria-valuetext={`Step ${index + 1} of ${steps.length}`}
                  disabled={last === 0}
                  style={{ '--progress': (last ? (index / last) * 100 : 0) + '%' } as CSSProperties}
                  onChange={(e) => seek(Number(e.target.value))}
                />
              </div>
              <p
                className="example-message"
                aria-live={playing ? 'off' : 'polite'}
                aria-atomic="true"
              >
                {step.message}
              </p>
              <div className="example-transport">
                <button
                  type="button"
                  className="example-step-btn"
                  aria-label="Previous step"
                  title="Previous step"
                  disabled={index === 0}
                  onClick={() => seek(index - 1)}
                >
                  <TransportIcon name="previous" />
                </button>
                <button
                  type="button"
                  className="example-play-btn"
                  aria-label={playing ? 'Pause' : 'Play'}
                  disabled={last === 0}
                  onClick={toggle}
                >
                  <TransportIcon name={playing ? 'pause' : 'play'} />
                  {playing ? 'Pause' : 'Play'}
                </button>
                <button
                  type="button"
                  className="example-step-btn"
                  aria-label="Next step"
                  title="Next step"
                  disabled={index === last}
                  onClick={() => seek(index + 1)}
                >
                  <TransportIcon name="next" />
                </button>
                {actionLabel && (
                  <button
                    className="key-step"
                    type="button"
                    disabled={nextKey < 0}
                    onClick={() => seek(nextKey)}
                  >
                    {actionLabel}
                  </button>
                )}
                <label className="example-speed">
                  Speed{' '}
                  <select
                    aria-label="Playback speed"
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                  >
                    <option value="0.5">0.5×</option>
                    <option value="1">1×</option>
                    <option value="2">2×</option>
                  </select>
                </label>
              </div>
            </div>
          )}
          {controls && <div className="example-inputs">{controls}</div>}
          {step && diagram?.(index)}
        </div>
        <aside className="example-side" aria-label="Algorithm and current state">
          <CodePanel line={step?.line ?? -1} pseudocode={pseudocode} source={source} />
          {state && step && (
            <section className="example-state">
              <h2>Current state</h2>
              {state(index)}
            </section>
          )}
        </aside>
      </div>
      <section className="example-notes" aria-label="Learning notes">
        {notes.map((note) => (
          <div key={note.title}>
            <h2>{note.title}</h2>
            <p>{note.body}</p>
          </div>
        ))}
      </section>
    </article>
  )
}
