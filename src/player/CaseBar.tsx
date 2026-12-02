import { createContext, useContext } from 'react'
import type { Difficulty } from '../course/types'
export interface CaseContextValue {
  id: string
  difficulty: Difficulty
  descriptions: Record<Difficulty, string>
  lecture: number
}
export const CaseContext = createContext<CaseContextValue | null>(null)

export function CaseBar() {
  const current = useContext(CaseContext)
  if (!current) return null
  return (
    <div className="case-bar">
      <nav aria-label="Example cases" className="case-tabs">
        {(['simple', 'challenge'] as const).map((mode) => (
          <a
            key={mode}
            aria-current={mode === current.difficulty ? 'page' : undefined}
            href={'#/examples/' + current.id + '?case=' + mode}
          >
            {mode === 'simple' ? 'Simple case' : 'Challenge case'}
          </a>
        ))}
      </nav>
      <p>{current.descriptions[current.difficulty]}</p>
    </div>
  )
}
