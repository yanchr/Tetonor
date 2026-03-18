import type { Difficulty } from '../types'

interface ControlsProps {
  difficulty: Difficulty
  progressLabel: string
  onDifficultyChange: (difficulty: Difficulty) => void
  onNewPuzzle: () => void
  onResetPairs: () => void
  onOpenTutorial: () => void
}

export function Controls({
  difficulty,
  progressLabel,
  onDifficultyChange,
  onNewPuzzle,
  onResetPairs,
  onOpenTutorial,
}: ControlsProps) {
  return (
    <section className="panel controls-panel" aria-label="Game controls">
      <div className="controls-row">
        <label htmlFor="difficulty-select">Difficulty</label>
        <select
          id="difficulty-select"
          value={difficulty}
          onChange={(event) => onDifficultyChange(event.target.value as Difficulty)}
        >
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </div>

      <div className="controls-row controls-buttons">
        <button type="button" onClick={onNewPuzzle}>
          New puzzle
        </button>
        <button type="button" className="ghost" onClick={onResetPairs}>
          Reset pairs
        </button>
        <button type="button" className="ghost" onClick={onOpenTutorial}>
          How to play
        </button>
      </div>

      <p className="progress-line" aria-live="polite">
        {progressLabel}
      </p>
    </section>
  )
}
