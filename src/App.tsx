import { useState } from 'react'
import styled from 'styled-components'
import WelcomeScreen from './components/WelcomeScreen'
import GameBoard from './components/GameBoard'
import { GameMode, HeroSkin, PlayerProgress } from './types/game.types'
import { loadProgress, saveProgress, recordLevelStars } from './game-logic/progressStorage'
import { soundSystem } from './game-logic/soundSystem'

const AppContainer = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: ${props => props.theme.colors.bgPrimary};
`

function App() {
  const [gameStarted, setGameStarted] = useState(false)
  const [playerName, setPlayerName] = useState('Mira')
  const [gameMode, setGameMode] = useState<GameMode>('math')
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress())

  const handleStartGame = (name: string, mode: GameMode) => {
    soundSystem.unlockAudio()
    setPlayerName(name)
    setGameMode(mode)
    setGameStarted(true)
  }

  const handleRestart = () => {
    setGameStarted(false)
  }

  const handleSelectSkin = (skin: HeroSkin) => {
    const updated = { ...progress, selectedSkin: skin }
    setProgress(updated)
    saveProgress(updated)
  }

  const handleToggleDpadSide = () => {
    const nextSide: 'right' | 'left' = progress.dpadSide === 'right' ? 'left' : 'right'
    const updated = { ...progress, dpadSide: nextSide }
    setProgress(updated)
    saveProgress(updated)
  }

  const handleLevelWin = (mode: GameMode, level: number, stars: number) => {
    setProgress(prev => recordLevelStars(prev, mode, level, stars))
  }

  return (
    <AppContainer>
      {!gameStarted ? (
        <WelcomeScreen
          initialName={playerName}
          initialMode={gameMode}
          progress={progress}
          onSelectSkin={handleSelectSkin}
          onStart={handleStartGame}
        />
      ) : (
        <GameBoard
          playerName={playerName}
          gameMode={gameMode}
          heroSkin={progress.selectedSkin}
          dpadSide={progress.dpadSide}
          totalStars={progress.totalStars}
          onToggleDpadSide={handleToggleDpadSide}
          onLevelWin={handleLevelWin}
          onRestart={handleRestart}
        />
      )}
    </AppContainer>
  )
}

export default App
