import { useEffect, useMemo, useState } from 'react'
import { Controls } from './components/Controls'
import { GameBoard } from './components/GameBoard'
import { PairBuilder } from './components/PairBuilder'
import { StripTray } from './components/StripTray'
import { TutorialRunthrough } from './components/TutorialRunthrough'
import { evaluateBoard, getTokenAssignments, updatePairSlot, createInitialPairSlots } from './game/engine'
import { createPuzzle } from './game/generator'
import type { Difficulty, NumberToken, PairSlot, Puzzle } from './types'

const DIFFICULTY_STORAGE_KEY = 'tetonor:difficulty'
const TUTORIAL_SEEN_KEY = 'tetonor:tutorial-seen'

function readStoredDifficulty(): Difficulty {
  const value = localStorage.getItem(DIFFICULTY_STORAGE_KEY)
  if (value === 'easy' || value === 'medium' || value === 'hard') {
    return value
  }
  return 'medium'
}

function nextSeed() {
  return Math.floor(Math.random() * 1000000) + Date.now()
}

function App() {
  const [difficulty, setDifficulty] = useState<Difficulty>(() => readStoredDifficulty())
  const [puzzle, setPuzzle] = useState<Puzzle>(() => createPuzzle(readStoredDifficulty(), nextSeed()))
  const [pairSlots, setPairSlots] = useState<PairSlot[]>(() => createInitialPairSlots(puzzle.pairCount))
  const [selectedTokenId, setSelectedTokenId] = useState<string>()
  const [tutorialOpen, setTutorialOpen] = useState<boolean>(() => !localStorage.getItem(TUTORIAL_SEEN_KEY))

  const tokenById = useMemo(() => {
    return new Map<string, NumberToken>(puzzle.tokens.map((token) => [token.id, token]))
  }, [puzzle.tokens])

  const evaluation = useMemo(() => {
    return evaluateBoard(pairSlots, puzzle.tokens, puzzle.targets)
  }, [pairSlots, puzzle.tokens, puzzle.targets])

  const assignedTokenIds = useMemo(() => {
    return new Set(getTokenAssignments(pairSlots).keys())
  }, [pairSlots])

  useEffect(() => {
    localStorage.setItem(DIFFICULTY_STORAGE_KEY, difficulty)
  }, [difficulty])

  const newPuzzle = (nextDifficulty = difficulty) => {
    const fresh = createPuzzle(nextDifficulty, nextSeed())
    setPuzzle(fresh)
    setPairSlots(createInitialPairSlots(fresh.pairCount))
    setSelectedTokenId(undefined)
  }

  useEffect(() => {
    newPuzzle(difficulty)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty])

  const onSelectToken = (tokenId: string) => {
    if (assignedTokenIds.has(tokenId)) {
      return
    }

    setSelectedTokenId((current) => (current === tokenId ? undefined : tokenId))
  }

  const onSlotClick = (pairId: string, side: 'leftTokenId' | 'rightTokenId') => {
    setPairSlots((previous) => {
      const pair = previous.find((slot) => slot.id === pairId)
      if (!pair) {
        return previous
      }

      const currentTokenId = pair[side]
      if (currentTokenId) {
        return updatePairSlot(previous, pairId, side, undefined)
      }

      if (!selectedTokenId || assignedTokenIds.has(selectedTokenId)) {
        return previous
      }

      return updatePairSlot(previous, pairId, side, selectedTokenId)
    })
    setSelectedTokenId(undefined)
  }

  const onClearPair = (pairId: string) => {
    setPairSlots((previous) => {
      const afterLeft = updatePairSlot(previous, pairId, 'leftTokenId', undefined)
      return updatePairSlot(afterLeft, pairId, 'rightTokenId', undefined)
    })
    setSelectedTokenId(undefined)
  }

  const onResetPairs = () => {
    setPairSlots(createInitialPairSlots(puzzle.pairCount))
    setSelectedTokenId(undefined)
  }

  const onDifficultyChange = (nextDifficulty: Difficulty) => {
    setDifficulty(nextDifficulty)
  }

  const onOpenTutorial = () => {
    setTutorialOpen(true)
  }

  const onCloseTutorial = () => {
    setTutorialOpen(false)
    localStorage.setItem(TUTORIAL_SEEN_KEY, '1')
  }

  return (
    <main className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">Arithmetic logic puzzle</p>
          <h1>Tetonor</h1>
          <p className="subtitle">
            Split the strip into pairs. Every pair must produce two target values: one by adding,
            one by multiplying.
          </p>
        </div>
      </header>

      <Controls
        difficulty={difficulty}
        onDifficultyChange={onDifficultyChange}
        onNewPuzzle={() => newPuzzle()}
        onResetPairs={onResetPairs}
        onOpenTutorial={onOpenTutorial}
        progressLabel={
          evaluation.isWin
            ? 'Solved! Every target has been matched.'
            : `${evaluation.completePairCount}/${puzzle.pairCount} pairs complete.`
        }
      />

      <GameBoard
        targets={puzzle.targets}
        matchedTargetIds={evaluation.matchedTargetIds}
        computedResults={evaluation.computedResults}
      />

      <section className="builder-layout">
        <PairBuilder
          pairSlots={pairSlots}
          tokenById={tokenById}
          onSlotClick={onSlotClick}
          onClearPair={onClearPair}
        />
        <StripTray
          tokens={puzzle.tokens}
          selectedTokenId={selectedTokenId}
          assignedTokenIds={assignedTokenIds}
          onSelectToken={onSelectToken}
        />
      </section>

      <TutorialRunthrough open={tutorialOpen} onClose={onCloseTutorial} />
    </main>
  )
}

export default App
