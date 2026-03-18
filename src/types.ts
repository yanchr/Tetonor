export type Difficulty = 'easy' | 'medium' | 'hard'

export interface NumberToken {
  id: string
  value: number
}

export interface PairSlot {
  id: string
  leftTokenId?: string
  rightTokenId?: string
}

export interface TargetCell {
  id: string
  value: number
}

export interface Puzzle {
  id: string
  seed: number
  difficulty: Difficulty
  pairCount: number
  tokens: NumberToken[]
  targets: TargetCell[]
}

export interface EvaluationResult {
  computedResults: number[]
  matchedTargetIds: Set<string>
  completePairCount: number
  isWin: boolean
}
