export interface WorkedSolution {
  problem: string
  idea: string
  steps?: string[]
  pseudocode?: string
  proof: string[]
  complexity?: string
  example?: string
  references?: { label: string; url: string }[]
}
