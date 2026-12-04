import styled, { keyframes } from 'styled-components'
import { ConfettiOverlay } from './ParticleBurst'

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`

const slideIn = keyframes`
  from { transform: translateY(-40px) scale(0.95); opacity: 0; }
  to { transform: translateY(0) scale(1); opacity: 1; }
`

const starPop = keyframes`
  0% { transform: scale(0) rotate(-30deg); opacity: 0; }
  70% { transform: scale(1.25) rotate(8deg); opacity: 1; }
  100% { transform: scale(1) rotate(0deg); opacity: 1; }
`

const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.82);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px;
  z-index: 1000;
  animation: ${fadeIn} 0.3s ease-out;
`

const Modal = styled.div`
  background: linear-gradient(135deg, ${props => props.theme.colors.bgSecondary}, ${props => props.theme.colors.bgPrimary});
  border: 3px solid ${props => props.theme.colors.neonCyan};
  border-radius: 18px;
  padding: 32px 28px;
  width: 100%;
  max-width: 520px;
  text-align: center;
  box-shadow:
    0 0 40px rgba(0, 240, 255, 0.5),
    0 0 80px rgba(255, 0, 255, 0.3);
  animation: ${slideIn} 0.45s ease-out;
`

const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: 18px;
`

const Title = styled.h2`
  font-size: clamp(28px, 5vw, 44px);
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 3px;
  color: ${props => props.theme.colors.neonCyan};
  text-shadow: 0 0 18px rgba(0, 240, 255, 0.8);
`

const StarsRow = styled.div`
  display: flex;
  justify-content: center;
  gap: 12px;
  font-size: 46px;
`

const StarIcon = styled.span<{ earned: boolean; delay: number }>`
  opacity: ${props => (props.earned ? 1 : 0.2)};
  filter: ${props => (props.earned ? 'drop-shadow(0 0 12px #fbbf24)' : 'grayscale(1)')};
  animation: ${props => (props.earned ? starPop : 'none')} 0.5s ease-out ${props => props.delay}s both;
`

const Message = styled.div`
  font-size: 20px;
  color: ${props => props.theme.colors.textPrimary};
  line-height: 1.4;
`

const PlayerHighlight = styled.span`
  color: ${props => props.theme.colors.neonMagenta};
  font-weight: bold;
`

const Stats = styled.div`
  display: flex;
  justify-content: space-around;
  gap: 12px;
  padding: 16px;
  background: rgba(22, 33, 62, 0.6);
  border: 2px solid ${props => props.theme.colors.neonOrange};
  border-radius: 12px;
`

const StatItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`

const StatLabel = styled.span`
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
`

const StatValue = styled.span`
  font-size: 22px;
  color: ${props => props.theme.colors.neonOrange};
  font-weight: bold;
  font-family: 'Courier New', monospace;
`

const ButtonContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: center;
`

const Button = styled.button<{ primary?: boolean }>`
  padding: 14px 24px;
  font-size: 17px;
  font-weight: bold;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  text-transform: uppercase;
  letter-spacing: 1px;

  ${props =>
    props.primary
      ? `
    background: linear-gradient(135deg, ${props.theme.colors.neonCyan}, ${props.theme.colors.neonMagenta});
    color: ${props.theme.colors.bgPrimary};
  `
      : `
    background: rgba(26, 26, 46, 0.85);
    color: ${props.theme.colors.neonCyan};
    border: 2px solid ${props.theme.colors.neonCyan};
  `}

  &:hover {
    transform: scale(1.04);
  }
`

interface WinModalProps {
  playerName: string
  completionTime: number
  starsEarned: number
  totalStars: number
  summaryText: string
  onPlayAgain: () => void
  onMainMenu: () => void
  onNextLevel?: () => void
  currentLevel?: number
  maxLevel?: number
}

function WinModal({
  playerName,
  completionTime,
  starsEarned,
  totalStars,
  summaryText,
  onPlayAgain,
  onMainMenu,
  onNextLevel,
  currentLevel,
  maxLevel,
}: WinModalProps) {
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const isFinalLevel = currentLevel === maxLevel

  return (
    <>
      <ConfettiOverlay />
      <ModalOverlay>
        <Modal>
          <Content>
            <Title>{isFinalLevel ? '🎊 ПОБЕДА! 🎊' : 'УРОВЕНЬ ПРОЙДЕН!'}</Title>

            <StarsRow>
              {[1, 2, 3].map(idx => (
                <StarIcon key={idx} earned={idx <= starsEarned} delay={idx * 0.15}>
                  ⭐
                </StarIcon>
              ))}
            </StarsRow>

            <Message>
              Умница, <PlayerHighlight>{playerName}</PlayerHighlight>!<br />
              {summaryText}
            </Message>

            <Stats>
              <StatItem>
                <StatLabel>Время</StatLabel>
                <StatValue>{formatTime(completionTime)}</StatValue>
              </StatItem>
              <StatItem>
                <StatLabel>Всего звёзд</StatLabel>
                <StatValue>⭐ {totalStars}</StatValue>
              </StatItem>
            </Stats>

            <ButtonContainer>
              {onNextLevel && !isFinalLevel && (
                <Button primary onClick={onNextLevel}>
                  ДАЛЬШЕ →
                </Button>
              )}
              <Button primary={isFinalLevel || !onNextLevel} onClick={onPlayAgain}>
                ЕЩЁ РАЗ
              </Button>
              <Button onClick={onMainMenu}>МЕНЮ</Button>
            </ButtonContainer>
          </Content>
        </Modal>
      </ModalOverlay>
    </>
  )
}

export default WinModal
