import type { Exercise } from '../app/catalog'
import { exercises, groups } from '../app/catalog'
import { ExerciseLinks } from '../app/Exercises'
import { exerciseHref } from '../app/practice'
import { Icon } from '../app/Artwork'
import { planar } from './planar'
import { location } from './location'
import { spatial } from './spatial'
import { FlipFigure } from './FlipFigure'
import { RepresentativeFigure, StripFigure, TrapezoidScanFigure } from './ProofFigures'
import { ReviewDiagram } from './ReviewDiagrams'
import './review.css'

const solutions = { ...planar, ...location, ...spatial }
const reviewSet = exercises.filter((e) => e.id.startsWith('Review '))
const customFigureNumbers = new Set([9, 14, 16, 25])

export default function ReviewPage({ item }: { item: Exercise }) {
  const number = Number(item.id.slice('Review '.length))
  const solution = solutions[number]
  const { problem, tldr, idea, steps, pseudocode, proof, complexity, example, examTips, references } =
    solution

  return (
    <main id="main" className="container review-page">
      <nav className="chapter-crumb" aria-label="Breadcrumb">
        <a href="#/exercises?set=review">Review exercises</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{item.id}</span>
      </nav>
      <header className="review-heading">
        <p className="course-kicker">
          {item.id} · {groups[item.group]}
        </p>
        <h1>{item.title}</h1>
      </header>
      <article className="review-reading" aria-label={item.id + ' problem and solution'}>
        <section className="review-prompt">
          <h2>Problem</h2>
          <p>{problem}</p>
        </section>
        <details className="review-disclosure">
          <summary>
            Hint <Icon name="chevron" size={18} />
          </summary>
          <div className="review-content">
            <p>{item.hint}</p>
          </div>
        </details>
        <details className="review-disclosure review-solution">
          <summary>
            Worked solution <Icon name="chevron" size={18} />
          </summary>
          <div className="review-content">
            {tldr && (
              <div className="review-tldr">
                <strong>Big picture</strong>
                <p>{tldr}</p>
              </div>
            )}
            <p className="review-idea">{idea}</p>
            {!customFigureNumbers.has(number) && <ReviewDiagram number={number} />}
            {steps && (
              <section>
                <h3>Step-by-step</h3>
                <ol className="review-steps">
                  {steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </section>
            )}
            {example && (
              <section>
                <h3>Concrete walkthrough</h3>
                <p>{example}</p>
                {number === 9 && <StripFigure />}
                {number === 16 && <FlipFigure />}
                {number === 25 && <RepresentativeFigure />}
              </section>
            )}
            <section>
              <h3>Why it works</h3>
              {number === 14 && <TrapezoidScanFigure />}
              {proof.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
            {complexity && (
              <section className="review-complexity">
                <h3>Complexity</h3>
                <p>{complexity}</p>
              </section>
            )}
            {examTips && examTips.length > 0 && (
              <section className="review-tips">
                <h3>Exam takeaways &amp; common traps</h3>
                <ul>
                  {examTips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </section>
            )}
            {pseudocode && (
              <section>
                <h3>Pseudocode</h3>
                <pre tabIndex={0} aria-label="Pseudocode">
                  <code>{pseudocode}</code>
                </pre>
              </section>
            )}
            {references && (
              <section>
                <h3>Further reading</h3>
                <ul>
                  {references.map((r) => (
                    <li key={r.url}>
                      <a href={r.url}>{r.label}</a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </details>
        <ExerciseLinks item={item} />
        <nav className="lecture-pager" aria-label="Other review exercises">
          {[-1, 1].map((offset) => {
            const other = reviewSet[number - 1 + offset]
            return (
              other && (
                <a key={other.id} rel={offset < 0 ? 'prev' : 'next'} href={exerciseHref(other.id)}>
                  <small>
                    {offset < 0 ? 'Previous' : 'Next'} · {other.id}
                  </small>
                  {other.title}
                </a>
              )
            )
          })}
        </nav>
      </article>
    </main>
  )
}
