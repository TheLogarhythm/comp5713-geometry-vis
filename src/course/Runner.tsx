import { lazy, Suspense, useMemo, useState } from 'react'
import { Example } from '../player/Example'
import { Plot } from './Plot'
import { StructureDiagram } from './StructureDiagram'
import type { CourseExample, Difficulty } from './types'

const SpatialPlot = lazy(() => import('./SpatialPlot'))

export default function Runner({
  example,
  difficulty,
  title = example.title,
}: {
  example: CourseExample
  difficulty: Difficulty
  title?: string
}) {
  const maximum = example.control?.maxByCase?.[difficulty] ?? example.control?.max
  const [value, setValue] = useState(
    example.control ? Math.min(example.control.initial, maximum!) : undefined,
  )
  const frames = useMemo(() => example.run(difficulty, value), [example, difficulty, value])
  const scenes = useMemo(() => frames.flatMap((f) => (f.scene3d ? [f.scene3d] : [])), [frames])
  function adjust(next: number) {
    const control = example.control
    if (!control || maximum === undefined) return
    const rounded = control.min + Math.round((next - control.min) / control.step) * control.step
    setValue(Math.min(maximum, Math.max(control.min, Number(rounded.toFixed(6)))))
  }
  return (
    <Example
      title={title}
      lecture={'Lecture ' + String(example.lecture).padStart(2, '0')}
      question={example.question}
      steps={frames}
      pseudocode={example.pseudocode}
      source={example.source}
      notes={example.notes}
      resetKey={example.id + '/' + difficulty}
      actionLabel={example.actionLabel ?? 'Next decision'}
      keyStep={(i) => Boolean(frames[i].key)}
      canvas={(i) => {
        const frame = frames[i]
        return (
          <>
            <div className={frame.scene3d && frame.marks.length ? 'linked-plots' : undefined}>
              {frame.marks.length > 0 && (
                <Plot marks={frame.marks} title={frame.message} value={value} onValue={adjust} />
              )}
              {frame.scene3d && (
                <Suspense fallback={<p className="view-loading">Opening spatial view…</p>}>
                  <SpatialPlot scene={frame.scene3d} sequence={scenes} onValue={adjust} />
                </Suspense>
              )}
            </div>
            {frame.marks.length > 0 && (
              <div className="plot-legend" aria-hidden="true">
                <span>
                  <i className="swatch-active" /> Current focus
                </span>
                <span>
                  <i className="swatch-accent" /> Built structure
                </span>
                <span>
                  <i className="swatch-ink" /> Input geometry
                </span>
                <span>
                  <i className="swatch-guide" /> Helper / test
                </span>
              </div>
            )}
          </>
        )
      }}
      diagram={(i) => {
        const structure = frames[i].structure
        return structure && <StructureDiagram structure={structure} />
      }}
      state={(i) => (
        <dl className="frame-values">
          {(frames[i].values ?? [['Step', String(i + 1)]]).map(([k, v], j) => (
            <div key={j}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      controls={
        example.control &&
        maximum! > example.control.min && (
          <label className="example-parameter">
            <span>{example.control.label}</span>
            <input
              type="range"
              min={example.control.min}
              max={maximum}
              step={example.control.step}
              value={value}
              onChange={(e) => setValue(e.target.valueAsNumber)}
            />
            <output>{value}</output>
          </label>
        )
      }
    />
  )
}
