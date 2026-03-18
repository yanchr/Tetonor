import type { Difficulty, NumberToken, Puzzle, TargetCell } from '../types'

interface DifficultyConfig {
  pairCount: number
  minOperand: number
  maxOperand: number
  maxProduct: number
}

const DIFFICULTY_CONFIG: Record<Difficulty, DifficultyConfig> = {
  easy: { pairCount: 3, minOperand: 1, maxOperand: 9, maxProduct: 90 },
  medium: { pairCount: 4, minOperand: 1, maxOperand: 12, maxProduct: 180 },
  hard: { pairCount: 5, minOperand: 1, maxOperand: 14, maxProduct: 260 },
}

function createRng(seed: number): () => number {
  let state = seed % 2147483647
  if (state <= 0) {
    state += 2147483646
  }

  return () => {
    state = (state * 16807) % 2147483647
    return (state - 1) / 2147483646
  }
}

function randomInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const next = [...items]
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(rng() * (index + 1))
    ;[next[index], next[swapIndex]] = [next[swapIndex], next[index]]
  }
  return next
}

function createRawPairs(seed: number, difficulty: Difficulty): Array<[number, number]> {
  const config = DIFFICULTY_CONFIG[difficulty]
  const rng = createRng(seed)
  const pairs: Array<[number, number]> = []
  const signatures = new Set<string>()

  let guard = 0
  while (pairs.length < config.pairCount && guard < 5000) {
    guard += 1
    const left = randomInt(rng, config.minOperand, config.maxOperand)
    const right = randomInt(rng, config.minOperand, config.maxOperand)
    const [a, b] = left <= right ? [left, right] : [right, left]
    const product = a * b

    if (product > config.maxProduct) {
      continue
    }

    const signature = `${a}:${b}`
    if (signatures.has(signature)) {
      continue
    }

    signatures.add(signature)
    pairs.push([a, b])
  }

  return pairs
}

export function createPuzzle(difficulty: Difficulty, seed = Date.now()): Puzzle {
  const pairs = createRawPairs(seed, difficulty)

  if (pairs.length === 0) {
    return createPuzzle(difficulty, seed + 1)
  }

  const rng = createRng(seed + pairs.length)

  const rawTokens = pairs.flatMap(([left, right], pairIndex) => {
    const tokenA: NumberToken = { id: `token-${pairIndex}-a`, value: left }
    const tokenB: NumberToken = { id: `token-${pairIndex}-b`, value: right }
    return [tokenA, tokenB]
  })

  const rawTargets = pairs.flatMap(([left, right], pairIndex) => {
    const sumTarget: TargetCell = { id: `target-${pairIndex}-sum`, value: left + right }
    const productTarget: TargetCell = {
      id: `target-${pairIndex}-product`,
      value: left * right,
    }
    return [sumTarget, productTarget]
  })

  return {
    id: `puzzle-${seed}`,
    seed,
    difficulty,
    pairCount: pairs.length,
    tokens: shuffle(rawTokens, rng),
    targets: shuffle(rawTargets, rng),
  }
}
