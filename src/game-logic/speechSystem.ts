/**
 * Lightweight browser Web Speech API helper for German (de-DE) and Russian (ru-RU) pronunciation.
 * Safely no-ops in environments without speechSynthesis.
 */
export function speakWord(text: string, lang: 'de-DE' | 'ru-RU'): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return
  }

  try {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang
    utterance.rate = 0.88
    utterance.pitch = 1.05

    const voices = window.speechSynthesis.getVoices()
    const prefix = lang.split('-')[0].toLowerCase()
    const matchingVoice = voices.find(v => v.lang.toLowerCase().startsWith(prefix))
    if (matchingVoice) {
      utterance.voice = matchingVoice
    }

    window.speechSynthesis.speak(utterance)
  } catch {
    // Ignore speech errors on unsupported devices
  }
}
