import { GameMode, LevelChallenge, MathProblem, WordEntry } from '../types/game.types'

/**
 * Curated vocabulary for 2nd grade (8 y.o.) in German Grundschule + Russian bilingual learning.
 * Includes German orthography (ie, ei, sch, ch, ck, tz, ä, ö, ü) and Russian orthography (жи-ши, ча-ща, безударные).
 */
export const WORD_BANK: WordEntry[] = [
  // Difficulty 1 (short, 4-5 letters)
  { emoji: '🐻', de: 'BÄR', deArticle: 'der Bär', ru: 'МИШКА', ruDisplay: 'Мишка', difficulty: 1 },
  { emoji: '🦊', de: 'FUCHS', deArticle: 'der Fuchs', ru: 'ЛИСА', ruDisplay: 'Лиса', difficulty: 1 },
  { emoji: '🐱', de: 'KATZE', deArticle: 'die Katze', ru: 'КОШКА', ruDisplay: 'Кошка', difficulty: 1 },
  { emoji: '☀️', de: 'SONNE', deArticle: 'die Sonne', ru: 'СОЛНЦЕ', ruDisplay: 'Солнце', difficulty: 1 },
  { emoji: '🌸', de: 'BLUME', deArticle: 'die Blume', ru: 'ЦВЕТОК', ruDisplay: 'Цветок', difficulty: 1 },
  { emoji: '🍎', de: 'APFEL', deArticle: 'der Apfel', ru: 'ЯБЛОКО', ruDisplay: 'Яблоко', difficulty: 1 },
  { emoji: '🐝', de: 'BIENE', deArticle: 'die Biene', ru: 'ПЧЕЛА', ruDisplay: 'Пчела', difficulty: 1 },
  { emoji: '⭐', de: 'STERN', deArticle: 'der Stern', ru: 'ЗВЕЗДА', ruDisplay: 'Звезда', difficulty: 1 },
  { emoji: '🐭', de: 'MAUS', deArticle: 'die Maus', ru: 'МЫШКА', ruDisplay: 'Мышка', difficulty: 1 },
  { emoji: '🦔', de: 'IGEL', deArticle: 'der Igel', ru: 'ЁЖИК', ruDisplay: 'Ёжик', difficulty: 1 },

  // Difficulty 2 (medium, 5-7 letters)
  { emoji: '🏫', de: 'SCHULE', deArticle: 'die Schule', ru: 'ШКОЛА', ruDisplay: 'Школа', difficulty: 2 },
  { emoji: '🐉', de: 'DRACHE', deArticle: 'der Drache', ru: 'ДРАКОН', ruDisplay: 'Дракон', difficulty: 2 },
  { emoji: '🦄', de: 'EINHORN', deArticle: 'das Einhorn', ru: 'ЕДИНОРОГ', ruDisplay: 'Единорог', difficulty: 2 },
  { emoji: '🐞', de: 'KÄFER', deArticle: 'der Käfer', ru: 'ЖУК', ruDisplay: 'Жук', difficulty: 2 },
  { emoji: '🥛', de: 'MILCH', deArticle: 'die Milch', ru: 'МОЛОКО', ruDisplay: 'Молоко', difficulty: 2 },
  { emoji: '🐶', de: 'HUND', deArticle: 'der Hund', ru: 'СОБАКА', ruDisplay: 'Собака', difficulty: 2 },
  { emoji: '🐄', de: 'KUH', deArticle: 'die Kuh', ru: 'КОРОВА', ruDisplay: 'Корова', difficulty: 2 },
  { emoji: '🌈', de: 'REGEN', deArticle: 'der Regen', ru: 'РАДУГА', ruDisplay: 'Радуга', difficulty: 2 },
  { emoji: '🦉', de: 'EULE', deArticle: 'die Eule', ru: 'СОВА', ruDisplay: 'Сова', difficulty: 2 },
  { emoji: '🐰', de: 'HASE', deArticle: 'der Hase', ru: 'ЗАЯЦ', ruDisplay: 'Заяц', difficulty: 2 },

  // Difficulty 3 (longer / trickier spelling for 2. Klasse)
  { emoji: '🍓', de: 'ERDBEERE', deArticle: 'die Erdbeere', ru: 'КЛУБНИКА', ruDisplay: 'Клубника', difficulty: 3 },
  { emoji: '🦋', de: 'FALTER', deArticle: 'der Falter', ru: 'БАБОЧКА', ruDisplay: 'Бабочка', difficulty: 3 },
  { emoji: '🏰', de: 'SCHLOSS', deArticle: 'das Schloss', ru: 'ЗАМОК', ruDisplay: 'Замок', difficulty: 3 },
  { emoji: '📖', de: 'MÄRCHEN', deArticle: 'das Märchen', ru: 'СКАЗКА', ruDisplay: 'Сказка', difficulty: 3 },
  { emoji: '🦒', de: 'GIRAFFE', deArticle: 'die Giraffe', ru: 'ЖИРАФ', ruDisplay: 'Жираф', difficulty: 3 },
  { emoji: '❄️', de: 'SCHNEE', deArticle: 'der Schnee', ru: 'СНЕЖИНКА', ruDisplay: 'Снежинка', difficulty: 3 },
  { emoji: '🧁', de: 'KUCHEN', deArticle: 'der Kuchen', ru: 'ПИРОГ', ruDisplay: 'Пирог', difficulty: 3 },
  { emoji: '🐢', de: 'KRÖTE', deArticle: 'die Kröte', ru: 'ЧЕРЕПАХА', ruDisplay: 'Черепаха', difficulty: 3 },
]

function randomInt(min: number, max: number, rng: () => number = Math.random): number {
  return Math.floor(rng() * (max - min + 1)) + min
}

function generateDistractors(answer: number, count: number, minVal: number, maxVal: number, rng: () => number = Math.random): number[] {
  const distractors = new Set<number>()
  const offsets = [-10, -5, -3, -2, -1, 1, 2, 3, 5, 10]

  let attempts = 0
  while (distractors.size < count && attempts < 100) {
    attempts++
    const offset = offsets[Math.floor(rng() * offsets.length)]
    const candidate = answer + offset
    if (candidate !== answer && candidate >= minVal && candidate <= maxVal) {
      distractors.add(candidate)
    }
  }

  // Fallback linear scan if range is tight
  let fallback = Math.max(minVal, answer - 1)
  while (distractors.size < count) {
    if (fallback !== answer && fallback >= minVal) {
      distractors.add(fallback)
    }
    fallback++
    if (fallback > maxVal + 10) fallback = minVal
  }

  return Array.from(distractors).slice(0, count)
}

function shuffleWithRng<T>(items: T[], rng: () => number = Math.random): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/**
 * Generates a single 2nd-grade math problem scaled by level (1-10):
 * - Levels 1-3: addition & subtraction within 20
 * - Levels 4-6: addition & subtraction within 100
 * - Levels 7-8: Einmaleins (multiplication by 2, 3, 4, 5, 10)
 * - Levels 9-10: Mix of multiplication (up to 9x9) & missing-addend equations (e.g. 14 + ? = 22)
 */
export function generateMathProblem(level: number, rng: () => number = Math.random): MathProblem {
  let prompt = ''
  let answer = 0
  let minOpt = 0
  let maxOpt = 30

  if (level <= 3) {
    const isAdd = rng() < 0.55
    if (isAdd) {
      const a = randomInt(3, 12, rng)
      const b = randomInt(2, 20 - a, rng)
      answer = a + b
      prompt = `${a} + ${b} = ?`
    } else {
      const a = randomInt(8, 20, rng)
      const b = randomInt(2, a - 1, rng)
      answer = a - b
      prompt = `${a} − ${b} = ?`
    }
    minOpt = 0
    maxOpt = 25
  } else if (level <= 6) {
    const isAdd = rng() < 0.5
    if (isAdd) {
      const a = randomInt(12, 65, rng)
      const b = randomInt(5, 99 - a, rng)
      answer = a + b
      prompt = `${a} + ${b} = ?`
    } else {
      const a = randomInt(25, 95, rng)
      const b = randomInt(5, a - 5, rng)
      answer = a - b
      prompt = `${a} − ${b} = ?`
    }
    minOpt = 1
    maxOpt = 100
  } else if (level <= 8) {
    const factors = [2, 3, 4, 5, 10]
    const a = factors[Math.floor(rng() * factors.length)]
    const b = randomInt(2, 10, rng)
    answer = a * b
    prompt = `${a} × ${b} = ?`
    minOpt = 2
    maxOpt = 100
  } else {
    const roll = rng()
    if (roll < 0.5) {
      const a = randomInt(3, 9, rng)
      const b = randomInt(3, 9, rng)
      answer = a * b
      prompt = `${a} × ${b} = ?`
      minOpt = 4
      maxOpt = 90
    } else {
      const a = randomInt(10, 45, rng)
      answer = randomInt(5, 30, rng)
      const sum = a + answer
      prompt = `${a} + ? = ${sum}`
      minOpt = 1
      maxOpt = 50
    }
  }

  const distractors = generateDistractors(answer, 3, minOpt, maxOpt, rng)
  const options = shuffleWithRng([answer, ...distractors], rng)

  return { prompt, answer, options }
}

export function generateMathProblemsForLevel(level: number, count: number = 3, rng: () => number = Math.random): MathProblem[] {
  const problems: MathProblem[] = []
  const seenPrompts = new Set<string>()
  let attempts = 0

  while (problems.length < count && attempts < 40) {
    attempts++
    const p = generateMathProblem(level, rng)
    if (!seenPrompts.has(p.prompt)) {
      seenPrompts.add(p.prompt)
      problems.push(p)
    }
  }

  while (problems.length < count) {
    problems.push(generateMathProblem(level, rng))
  }

  return problems
}

export function pickWordForLevel(level: number, rng: () => number = Math.random): WordEntry {
  const targetDifficulty: 1 | 2 | 3 = level <= 3 ? 1 : level <= 7 ? 2 : 3
  const pool = WORD_BANK.filter(w => w.difficulty === targetDifficulty)
  const source = pool.length > 0 ? pool : WORD_BANK
  return source[Math.floor(rng() * source.length)]
}

/**
 * Builds the challenge definition for a given mode & level.
 */
export function buildLevelChallenge(
  mode: GameMode,
  level: number,
  playerName: string,
  rng: () => number = Math.random
): LevelChallenge {
  if (mode === 'name') {
    const cleanName = playerName.trim().toUpperCase() || 'MIRA'
    return {
      mode: 'name',
      ordered: false,
      targetWord: cleanName,
      displayPrompt: cleanName,
      emoji: '✨',
      hintText: 'Собери все буквы своего имени!',
    }
  }

  if (mode === 'math') {
    const mathProblems = generateMathProblemsForLevel(level, 3, rng)
    return {
      mode: 'math',
      ordered: false,
      displayPrompt: mathProblems[0].prompt,
      emoji: '🔢',
      hintText: 'Найди правильный ответ в лабиринте!',
      mathProblems,
    }
  }

  const word = pickWordForLevel(level, rng)

  if (mode === 'german') {
    return {
      mode: 'german',
      ordered: true,
      targetWord: word.de,
      displayPrompt: `${word.emoji} ${word.deArticle}`,
      emoji: word.emoji,
      speechText: word.deArticle,
      speechLang: 'de-DE',
      hintText: `Собери немецкое слово по порядку! (${word.ruDisplay})`,
    }
  }

  if (mode === 'russian') {
    return {
      mode: 'russian',
      ordered: true,
      targetWord: word.ru,
      displayPrompt: `${word.emoji} ${word.ruDisplay}`,
      emoji: word.emoji,
      speechText: word.ruDisplay,
      speechLang: 'ru-RU',
      hintText: `Собери русское слово по порядку! (${word.deArticle})`,
    }
  }

  // Bilingual mode: odd levels DE -> RU, even levels RU -> DE
  const deToRu = level % 2 === 1
  if (deToRu) {
    return {
      mode: 'bilingual',
      ordered: true,
      targetWord: word.ru,
      displayPrompt: `${word.emoji} ${word.deArticle} → 🇷🇺 ?`,
      emoji: word.emoji,
      speechText: word.deArticle,
      speechLang: 'de-DE',
      hintText: `Переведи «${word.deArticle}» на русский и собери по буквам!`,
    }
  } else {
    return {
      mode: 'bilingual',
      ordered: true,
      targetWord: word.de,
      displayPrompt: `${word.emoji} ${word.ruDisplay} → 🇩🇪 ?`,
      emoji: word.emoji,
      speechText: word.ruDisplay,
      speechLang: 'ru-RU',
      hintText: `Переведи «${word.ruDisplay}» на немецкий и собери по буквам!`,
    }
  }
}

export function calculateStars(completionTimeSeconds: number, mistakes: number, dragonHits: number): number {
  let stars = 3
  if (dragonHits >= 1 || mistakes >= 2) stars -= 1
  if (dragonHits >= 2 || mistakes >= 5 || completionTimeSeconds > 120) stars -= 1
  return Math.max(1, stars)
}
