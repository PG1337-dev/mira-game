/**
 * 10 distinct musical tracks (one per level) for Mira's Labyrinth.
 * Each track has its own BPM, lead melody, bassline, sparkle arpeggio, and synth timbre.
 * Note value 0 = rest.
 */

export interface LevelTrack {
  level: number
  title: string
  bpm: number
  leadType: OscillatorType
  bassType: OscillatorType
  /** 16th/8th step melody frequencies in Hz (0 = rest) */
  lead: number[]
  /** Bassline frequencies in Hz (same length or divides evenly) */
  bass: number[]
  /** Optional soft sparkle/chime notes (0 = rest) */
  sparkle: number[]
}

const N = {
  _: 0,
  // Octave 2-3 (Bass)
  C3: 130.81,
  D3: 146.83,
  Eb3: 155.56,
  E3: 164.81,
  F3: 174.61,
  Fs3: 185.0,
  G3: 196.0,
  Ab3: 207.65,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  // Octave 4 (Mid)
  C4: 261.63,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  Ab4: 415.3,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  // Octave 5 (Lead)
  C5: 523.25,
  D5: 587.33,
  Eb5: 622.25,
  E5: 659.25,
  F5: 698.46,
  Fs5: 739.99,
  G5: 783.99,
  Ab5: 830.61,
  A5: 880.0,
  Bb5: 932.33,
  B5: 987.77,
  // Octave 6 (Sparkle)
  C6: 1046.5,
  D6: 1174.66,
  E6: 1318.51,
}

export const LEVEL_TRACKS: Record<number, LevelTrack> = {
  // Level 1: Sunny C-Major Adventure (warm Nintendo/overworld vibe)
  1: {
    level: 1,
    title: 'Starlight Start',
    bpm: 122,
    leadType: 'triangle',
    bassType: 'sine',
    lead: [
      N.E5, N._, N.G5, N.A5, N.G5, N._, N.E5, N.C5,
      N.D5, N._, N.F5, N.E5, N.D5, N._, N.G4, N._,
      N.E5, N._, N.G5, N.C6, N.B5, N.A5, N.G5, N._,
      N.A5, N.G5, N.E5, N.D5, N.C5, N._, N._, N._,
    ],
    bass: [
      N.C3, N._, N.G3, N._, N.C3, N._, N.G3, N._,
      N.G3, N._, N.D3, N._, N.G3, N._, N.D3, N._,
      N.A3, N._, N.E3, N._, N.F3, N._, N.C3, N._,
      N.F3, N._, N.G3, N._, N.C3, N._, N.G3, N._,
    ],
    sparkle: [
      N.C6, N._, N._, N._, N.G5, N._, N._, N._,
      N.B5, N._, N._, N._, N.G5, N._, N._, N._,
      N.E6, N._, N._, N._, N.C6, N._, N._, N._,
      N.A5, N._, N.B5, N._, N.C6, N._, N._, N._,
    ],
  },

  // Level 2: Playful Bouncy Chiptune (F Major)
  2: {
    level: 2,
    title: 'Cosmic Hop',
    bpm: 132,
    leadType: 'square',
    bassType: 'triangle',
    lead: [
      N.F5, N.A5, N.C6, N._, N.Bb5, N.A5, N.G5, N._,
      N.E5, N.G5, N.Bb5, N._, N.A5, N.G5, N.F5, N._,
      N.D5, N.F5, N.A5, N.G5, N.F5, N._, N.C5, N._,
      N.G5, N.A5, N.Bb5, N.G5, N.A5, N._, N.F5, N._,
    ],
    bass: [
      N.F3, N._, N.C3, N._, N.F3, N._, N.C3, N._,
      N.C3, N._, N.G3, N._, N.C3, N._, N.F3, N._,
      N.D3, N._, N.A3, N._, N.Bb3, N._, N.F3, N._,
      N.G3, N._, N.C3, N._, N.F3, N._, N.C3, N._,
    ],
    sparkle: [
      N._, N._, N.C6, N._, N._, N._, N.Bb5, N._,
      N._, N._, N.G5, N._, N._, N._, N.A5, N._,
      N._, N._, N.A5, N._, N._, N._, N.F5, N._,
      N._, N._, N.C6, N._, N.F5, N._, N._, N._,
    ],
  },

  // Level 3: Enchanted Forest (G Major / Lydian shimmer)
  3: {
    level: 3,
    title: 'Enchanted Grove',
    bpm: 114,
    leadType: 'triangle',
    bassType: 'sine',
    lead: [
      N.G5, N._, N.B5, N.D6, N.C6, N._, N.B5, N.A5,
      N.G5, N.Fs5, N.E5, N._, N.D5, N._, N.B4, N._,
      N.C5, N.E5, N.G5, N.B5, N.A5, N._, N.G5, N.Fs5,
      N.E5, N.Fs5, N.G5, N.A5, N.G5, N._, N._, N._,
    ],
    bass: [
      N.G3, N._, N.D3, N._, N.E3, N._, N.B3, N._,
      N.C3, N._, N.G3, N._, N.D3, N._, N.A3, N._,
      N.C3, N._, N.E3, N._, N.D3, N._, N.Fs3, N._,
      N.C3, N._, N.D3, N._, N.G3, N._, N.D3, N._,
    ],
    sparkle: [
      N.D6, N._, N._, N.B5, N._, N._, N.G5, N._,
      N.E6, N._, N._, N.C6, N._, N._, N.D6, N._,
      N.C6, N._, N._, N.A5, N._, N._, N.Fs5, N._,
      N.G5, N._, N.B5, N._, N.D6, N._, N._, N._,
    ],
  },

  // Level 4: Mysterious Woodland Trail (A Minor)
  4: {
    level: 4,
    title: 'Firefly Path',
    bpm: 120,
    leadType: 'triangle',
    bassType: 'triangle',
    lead: [
      N.A5, N._, N.E5, N.C5, N.D5, N.E5, N.F5, N._,
      N.E5, N._, N.D5, N.C5, N.B4, N._, N.E5, N._,
      N.A5, N.B5, N.C6, N._, N.B5, N.A5, N.G5, N._,
      N.F5, N.E5, N.D5, N.B4, N.A4, N._, N._, N._,
    ],
    bass: [
      N.A3, N._, N.E3, N._, N.F3, N._, N.C3, N._,
      N.G3, N._, N.D3, N._, N.E3, N._, N.B3, N._,
      N.A3, N._, N.E3, N._, N.G3, N._, N.D3, N._,
      N.F3, N._, N.E3, N._, N.A3, N._, N.E3, N._,
    ],
    sparkle: [
      N.E6, N._, N._, N._, N.C6, N._, N._, N._,
      N.B5, N._, N._, N._, N.E6, N._, N._, N._,
      N.C6, N._, N._, N._, N.G5, N._, N._, N._,
      N.A5, N._, N.B5, N._, N.E6, N._, N._, N._,
    ],
  },

  // Level 5: Energetic Forest Chase (D Minor / Dorian)
  5: {
    level: 5,
    title: 'Dragon Sprint',
    bpm: 142,
    leadType: 'square',
    bassType: 'triangle',
    lead: [
      N.D5, N.F5, N.A5, N.G5, N.F5, N.E5, N.D5, N._,
      N.C5, N.E5, N.G5, N.F5, N.E5, N.D5, N.C5, N._,
      N.D5, N.A5, N.Bb5, N.A5, N.G5, N.F5, N.E5, N._,
      N.F5, N.G5, N.A5, N.E5, N.D5, N._, N._, N._,
    ],
    bass: [
      N.D3, N.D3, N.A3, N._, N.D3, N.D3, N.A3, N._,
      N.C3, N.C3, N.G3, N._, N.C3, N.C3, N.G3, N._,
      N.Bb3, N._, N.F3, N._, N.C3, N._, N.G3, N._,
      N.A3, N._, N.E3, N._, N.D3, N._, N.A3, N._,
    ],
    sparkle: [
      N._, N.A5, N._, N.D6, N._, N.A5, N._, N._,
      N._, N.G5, N._, N.C6, N._, N.G5, N._, N._,
      N._, N.Bb5, N._, N.A5, N._, N.G5, N._, N._,
      N._, N.A5, N._, N.C6, N.D6, N._, N._, N._,
    ],
  },

  // Level 6: Sweet Candy Waltz (Eb Major, dreamy music-box vibe)
  6: {
    level: 6,
    title: 'Sugar Cloud',
    bpm: 118,
    leadType: 'sine',
    bassType: 'triangle',
    lead: [
      N.Eb5, N._, N.G5, N.Bb5, N.C6, N._, N.Bb5, N.G5,
      N.Ab5, N._, N.G5, N.F5, N.G5, N._, N.Eb5, N._,
      N.F5, N.G5, N.Ab5, N.Bb5, N.C6, N._, N.Bb5, N._,
      N.Ab5, N.G5, N.F5, N.D5, N.Eb5, N._, N._, N._,
    ],
    bass: [
      N.Eb3, N._, N.Bb3, N._, N.C3, N._, N.G3, N._,
      N.Ab3, N._, N.Eb3, N._, N.Bb3, N._, N.F3, N._,
      N.Ab3, N._, N.Eb3, N._, N.G3, N._, N.C3, N._,
      N.F3, N._, N.Bb3, N._, N.Eb3, N._, N.Bb3, N._,
    ],
    sparkle: [
      N.Bb5, N._, N.Eb5, N._, N.C6, N._, N.G5, N._,
      N.Ab5, N._, N.C6, N._, N.Bb5, N._, N.G5, N._,
      N.C6, N._, N.Ab5, N._, N.Bb5, N._, N.G5, N._,
      N.F5, N._, N.Bb5, N._, N.Eb5, N._, N._, N._,
    ],
  },

  // Level 7: Candy Pop Arcade (D Major, upbeat & cheerful)
  7: {
    level: 7,
    title: 'Rainbow Parade',
    bpm: 138,
    leadType: 'triangle',
    bassType: 'triangle',
    lead: [
      N.D5, N.Fs5, N.A5, N._, N.B5, N.A5, N.Fs5, N._,
      N.G5, N.B5, N.D6, N._, N.A5, N._, N.Fs5, N._,
      N.E5, N.G5, N.B5, N.A5, N.G5, N.Fs5, N.E5, N._,
      N.Fs5, N.A5, N.D6, N.A5, N.D6, N._, N._, N._,
    ],
    bass: [
      N.D3, N._, N.A3, N._, N.B3, N._, N.Fs3, N._,
      N.G3, N._, N.D3, N._, N.A3, N._, N.E3, N._,
      N.E3, N._, N.B3, N._, N.A3, N._, N.E3, N._,
      N.G3, N._, N.A3, N._, N.D3, N._, N.A3, N._,
    ],
    sparkle: [
      N.D6, N._, N._, N._, N.B5, N._, N._, N._,
      N.D6, N._, N._, N._, N.A5, N._, N._, N._,
      N.B5, N._, N._, N._, N.A5, N._, N._, N._,
      N.Fs5, N._, N.A5, N._, N.D6, N._, N._, N._,
    ],
  },

  // Level 8: Synthwave Dash (E Minor, driving retro arcade)
  8: {
    level: 8,
    title: 'Neon Turbo',
    bpm: 148,
    leadType: 'square',
    bassType: 'triangle',
    lead: [
      N.E5, N.G5, N.B5, N.E6, N.D6, N._, N.B5, N._,
      N.C6, N.B5, N.A5, N.G5, N.Fs5, N._, N.B5, N._,
      N.E5, N.G5, N.B5, N.G5, N.A5, N.B5, N.C6, N._,
      N.B5, N.A5, N.G5, N.Fs5, N.E5, N._, N._, N._,
    ],
    bass: [
      N.E3, N.E3, N.B3, N.E3, N.G3, N.G3, N.D3, N.G3,
      N.C3, N.C3, N.G3, N.C3, N.B3, N.B3, N.Fs3, N.B3,
      N.E3, N.E3, N.B3, N.E3, N.A3, N.A3, N.E3, N.A3,
      N.C3, N._, N.B3, N._, N.E3, N._, N.B3, N._,
    ],
    sparkle: [
      N.E6, N._, N.B5, N._, N.D6, N._, N.B5, N._,
      N.C6, N._, N.A5, N._, N.B5, N._, N.Fs5, N._,
      N.E6, N._, N.G5, N._, N.C6, N._, N.A5, N._,
      N.B5, N._, N.Fs5, N._, N.E6, N._, N._, N._,
    ],
  },

  // Level 9: Crystal Ice Palace (C Minor / Ethereal arpeggio)
  9: {
    level: 9,
    title: 'Crystal Aurora',
    bpm: 128,
    leadType: 'sine',
    bassType: 'sine',
    lead: [
      N.C6, N.G5, N.Eb5, N.G5, N.Bb5, N.G5, N.Eb5, N._,
      N.Ab5, N.F5, N.C5, N.F5, N.G5, N._, N.D5, N._,
      N.Eb5, N.G5, N.C6, N.D6, N.C6, N.Bb5, N.Ab5, N._,
      N.G5, N.F5, N.Eb5, N.D5, N.C5, N._, N._, N._,
    ],
    bass: [
      N.C3, N._, N.G3, N._, N.Eb3, N._, N.Bb3, N._,
      N.Ab3, N._, N.Eb3, N._, N.G3, N._, N.D3, N._,
      N.C3, N._, N.G3, N._, N.Ab3, N._, N.Eb3, N._,
      N.F3, N._, N.G3, N._, N.C3, N._, N.G3, N._,
    ],
    sparkle: [
      N.C6, N._, N.G5, N._, N.Eb5, N._, N.Bb5, N._,
      N.C6, N._, N.Ab5, N._, N.G5, N._, N.D6, N._,
      N.Eb5, N._, N.C6, N._, N.D6, N._, N.Bb5, N._,
      N.G5, N._, N.D6, N._, N.C6, N._, N._, N._,
    ],
  },

  // Level 10: Epic Finale (A Major -> Heroic Fanfare)
  10: {
    level: 10,
    title: 'Grand Finale',
    bpm: 152,
    leadType: 'square',
    bassType: 'triangle',
    lead: [
      N.A5, N._, N.E5, N.A5, N.B5, N.C6, N.D6, N._,
      N.C6, N.B5, N.A5, N.G5, N.E5, N._, N.A5, N._,
      N.D6, N._, N.C6, N.B5, N.C6, N.E6, N.D6, N.C6,
      N.B5, N.C6, N.D6, N.B5, N.A5, N._, N._, N._,
    ],
    bass: [
      N.A3, N.A3, N.E3, N._, N.G3, N.G3, N.D3, N._,
      N.F3, N.F3, N.C3, N._, N.E3, N.E3, N.B3, N._,
      N.D3, N.D3, N.A3, N._, N.C3, N.C3, N.G3, N._,
      N.E3, N.E3, N.G3, N._, N.A3, N._, N.E3, N._,
    ],
    sparkle: [
      N.E6, N._, N.A5, N._, N.D6, N._, N.B5, N._,
      N.C6, N._, N.A5, N._, N.E6, N._, N.B5, N._,
      N.D6, N._, N.A5, N._, N.E6, N._, N.C6, N._,
      N.D6, N._, N.E6, N._, N.A5, N._, N._, N._,
    ],
  },
}

export function getLevelTrack(level: number): LevelTrack {
  return LEVEL_TRACKS[level] || LEVEL_TRACKS[1]
}
