export type Difficulty = 'simple' | 'challenge'
export type Tone = 'ink' | 'muted' | 'active' | 'accent' | 'soft'
export type Vec3 = [number, number, number]

export interface Mark {
  kind: 'point' | 'line' | 'path' | 'polygon' | 'circle' | 'rect' | 'text'
  x?: number
  y?: number
  x2?: number
  y2?: number
  r?: number
  w?: number
  h?: number
  points?: number[][]
  label?: string
  tone?: Tone
  dash?: boolean
  selectValue?: number
  drag?: { axis: 'x' | 'y'; unitsPerPixel: number }
}

export interface Scene3D {
  points: { position: Vec3; label?: string; tone?: Tone }[]
  edges?: { a: Vec3; b: Vec3; tone?: Tone }[]
  faces?: { vertices: Vec3[]; tone?: Tone; selectValue?: number }[]
  sphere?: { center: Vec3; radius: number }
  bounds?: number
}

export interface FrameStructure {
  title: string
  direction?: 'right'
  nodes: { id: string; label: string; children: string[] }[]
  focus: string[]
  caption: string
}

export interface Frame {
  structure?: FrameStructure
  line: number
  message: string
  marks: Mark[]
  values?: [string, string][]
  key?: boolean
  scene3d?: Scene3D
}

export interface CourseExample {
  id: string
  title: string
  lecture: number
  question: string
  cases: Record<Difficulty, string>
  pseudocode: string[]
  source: string
  run: (difficulty: Difficulty, value?: number) => Frame[]
  notes: { title: string; body: string }[]
  actionLabel?: string
  control?: {
    label: string
    min: number
    max: number
    maxByCase?: Partial<Record<Difficulty, number>>
    step: number
    initial: number
  }
}

export interface Chapter {
  number: number
  sections: {
    title: string
    pages: string
    body: string[]
    takeaway?: string
    proof?: string | string[]
  }[]
  examples: string[]
}
