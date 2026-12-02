// const CHARACTER_LIMIT = 200
const CHARACTER_LIMIT = 120

const findFirstDelimiter = (text: string) => {
  let index: number

  // Split by common phrase delimiters
  index = text.search(/[:!?.;]+/)
  if (index !== -1 && index <= CHARACTER_LIMIT) {
    return index
  }

  // Coludn't split by priority characters, try commas
  index = text.search(/[,]+/)
  if (index !== -1 && index <= CHARACTER_LIMIT) {
    return index
  }

  // Couldn't split by normal characters, then we use spaces
  let length = 0
  let words = text.split(' ')
  for (let i = 0; i < words.length; i++) {
    if (length + 1 + words[i].length > CHARACTER_LIMIT) break
    length += (i === 0 ? 0 : 1) + words[i].length
  }

  return length - 1
}

// https://stackoverflow.com/a/43459662/11026079
function buildMultipartText(text: string): string[] {
  //Support for multipart text (there is a limit on characters)
  if (text.length <= CHARACTER_LIMIT) {
    return [text]
  }

  const multipartText = []

  let auxCopy = `${text}`
  while (auxCopy.length > CHARACTER_LIMIT) {
    const delimiterIndex = findFirstDelimiter(auxCopy)
    const nextPartIndex = delimiterIndex + 1
    const part = auxCopy.slice(0, nextPartIndex)
    multipartText.push(part)
    auxCopy = auxCopy.slice(nextPartIndex, auxCopy.length)
  }

  // Add the remaining text
  if (auxCopy.length > 0) {
    multipartText.push(auxCopy)
  }

  return multipartText
}

export class SpeechSythesizer {
  #synth: SpeechSynthesis | undefined = window.speechSynthesis

  // static get isAvailable() {
  //   if (window.speechSynthesis === undefined) {
  //     return false
  //   }
  //   const speechSynthesisVoices = window.speechSynthesis.getVoices()
  //   return speechSynthesisVoices.length > 0
  // }

  static isAvailable(): Promise<boolean> {
    if (window.speechSynthesis === undefined) {
      return Promise.resolve(false)
    }
    return new Promise((resolve) => {
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        resolve(window.speechSynthesis.getVoices().length > 0)
      })
      if (window.speechSynthesis.getVoices().length > 0) {
        resolve(true)
      }
    })
  }

  #getVoice() {
    if (!SpeechSythesizer.isAvailable)
      throw new Error(
        '[SpeechSythesisController] SpeechSynthesis not supported'
      )
    const voices = this.#synth!.getVoices()
    if (voices.length === 0) {
      throw new Error('[SpeechSythesisController] No voice founded')
    }
    const spanishVoices = voices.filter(({ lang }) => lang.startsWith('es'))
    if (spanishVoices.length > 0) {
      let aux: SpeechSynthesisVoice | undefined

      // Edge
      aux = spanishVoices.find(({ lang }) => lang.endsWith('PE'))
      if (aux) return aux

      // Chrome
      aux = spanishVoices.find(({ lang }) => lang === 'es-US')
      if (aux) return aux

      // Firefox
      aux = spanishVoices.find(({ name }) => name === 'Spanish (Latin America)')
      if (aux) return aux

      return spanishVoices[0]
    }

    return voices[0]
  }

  async speak(text: string) {
    if (!SpeechSythesizer.isAvailable)
      throw new Error(
        '[SpeechSythesisController] SpeechSynthesis not supported'
      )

    const multipartText = buildMultipartText(text)
    let synth = window.speechSynthesis
    synth.cancel()
    for (let i = 0; i < multipartText.length; i++) {
      await new Promise<void>((resolve, reject) => {
        const utterance = new SpeechSynthesisUtterance(multipartText[i])

        utterance.voice = this.#getVoice()
        utterance.pitch = 1 // step: 0.1; range: 0 - 2
        utterance.rate = 1 // step: 0.1; range: 0.5 - 2
        utterance.onend = () => resolve()
        utterance.onerror = () => reject()

        console.log(utterance)
        synth.speak(utterance)
      })
    }
  }

  pause() {
    if (!SpeechSythesizer.isAvailable)
      throw new Error(
        '[SpeechSythesisController] SpeechSynthesis not supported'
      )
    this.#synth!.pause()
  }

  resume() {
    if (!SpeechSythesizer.isAvailable)
      throw new Error(
        '[SpeechSythesisController] SpeechSynthesis not supported'
      )
    this.#synth!.resume()
  }

  cancel() {
    if (!SpeechSythesizer.isAvailable)
      throw new Error(
        '[SpeechSythesisController] SpeechSynthesis not supported'
      )
    this.#synth!.cancel()
  }
}
