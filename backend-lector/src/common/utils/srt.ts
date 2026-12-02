export class Srt {
  static cleanSrt(srt: string) {
    srt = srt.toLowerCase()
    srt = srt.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    srt = srt.replace(/[^a-zA-Z0-9]/g, '')
    srt = srt.replace(/[\s+]/g, '')
    return srt
  }
}
