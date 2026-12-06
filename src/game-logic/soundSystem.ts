import { getLevelTrack } from './musicTracks'

/**
 * Multi-voice Web Audio Synthesizer for Mira's Labyrinth.
 * Plays warm, filtered 3-track music (lead + bass + sparkle chimes) unique to each level,
 * plus crisp sound effects and iPad Safari audio unlock.
 */

class SoundSystem {
  private audioContext: AudioContext | null = null
  private masterGain: GainNode | null = null
  private musicGain: GainNode | null = null
  private musicFilter: BiquadFilterNode | null = null
  private isMuted: boolean = false
  private currentMusicInterval: number | null = null
  private currentStep: number = 0

  constructor() {
    this.initAudioContext()
  }

  private initAudioContext(): void {
    if (this.audioContext || typeof window === 'undefined') return
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return

    this.audioContext = new AudioCtx()
    this.masterGain = this.audioContext.createGain()
    this.masterGain.gain.value = 0.85
    this.masterGain.connect(this.audioContext.destination)

    // Warm low-pass filter so square/triangle synths sound cozy and pleasant, not harsh
    this.musicFilter = this.audioContext.createBiquadFilter()
    this.musicFilter.type = 'lowpass'
    this.musicFilter.frequency.value = 2400
    this.musicFilter.Q.value = 0.8
    this.musicFilter.connect(this.masterGain)

    this.musicGain = this.audioContext.createGain()
    this.musicGain.gain.value = 0.28
    this.musicGain.connect(this.musicFilter)
  }

  unlockAudio(): void {
    this.initAudioContext()
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume().catch(() => {})
    }
  }

  private playSynthNote(
    frequency: number,
    duration: number,
    startTime: number,
    volume: number,
    type: OscillatorType,
    destination: AudioNode
  ): void {
    if (!this.audioContext || this.isMuted || frequency <= 0) return

    const osc = this.audioContext.createOscillator()
    osc.type = type
    osc.frequency.setValueAtTime(frequency, startTime)

    const gain = this.audioContext.createGain()
    gain.gain.setValueAtTime(0.0001, startTime)
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration)

    osc.connect(gain)
    gain.connect(destination)

    osc.start(startTime)
    osc.stop(startTime + duration + 0.02)
  }

  private playSfxNote(
    frequency: number,
    duration: number,
    startTime: number,
    volume: number = 0.25,
    type: OscillatorType = 'triangle'
  ): void {
    if (!this.masterGain) return
    this.playSynthNote(frequency, duration, startTime, volume, type, this.masterGain)
  }

  startBackgroundMusic(level: number = 1): void {
    this.initAudioContext()
    if (!this.audioContext || !this.musicGain || this.currentMusicInterval) return

    const track = getLevelTrack(level)
    const stepDuration = 60 / track.bpm / 2 // 8th-note grid
    this.currentStep = 0

    const scheduleStep = () => {
      if (!this.audioContext || !this.musicGain || this.isMuted) return
      if (this.audioContext.state === 'suspended') return

      const now = this.audioContext.currentTime
      const idx = this.currentStep % track.lead.length

      const leadFreq = track.lead[idx]
      const bassFreq = track.bass[idx % track.bass.length]
      const sparkleFreq = track.sparkle[idx % track.sparkle.length]

      if (leadFreq > 0) {
        this.playSynthNote(leadFreq, stepDuration * 1.15, now, 0.22, track.leadType, this.musicGain)
      }
      if (bassFreq > 0) {
        this.playSynthNote(bassFreq, stepDuration * 1.4, now, 0.28, track.bassType, this.musicGain)
      }
      if (sparkleFreq > 0) {
        this.playSynthNote(sparkleFreq, stepDuration * 0.9, now, 0.09, 'sine', this.musicGain)
      }

      this.currentStep = (this.currentStep + 1) % track.lead.length
    }

    scheduleStep()
    this.currentMusicInterval = window.setInterval(scheduleStep, stepDuration * 1000)
  }

  stopBackgroundMusic(): void {
    if (this.currentMusicInterval) {
      clearInterval(this.currentMusicInterval)
      this.currentMusicInterval = null
    }
  }

  playCollectSound(): void {
    this.unlockAudio()
    if (!this.audioContext || this.isMuted) return

    const t = this.audioContext.currentTime
    this.playSfxNote(659.25, 0.11, t, 0.26, 'triangle')
    this.playSfxNote(880.0, 0.11, t + 0.07, 0.26, 'triangle')
    this.playSfxNote(1318.51, 0.18, t + 0.14, 0.28, 'sine')
  }

  playWrongSound(): void {
    this.unlockAudio()
    if (!this.audioContext || this.isMuted) return

    const t = this.audioContext.currentTime
    this.playSfxNote(311.13, 0.12, t, 0.18, 'sine')
    this.playSfxNote(261.63, 0.18, t + 0.1, 0.16, 'sine')
  }

  playBubbleSound(): void {
    this.unlockAudio()
    if (!this.audioContext || this.isMuted) return

    const t = this.audioContext.currentTime
    const notes = [392.0, 523.25, 659.25, 1046.5]
    notes.forEach((freq, i) => {
      this.playSfxNote(freq, 0.14, t + i * 0.055, 0.22, 'sine')
    })
  }

  playFreezeSound(): void {
    this.unlockAudio()
    if (!this.audioContext || this.isMuted) return

    const t = this.audioContext.currentTime
    const notes = [1318.51, 1567.98, 2093.0, 1760.0]
    notes.forEach((freq, i) => {
      this.playSfxNote(freq, 0.12, t + i * 0.045, 0.18, 'triangle')
    })
  }

  playUnicornMagicSound(): void {
    this.unlockAudio()
    if (!this.audioContext || this.isMuted) return

    const t = this.audioContext.currentTime
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1046.5, 783.99]
    notes.forEach((freq, i) => {
      this.playSfxNote(freq, 0.14, t + i * 0.065, 0.2, 'sine')
    })
  }

  playDragonCatchSound(): void {
    this.unlockAudio()
    if (!this.audioContext || this.isMuted) return

    const t = this.audioContext.currentTime
    this.playSfxNote(440, 0.09, t, 0.28, 'sawtooth')
    this.playSfxNote(349.23, 0.09, t + 0.1, 0.26, 'sawtooth')
    this.playSfxNote(261.63, 0.22, t + 0.2, 0.26, 'triangle')
  }

  playWinSound(): void {
    this.unlockAudio()
    if (!this.audioContext || this.isMuted) return

    const t = this.audioContext.currentTime
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51]
    notes.forEach((note, i) => {
      this.playSfxNote(note, 0.24, t + i * 0.09, 0.22, 'triangle')
    })
  }

  playCelebrationMusic(): void {
    this.unlockAudio()
    if (!this.audioContext || this.isMuted) return

    this.stopBackgroundMusic()

    const t = this.audioContext.currentTime
    const beat = 60 / 155
    const fanfare = [
      { freq: 523.25, time: 0, dur: beat * 0.5 },
      { freq: 659.25, time: beat * 0.5, dur: beat * 0.5 },
      { freq: 783.99, time: beat * 1, dur: beat * 0.5 },
      { freq: 1046.5, time: beat * 1.5, dur: beat * 1.2 },
      { freq: 783.99, time: beat * 2.8, dur: beat * 0.5 },
      { freq: 1046.5, time: beat * 3.3, dur: beat * 1.8 },
    ]

    fanfare.forEach(({ freq, time, dur }) => {
      this.playSfxNote(freq, dur, t + time, 0.24, 'triangle')
      this.playSfxNote(freq / 2, dur, t + time, 0.16, 'sine')
    })
  }

  toggleMute(currentLevel: number = 1): boolean {
    this.unlockAudio()
    this.isMuted = !this.isMuted

    if (this.isMuted) {
      this.stopBackgroundMusic()
    } else {
      this.startBackgroundMusic(currentLevel)
    }

    return this.isMuted
  }

  setMuted(muted: boolean): void {
    if (this.isMuted !== muted) {
      this.toggleMute()
    }
  }

  getMuted(): boolean {
    return this.isMuted
  }

  cleanup(): void {
    this.stopBackgroundMusic()
    if (this.audioContext) {
      this.audioContext.close()
    }
  }
}

export const soundSystem = new SoundSystem()
