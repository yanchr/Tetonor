import { useMemo, useState } from 'react'
import type { NumberToken, PairSlot } from '../types'

interface TutorialRunthroughProps {
  open: boolean
  onClose: () => void
}

const DEMO_TOKENS: NumberToken[] = [
  { id: 'demo-1', value: 1 },
  { id: 'demo-7', value: 7 },
  { id: 'demo-8', value: 8 },
  { id: 'demo-4', value: 4 },
]

const DEMO_TARGETS = [8, 7, 12, 32]

const EMPTY_SLOTS: PairSlot[] = [{ id: 'tutorial-a' }, { id: 'tutorial-b' }]

function tokenMap() {
  return new Map(DEMO_TOKENS.map((token) => [token.id, token]))
}

function pairValues(pair: PairSlot, byId: Map<string, NumberToken>): [number, number] | undefined {
  if (!pair.leftTokenId || !pair.rightTokenId) {
    return undefined
  }

  const left = byId.get(pair.leftTokenId)?.value
  const right = byId.get(pair.rightTokenId)?.value

  if (left === undefined || right === undefined) {
    return undefined
  }

  return [left, right]
}

function isExpectedPair(values: [number, number] | undefined, expected: [number, number]): boolean {
  if (!values) {
    return false
  }

  const [a, b] = values
  const [x, y] = expected
  return (a === x && b === y) || (a === y && b === x)
}

export function TutorialRunthrough({ open, onClose }: TutorialRunthroughProps) {
  const [step, setStep] = useState(0)
  const [slots, setSlots] = useState<PairSlot[]>(EMPTY_SLOTS)
  const [selectedTokenId, setSelectedTokenId] = useState<string>()
  const tokenById = useMemo(() => tokenMap(), [])

  if (!open) {
    return null
  }

  const assignedTokenIds = new Set(
    slots.flatMap((slot) => [slot.leftTokenId, slot.rightTokenId].filter(Boolean) as string[]),
  )

  const firstPairValues = pairValues(slots[0], tokenById)
  const secondPairValues = pairValues(slots[1], tokenById)
  const firstPairDone = isExpectedPair(firstPairValues, [1, 7])
  const secondPairDone = isExpectedPair(secondPairValues, [8, 4])

  const computedResults = [firstPairValues, secondPairValues].flatMap((pair) =>
    pair ? [pair[0] + pair[1], pair[0] * pair[1]] : [],
  )

  const stepMessage =
    step === 0
      ? 'Start a mini puzzle and learn by doing.'
      : step === 1
        ? 'Step 1: Build Pair 1 with 1 and 7.'
        : step === 2
          ? 'Great. Pair 1 creates 1 + 7 = 8 and 1 x 7 = 7.'
          : step === 3
            ? 'Step 2: Build Pair 2 with 8 and 4.'
            : 'You solved the demo. Every pair is used once for + and once for x.'

  const updateSlot = (pairId: string, side: 'leftTokenId' | 'rightTokenId') => {
    setSlots((previous) =>
      previous.map((slot) => {
        if (slot.id !== pairId) {
          return slot
        }

        const current = slot[side]
        if (current) {
          return { ...slot, [side]: undefined }
        }

        if (!selectedTokenId) {
          return slot
        }

        return { ...slot, [side]: selectedTokenId }
      }),
    )
    setSelectedTokenId(undefined)
  }

  const canAdvance =
    (step === 0 && true) ||
    (step === 1 && firstPairDone) ||
    (step === 2 && true) ||
    (step === 3 && secondPairDone) ||
    step === 4

  const goNext = () => {
    if (step === 0) {
      setStep(1)
      return
    }

    if (step === 1 && firstPairDone) {
      setStep(2)
      return
    }

    if (step === 2) {
      setStep(3)
      return
    }

    if (step === 3 && secondPairDone) {
      setStep(4)
      return
    }

    if (step === 4) {
      onClose()
    }
  }

  const reset = () => {
    setSlots([{ id: 'tutorial-a' }, { id: 'tutorial-b' }])
    setSelectedTokenId(undefined)
    setStep(0)
  }

  return (
    <div className="tutorial-backdrop" role="dialog" aria-modal="true" aria-label="How to play">
      <section className="tutorial-panel">
        <header>
          <h2>How Tetonor Works</h2>
          <button type="button" className="ghost" onClick={onClose}>
            Close
          </button>
        </header>
        <p className="tutorial-message">{stepMessage}</p>

        <div className="tutorial-targets">
          {DEMO_TARGETS.map((value) => (
            <span key={value} className={computedResults.includes(value) ? 'done' : ''}>
              {value}
            </span>
          ))}
        </div>

        <div className="tutorial-strip">
          {DEMO_TOKENS.map((token) => {
            const assigned = assignedTokenIds.has(token.id)
            return (
              <button
                key={token.id}
                type="button"
                className={`strip-token ${selectedTokenId === token.id ? 'selected' : ''}`}
                onClick={() => setSelectedTokenId((current) => (current === token.id ? undefined : token.id))}
                disabled={assigned}
              >
                {token.value}
              </button>
            )
          })}
        </div>

        <div className="tutorial-pairs">
          {slots.map((slot, index) => (
            <article key={slot.id} className="pair-card compact">
              <h3>Pair {index + 1}</h3>
              <div className="pair-slots">
                <button type="button" className="pair-slot" onClick={() => updateSlot(slot.id, 'leftTokenId')}>
                  {slot.leftTokenId ? tokenById.get(slot.leftTokenId)?.value : '-'}
                </button>
                <span className="slot-symbol">+</span>
                <button
                  type="button"
                  className="pair-slot"
                  onClick={() => updateSlot(slot.id, 'rightTokenId')}
                >
                  {slot.rightTokenId ? tokenById.get(slot.rightTokenId)?.value : '-'}
                </button>
              </div>
            </article>
          ))}
        </div>

        <footer>
          <button type="button" onClick={goNext} disabled={!canAdvance}>
            {step === 4 ? 'Done' : 'Next'}
          </button>
          <button type="button" className="ghost" onClick={reset}>
            Restart demo
          </button>
        </footer>
      </section>
    </div>
  )
}
