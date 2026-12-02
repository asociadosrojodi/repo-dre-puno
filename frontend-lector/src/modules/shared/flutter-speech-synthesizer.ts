import { PdfReaderSpeechSynthesizer } from '@/common/ui/pdf-reader/core/synth'
import { FlutterWebView } from './flutter-webview'

export class FlutterSpeechSynthesizer implements PdfReaderSpeechSynthesizer {
  static get isAvailable() {
    return FlutterWebView.isAvailable
  }

  async speak(text: string): Promise<void> {
    await FlutterWebView.callHandler('speak', [text])
    // return new Promise((res) => setTimeout(res, 3000))
  }

  async pause(): Promise<void> {
    await FlutterWebView.callHandler('pause', [])
  }

  async resume(): Promise<void> {
    await FlutterWebView.callHandler('resume', [])
  }

  // TODO: This function is not used, should be removed
  async cancel(): Promise<void> {
    await FlutterWebView.callHandler('cancel', [])
  }
}
