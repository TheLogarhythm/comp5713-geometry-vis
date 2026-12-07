export interface WorkedSolution {
  problem: string
  tldr?: string
  idea: string
  steps?: string[]
  pseudocode?: string
  proof: string[]
  complexity?: string
  example?: string
  examTips?: string[]
  references?: { label: string; url: string }[]
}
