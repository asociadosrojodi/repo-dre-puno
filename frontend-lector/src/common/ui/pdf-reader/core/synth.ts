export interface PdfReaderSpeechSynthesizer {
  speak(text: string): Promise<void>
  pause(): void
  resume(): void
  cancel(): void
}
