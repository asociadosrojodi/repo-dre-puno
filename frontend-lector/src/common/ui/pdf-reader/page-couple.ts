import { PdfPage } from './pdfjs/pdf-page'

export type PageCoupleMember = {
  pageNum: number
  pdfPage: PdfPage
}

export class PageCouple {
  constructor(
    public readonly first: PageCoupleMember,
    public readonly second: PageCoupleMember | null
  ) {}

  static build({
    first,
    second,
  }: {
    first: PageCoupleMember
    second: PageCoupleMember | null
  }): PageCouple {
    return new PageCouple(first, second)
  }

  async getText({
    isPortrait,
  }: {
    isPortrait: boolean
  }): Promise<string | undefined> {
    let text1 = ''
    let text2 = ''

    // Read current pages
    text1 = await this.first.pdfPage.getText()
    if (!isPortrait && this.second?.pdfPage) {
      text2 = await this.second.pdfPage.getText()
    }

    // Read if text exists
    if (text1.length + text2.length > 0) {
      return text1 + ' ' + text2
    }
  }
}
