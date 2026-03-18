import type { NumberToken } from '../types'

interface StripTrayProps {
  tokens: NumberToken[]
  selectedTokenId?: string
  assignedTokenIds: Set<string>
  onSelectToken: (tokenId: string) => void
}

export function StripTray({
  tokens,
  selectedTokenId,
  assignedTokenIds,
  onSelectToken,
}: StripTrayProps) {
  return (
    <section className="panel strip-panel" aria-label="Number strip">
      <div className="panel-header">
        <h2>Number Strip</h2>
        <p>Tap a number, then tap an empty pair slot.</p>
      </div>
      <div className="strip-row" role="list">
        {tokens.map((token) => {
          const isAssigned = assignedTokenIds.has(token.id)
          const isSelected = selectedTokenId === token.id

          return (
            <button
              key={token.id}
              type="button"
              className={`strip-token ${isAssigned ? 'assigned' : ''} ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelectToken(token.id)}
              disabled={isAssigned}
              role="listitem"
              aria-pressed={isSelected}
            >
              {token.value}
            </button>
          )
        })}
      </div>
    </section>
  )
}
