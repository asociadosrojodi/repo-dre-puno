import * as pdfjsLib from 'pdfjs-dist'
import { PdfSearch, SearchResult } from './search'
import { PdfPage } from './pdf-page'

export class PdfDocument {
  readonly #instance: pdfjsLib.PDFDocumentProxy

  constructor(instance: pdfjsLib.PDFDocumentProxy) {
    this.#instance = instance
  }

  static async from(
    options:
      | {
          url: string
        }
      | {
          data: Uint8Array
        }
  ): Promise<PdfDocument> {
    // https://github.com/mozilla/pdf.js/blob/master/examples/components/pageviewer.js
    const loadingTask = pdfjsLib.getDocument({
      ...options,
      cMapUrl: '/node_modules/pdfjs-dist/cmaps/',
      cMapPacked: true,
      enableXfa: true,
    })
    const instance = await loadingTask.promise
    return new PdfDocument(instance)
  }

  async extractAllText(): Promise<string[]> {
    const pages: string[] = []

    // For each page
    for (var pageNum = 1; pageNum <= this.#instance.numPages; pageNum++) {
      const page = await this.#instance.getPage(pageNum)
      const pageText = await new PdfPage(page).getText()

      pages.push(...pageText)
    }

    return pages
  }

  async search(query: string): Promise<SearchResult[]> {
    const queryRegexp = PdfSearch.sanitizeQuery(query)

    return (await this.extractAllText()).reduce((results, pageText, index) => {
      results.push(
        ...PdfSearch.searchInPageText({
          pageNum: index + 1,
          pageText,
          query,
          queryRegExp: queryRegexp,
        })
      )
      return results
    }, <SearchResult[]>[])
  }

  get numPages(): number {
    return this.#instance.numPages
  }

  async getPage(pageNum: number): Promise<PdfPage> {
    return new PdfPage(await this.#instance.getPage(pageNum))
  }
}
