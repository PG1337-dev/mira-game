import { describe, it, expect } from 'vitest'
import {
  WORD_BANK,
  generateMathProblem,
  generateMathProblemsForLevel,
  pickWordForLevel,
  buildLevelChallenge,
  calculateStars,
} from '../educationalContent'

describe('educationalContent', () => {
  describe('WORD_BANK', () => {
    it('contains words for all 3 difficulty tiers with valid German and Russian entries', () => {
      expect(WORD_BANK.some(w => w.difficulty === 1)).toBe(true)
      expect(WORD_BANK.some(w => w.difficulty === 2)).toBe(true)
      expect(WORD_BANK.some(w => w.difficulty === 3)).toBe(true)

      for (const entry of WORD_BANK) {
        expect(entry.de.length).toBeGreaterThanOrEqual(3)
        expect(entry.ru.length).toBeGreaterThanOrEqual(3)
        expect(entry.de).toBe(entry.de.toUpperCase())
        expect(entry.ru).toBe(entry.ru.toUpperCase())
        expect(entry.emoji.length).toBeGreaterThan(0)
      }
    })
  })

  describe('generateMathProblem', () => {
    it('generates valid addition/subtraction within 20 for levels 1-3', () => {
      for (let i = 0; i < 30; i++) {
        const problem = generateMathProblem(1)
        expect(problem.options).toHaveLength(4)
        expect(new Set(problem.options).size).toBe(4)
        expect(problem.options).toContain(problem.answer)
        expect(problem.answer).toBeGreaterThanOrEqual(0)
        expect(problem.answer).toBeLessThanOrEqual(20)
      }
    })

    it('generates valid addition/subtraction within 100 for levels 4-6', () => {
      for (let i = 0; i < 30; i++) {
        const problem = generateMathProblem(5)
        expect(problem.options).toHaveLength(4)
        expect(new Set(problem.options).size).toBe(4)
        expect(problem.options).toContain(problem.answer)
        expect(problem.answer).toBeGreaterThan(0)
        expect(problem.answer).toBeLessThanOrEqual(100)
      }
    })

    it('generates Einmaleins multiplication for levels 7-8', () => {
      for (let i = 0; i < 20; i++) {
        const problem = generateMathProblem(7)
        expect(problem.prompt).toContain('×')
        expect(problem.options).toContain(problem.answer)
        expect(new Set(problem.options).size).toBe(4)
      }
    })

    it('generates advanced multiplication or missing-addend problems for levels 9-10', () => {
      for (let i = 0; i < 20; i++) {
        const problem = generateMathProblem(10)
        expect(problem.options).toContain(problem.answer)
        expect(new Set(problem.options).size).toBe(4)
        expect(problem.prompt).toContain('?')
      }
    })

    it('generates requested number of math problems per level', () => {
      const problems = generateMathProblemsForLevel(3, 3)
      expect(problems).toHaveLength(3)
      problems.forEach(p => {
        expect(p.options).toContain(p.answer)
      })
    })
  })

  describe('pickWordForLevel', () => {
    it('picks difficulty 1 for levels 1-3, difficulty 2 for 4-7, difficulty 3 for 8-10', () => {
      expect(pickWordForLevel(1).difficulty).toBe(1)
      expect(pickWordForLevel(3).difficulty).toBe(1)
      expect(pickWordForLevel(5).difficulty).toBe(2)
      expect(pickWordForLevel(9).difficulty).toBe(3)
    })
  })

  describe('buildLevelChallenge', () => {
    it('builds classic unordered name challenge', () => {
      const challenge = buildLevelChallenge('name', 1, 'Mira')
      expect(challenge.mode).toBe('name')
      expect(challenge.ordered).toBe(false)
      expect(challenge.targetWord).toBe('MIRA')
    })

    it('builds math challenge with 3 problems', () => {
      const challenge = buildLevelChallenge('math', 2, 'Mira')
      expect(challenge.mode).toBe('math')
      expect(challenge.mathProblems).toHaveLength(3)
      expect(challenge.displayPrompt).toBe(challenge.mathProblems![0].prompt)
    })

    it('builds ordered German challenge with de-DE speech', () => {
      const challenge = buildLevelChallenge('german', 1, 'Mira')
      expect(challenge.ordered).toBe(true)
      expect(challenge.speechLang).toBe('de-DE')
      expect(challenge.targetWord).toBeTruthy()
    })

    it('builds ordered Russian challenge with ru-RU speech', () => {
      const challenge = buildLevelChallenge('russian', 1, 'Mira')
      expect(challenge.ordered).toBe(true)
      expect(challenge.speechLang).toBe('ru-RU')
      expect(challenge.targetWord).toBeTruthy()
    })

    it('alternates DE->RU on odd levels and RU->DE on even levels in bilingual mode', () => {
      const odd = buildLevelChallenge('bilingual', 1, 'Mira')
      expect(odd.speechLang).toBe('de-DE')
      expect(odd.displayPrompt).toContain('🇷🇺')

      const even = buildLevelChallenge('bilingual', 2, 'Mira')
      expect(even.speechLang).toBe('ru-RU')
      expect(even.displayPrompt).toContain('🇩🇪')
    })
  })

  describe('calculateStars', () => {
    it('awards 3 stars for a clean run', () => {
      expect(calculateStars(40, 0, 0)).toBe(3)
      expect(calculateStars(60, 1, 0)).toBe(3)
    })

    it('awards 2 stars for 1 dragon hit or 2 mistakes', () => {
      expect(calculateStars(40, 0, 1)).toBe(2)
      expect(calculateStars(40, 2, 0)).toBe(2)
    })

    it('awards minimum 1 star even with many mistakes and dragon hits', () => {
      expect(calculateStars(200, 10, 5)).toBe(1)
    })
  })
})
