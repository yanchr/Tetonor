import type { TargetCell } from '../types'

interface GameBoardProps {
  targets: TargetCell[]
  matchedTargetIds: Set<string>
  computedResults: number[]
}

function getValueCount(values: number[]): Map<number, number> {
  const counts = new Map<number, number>()
  values.forEach((value) => {
    counts.set(value, (counts.get(value) ?? 0) + 1)
  })
  return counts
}

export function GameBoard({ targets, matchedTargetIds, computedResults }: GameBoardProps) {
  const computedCounts = getValueCount(computedResults)

  return (
    <section className="panel board-panel" aria-label="Target board">
      <div className="panel-header">
        <h2>Target Grid</h2>
        <p>Every completed pair creates one sum and one product.</p>
      </div>
      <div className="target-grid">
        {targets.map((target) => {
          const isMatched = matchedTargetIds.has(target.id)
          const count = computedCounts.get(target.value) ?? 0

          return (
            <article
              key={target.id}
              className={`target-card ${isMatched ? 'matched' : ''}`}
              aria-live="polite"
            >
              <div className="target-value">{target.value}</div>
              <div className="target-meta">
                {count > 0 ? `${count} found` : 'not found'}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
