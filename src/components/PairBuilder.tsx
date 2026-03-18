import type { NumberToken, PairSlot } from '../types'

interface PairBuilderProps {
  pairSlots: PairSlot[]
  tokenById: Map<string, NumberToken>
  onSlotClick: (pairId: string, side: 'leftTokenId' | 'rightTokenId') => void
  onClearPair: (pairId: string) => void
}

function valueFromTokenId(tokenId: string | undefined, tokenById: Map<string, NumberToken>) {
  if (!tokenId) {
    return '-'
  }
  return tokenById.get(tokenId)?.value ?? '-'
}

export function PairBuilder({
  pairSlots,
  tokenById,
  onSlotClick,
  onClearPair,
}: PairBuilderProps) {
  return (
    <section className="panel pair-panel" aria-label="Pair builder">
      <div className="panel-header">
        <h2>Build Pairs</h2>
        <p>Each pair contributes both `+` and `x` to the target grid.</p>
      </div>
      <div className="pair-list">
        {pairSlots.map((pair, index) => {
          const leftValue = valueFromTokenId(pair.leftTokenId, tokenById)
          const rightValue = valueFromTokenId(pair.rightTokenId, tokenById)
          const isComplete = pair.leftTokenId && pair.rightTokenId
          const sum = isComplete ? Number(leftValue) + Number(rightValue) : null
          const product = isComplete ? Number(leftValue) * Number(rightValue) : null

          return (
            <article key={pair.id} className={`pair-card ${isComplete ? 'complete' : ''}`}>
              <header>
                <h3>Pair {index + 1}</h3>
                <button
                  type="button"
                  className="ghost"
                  onClick={() => onClearPair(pair.id)}
                  disabled={!pair.leftTokenId && !pair.rightTokenId}
                >
                  Clear
                </button>
              </header>
              <div className="pair-slots">
                <button
                  type="button"
                  className={`pair-slot ${pair.leftTokenId ? 'filled' : ''}`}
                  onClick={() => onSlotClick(pair.id, 'leftTokenId')}
                  aria-label={`Pair ${index + 1} left value`}
                >
                  {leftValue}
                </button>
                <span className="slot-symbol">+</span>
                <button
                  type="button"
                  className={`pair-slot ${pair.rightTokenId ? 'filled' : ''}`}
                  onClick={() => onSlotClick(pair.id, 'rightTokenId')}
                  aria-label={`Pair ${index + 1} right value`}
                >
                  {rightValue}
                </button>
              </div>
              <div className="pair-results">
                <span>sum: {sum ?? '?'}</span>
                <span>product: {product ?? '?'}</span>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
