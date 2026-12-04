import { useState, FormEvent } from 'react'
import styled from 'styled-components'
import { GameMode, HeroSkin, PlayerProgress } from '../types/game.types'
import { HERO_SKINS, isSkinUnlocked } from '../game-logic/progressStorage'

const ScreenContainer = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px;
  overflow-y: auto;
  background: radial-gradient(circle at 20% 20%, #1d1b4b 0%, #0d0d24 55%, #060612 100%);
`

const WelcomeBox = styled.div`
  text-align: center;
  padding: 28px 32px;
  background: rgba(20, 22, 48, 0.82);
  border: 2px solid ${props => props.theme.colors.neonCyan};
  border-radius: 18px;
  box-shadow:
    0 0 28px rgba(0, 240, 255, 0.28),
    inset 0 0 24px rgba(0, 240, 255, 0.08);
  width: 100%;
  max-width: 680px;

  @media (max-width: 520px) {
    padding: 20px 16px;
  }
`

const TopRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
`

const StarCounter = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 999px;
  background: rgba(251, 191, 36, 0.16);
  border: 1.5px solid #fbbf24;
  color: #fde047;
  font-weight: 700;
  font-size: 16px;
`

const GameTitle = styled.h1`
  font-size: clamp(32px, 6vw, 54px);
  font-weight: 900;
  margin-bottom: 6px;
  line-height: 1.1;
  text-transform: uppercase;
  letter-spacing: 3px;
`

const TitleCyan = styled.span`
  color: ${props => props.theme.colors.neonCyan};
  text-shadow: 0 0 14px rgba(0, 240, 255, 0.8);
`

const TitleMagenta = styled.span`
  color: ${props => props.theme.colors.neonMagenta};
  text-shadow: 0 0 14px rgba(255, 0, 255, 0.8);
`

const Subtitle = styled.div`
  font-size: 15px;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 18px;
`

const SectionLabel = styled.div`
  text-align: left;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #94a3b8;
  margin-bottom: 8px;
`

const ModeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(112px, 1fr));
  gap: 10px;
  margin-bottom: 18px;
`

const ModeCard = styled.button<{ selected: boolean }>`
  padding: 12px 8px;
  border-radius: 12px;
  border: 2px solid ${props => (props.selected ? '#00f0ff' : 'rgba(255, 255, 255, 0.15)')};
  background: ${props =>
    props.selected
      ? 'linear-gradient(145deg, rgba(0, 240, 255, 0.25), rgba(255, 0, 255, 0.22))'
      : 'rgba(15, 23, 42, 0.65)'};
  color: #ffffff;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
  box-shadow: ${props => (props.selected ? '0 0 16px rgba(0, 240, 255, 0.45)' : 'none')};

  &:hover {
    transform: translateY(-2px);
    border-color: rgba(0, 240, 255, 0.7);
  }
`

const ModeEmoji = styled.span`
  font-size: 24px;
`

const ModeTitle = styled.span`
  font-size: 13px;
  font-weight: 700;
`

const ModeSub = styled.span`
  font-size: 11px;
  color: #cbd5e1;
`

const SkinRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 18px;
  justify-content: center;
`

const SkinChip = styled.button<{ selected: boolean; unlocked: boolean }>`
  padding: 8px 12px;
  border-radius: 999px;
  border: 1.5px solid ${props => (props.selected ? '#ff00ff' : 'rgba(255, 255, 255, 0.18)')};
  background: ${props =>
    props.selected
      ? 'rgba(255, 0, 255, 0.28)'
      : props.unlocked
      ? 'rgba(30, 41, 59, 0.7)'
      : 'rgba(15, 23, 42, 0.5)'};
  color: ${props => (props.unlocked ? '#ffffff' : '#64748b')};
  font-size: 13px;
  font-weight: 600;
  cursor: ${props => (props.unlocked ? 'pointer' : 'not-allowed')};
  opacity: ${props => (props.unlocked ? 1 : 0.6)};
  display: inline-flex;
  align-items: center;
  gap: 5px;
`

const NameForm = styled.form`
  display: flex;
  gap: 12px;
  margin-bottom: 12px;

  @media (max-width: 520px) {
    flex-direction: column;
  }
`

const NameInput = styled.input`
  flex: 1;
  padding: 14px 18px;
  font-size: 20px;
  background-color: ${props => props.theme.colors.bgSecondary};
  border: 2px solid ${props => props.theme.colors.neonCyan};
  border-radius: 10px;
  color: ${props => props.theme.colors.textPrimary};
  text-align: center;
  outline: none;

  &:focus {
    border-color: ${props => props.theme.colors.neonMagenta};
    box-shadow: 0 0 15px rgba(255, 0, 255, 0.45);
  }
`

const StartButton = styled.button<{ disabled: boolean }>`
  padding: 14px 28px;
  font-size: 20px;
  font-weight: 800;
  background: linear-gradient(135deg, ${props => props.theme.colors.neonCyan}, ${props => props.theme.colors.neonMagenta});
  border: none;
  border-radius: 10px;
  color: ${props => props.theme.colors.bgPrimary};
  cursor: ${props => (props.disabled ? 'not-allowed' : 'pointer')};
  text-transform: uppercase;
  letter-spacing: 1.5px;
  opacity: ${props => (props.disabled ? 0.5 : 1)};
  transition: transform 0.15s ease, box-shadow 0.15s ease;

  &:hover:not(:disabled) {
    transform: scale(1.03);
    box-shadow: 0 0 24px rgba(0, 240, 255, 0.55);
  }
`

const ControlsInfo = styled.div`
  color: #fb923c;
  font-size: 13px;
`

const MODES: Array<{ id: GameMode; emoji: string; title: string; sub: string }> = [
  { id: 'math', emoji: '🔢', title: 'Математика', sub: '2. Klasse' },
  { id: 'german', emoji: '🇩🇪', title: 'Deutsch', sub: 'Слова + 🔊' },
  { id: 'russian', emoji: '🇷🇺', title: 'Русский', sub: 'По буквам' },
  { id: 'bilingual', emoji: '🌍', title: 'DE ↔ RU', sub: 'Переводчик' },
  { id: 'name', emoji: '✨', title: 'Имя', sub: 'Классика' },
]

interface WelcomeScreenProps {
  initialName: string
  initialMode: GameMode
  progress: PlayerProgress
  onSelectSkin: (skin: HeroSkin) => void
  onStart: (name: string, mode: GameMode) => void
}

function WelcomeScreen({
  initialName,
  initialMode,
  progress,
  onSelectSkin,
  onStart,
}: WelcomeScreenProps) {
  const [name, setName] = useState(initialName)
  const [mode, setMode] = useState<GameMode>(initialMode)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (name.trim()) {
      onStart(name.trim(), mode)
    }
  }

  return (
    <ScreenContainer>
      <WelcomeBox>
        <TopRow>
          <span style={{ fontSize: '13px', color: '#94a3b8' }}>iPad & Keyboard Ready</span>
          <StarCounter>⭐ {progress.totalStars}</StarCounter>
        </TopRow>

        <GameTitle>
          <TitleCyan>MIRA&apos;S</TitleCyan> <TitleMagenta>LABYRINTH</TitleMagenta>
        </GameTitle>

        <Subtitle>Выбери режим, героя и отправляйся в приключение!</Subtitle>

        <SectionLabel>Режим игры</SectionLabel>
        <ModeGrid>
          {MODES.map(m => (
            <ModeCard
              key={m.id}
              type="button"
              selected={mode === m.id}
              onClick={() => setMode(m.id)}
            >
              <ModeEmoji>{m.emoji}</ModeEmoji>
              <ModeTitle>{m.title}</ModeTitle>
              <ModeSub>{m.sub}</ModeSub>
            </ModeCard>
          ))}
        </ModeGrid>

        <SectionLabel>Герой (открывается за ⭐)</SectionLabel>
        <SkinRow>
          {HERO_SKINS.map(skin => {
            const unlocked = isSkinUnlocked(skin.id, progress.totalStars)
            return (
              <SkinChip
                key={skin.id}
                type="button"
                selected={progress.selectedSkin === skin.id}
                unlocked={unlocked}
                onClick={() => unlocked && onSelectSkin(skin.id)}
              >
                <span>{skin.emoji}</span>
                <span>{skin.name}</span>
                {!unlocked && <span>🔒{skin.requiredStars}⭐</span>}
              </SkinChip>
            )
          })}
        </SkinRow>

        <NameForm onSubmit={handleSubmit}>
          <NameInput
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Твоё имя"
            maxLength={16}
          />
          <StartButton type="submit" disabled={!name.trim()}>
            ИГРАТЬ ▶
          </StartButton>
        </NameForm>

        <ControlsInfo>
          Стрелки на клавиатуре, свайпы или кнопки на экране iPad 🎮
        </ControlsInfo>
      </WelcomeBox>
    </ScreenContainer>
  )
}

export default WelcomeScreen
