import type { EvaluationResult, NumberToken, PairSlot, TargetCell } from '../types'

type SlotSide = 'leftTokenId' | 'rightTokenId'

export function createInitialPairSlots(pairCount: number): PairSlot[] {
  return Array.from({ length: pairCount }, (_, index) => ({
    id: `pair-${index + 1}`,
  }))
}

export function getTokenAssignments(pairSlots: PairSlot[]): Map<string, string> {
  const assignments = new Map<string, string>()

  pairSlots.forEach((slot) => {
    if (slot.leftTokenId) {
      assignments.set(slot.leftTokenId, slot.id)
    }
    if (slot.rightTokenId) {
      assignments.set(slot.rightTokenId, slot.id)
    }
  })

  return assignments
}

export function updatePairSlot(
  pairSlots: PairSlot[],
  pairId: string,
  side: SlotSide,
  tokenId?: string,
): PairSlot[] {
  return pairSlots.map((slot) =>
    slot.id === pairId
      ? {
          ...slot,
          [side]: tokenId,
        }
      : slot,
  )
}

export function tokenValueMap(tokens: NumberToken[]): Map<string, number> {
  const map = new Map<string, number>()
  tokens.forEach((token) => {
    map.set(token.id, token.value)
  })
  return map
}

function valuesForPairSlot(
  pairSlot: PairSlot,
  valueByTokenId: Map<string, number>,
): [number, number] | undefined {
  if (!pairSlot.leftTokenId || !pairSlot.rightTokenId) {
    return undefined
  }

  const leftValue = valueByTokenId.get(pairSlot.leftTokenId)
  const rightValue = valueByTokenId.get(pairSlot.rightTokenId)

  if (leftValue === undefined || rightValue === undefined) {
    return undefined
  }

  return [leftValue, rightValue]
}

export function evaluateBoard(
  pairSlots: PairSlot[],
  tokens: NumberToken[],
  targets: TargetCell[],
): EvaluationResult {
  const valueByTokenId = tokenValueMap(tokens)
  const completeSlots: Array<[number, number]> = []

  pairSlots.forEach((slot) => {
    const values = valuesForPairSlot(slot, valueByTokenId)
    if (values) {
      completeSlots.push(values)
    }
  })

  const computedResults = completeSlots.flatMap(([left, right]) => [left + right, left * right])

  const targetIdsByValue = new Map<number, string[]>()
  targets.forEach((target) => {
    const existing = targetIdsByValue.get(target.value) ?? []
    targetIdsByValue.set(target.value, [...existing, target.id])
  })

  const resultCounts = new Map<number, number>()
  computedResults.forEach((value) => {
    resultCounts.set(value, (resultCounts.get(value) ?? 0) + 1)
  })

  const matchedTargetIds = new Set<string>()
  targetIdsByValue.forEach((ids, value) => {
    const matchCount = Math.min(ids.length, resultCounts.get(value) ?? 0)
    for (let index = 0; index < matchCount; index += 1) {
      matchedTargetIds.add(ids[index])
    }
  })

  const allPairsComplete = completeSlots.length === pairSlots.length
  const allTargetsMatched = matchedTargetIds.size === targets.length

  return {
    computedResults,
    matchedTargetIds,
    completePairCount: completeSlots.length,
    isWin: allPairsComplete && allTargetsMatched,
  }
}
