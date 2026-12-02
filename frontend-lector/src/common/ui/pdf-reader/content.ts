// import { Environment } from '@/common/services/environment'
import { Subject } from 'rxjs'
import { PdfSearch, SearchResult } from './pdfjs/search'
import { PdfDocument } from './pdfjs/pdf-document'
import { PdfPage } from './pdfjs/pdf-page'

export interface PdfReaderContentPart {
  startPage: number
  endPage: number
  pdfDoc: PdfDocument | null
}

const build = async (
  params:
    | {
        totalPages: number
        parts: {
          startPage: number
          endPage: number
          data: Uint8Array | null
        }[]
      }
    | Uint8Array
    | string
): Promise<PdfReaderContent> => {
  let totalPages: number
  let parts: PdfReaderContentPart[]

  const buildFromPdfDoc = (
    pdfDoc: PdfDocument
  ): [number, PdfReaderContentPart[]] => {
    return [
      pdfDoc.numPages,
      [
        {
          startPage: 1,
          endPage: pdfDoc.numPages,
          pdfDoc: pdfDoc,
        },
      ],
    ]
  }

  if (typeof params === 'string') {
    // const pdfDoc = await getPdfDocument({ url: params })
    const pdfDoc = await PdfDocument.from({ url: params })
    const args = buildFromPdfDoc(pdfDoc)
    totalPages = args[0]
    parts = args[1]
  } else if (params instanceof Uint8Array) {
    const pdfDoc = await PdfDocument.from({ data: params })
    const args = buildFromPdfDoc(pdfDoc)
    totalPages = args[0]
    parts = args[1]
  } else {
    totalPages = params.totalPages
    parts = await Promise.all(
      params.parts.map(
        (p) =>
          new Promise<PdfReaderContentPart>(async (res) => {
            res({
              startPage: p.startPage,
              endPage: p.endPage,
              pdfDoc:
                p.data !== null
                  ? await PdfDocument.from({ data: p.data })
                  : null,
            })
          })
      )
    )
  }

  return new PdfReaderContent(totalPages, parts)
}

const initEmpty = ({
  partSize,
  totalPages,
}: {
  partSize: number
  totalPages: number
}): Promise<PdfReaderContent> => {
  let counter = 0
  const parts: { startPage: number; endPage: number; data: null }[] = []
  while (counter < totalPages) {
    parts.push({
      startPage: counter + 1,
      endPage:
        counter + partSize < totalPages ? counter + partSize : totalPages,
      data: null,
    })
    counter += partSize
  }

  return build({
    totalPages,
    parts,
  })
}

export class PdfReaderContent {
  readonly totalPages: number

  readonly #parts: PdfReaderContentPart[]

  readonly #loadedPartSubject = new Subject<{
    startPage: number
    endPage: number
  }>()

  #pagesText?: string[]

  constructor(totalPages: number, parts: PdfReaderContentPart[]) {
    this.totalPages = totalPages
    this.#parts = parts
  }

  static build = build

  static initEmpty = initEmpty

  getNumberOfParts(): number {
    return this.#parts.length
  }

  getPart(index: number): { startPage: number; endPage: number } {
    return {
      startPage: this.#parts[index].startPage,
      endPage: this.#parts[index].endPage,
    }
  }

  getParts() {
    return this.#parts
  }

  async getPage(pageNum: number): Promise<PdfPage | null> {
    const part = this.#parts.find(
      (p) => p.startPage <= pageNum && p.endPage >= pageNum
    )
    if (!(part && part.pdfDoc)) {
      return null
    }
    const partPageNum = pageNum - part.startPage + 1
    return await part.pdfDoc.getPage(partPageNum)
  }

  async hasText(): Promise<boolean> {
    for (let i = 0; i < this.#parts.length; i++) {
      const pdfDoc = this.#parts[i]?.pdfDoc
      if (pdfDoc) {
        for (let i = 1; i <= pdfDoc.numPages; i++) {
          const page = await pdfDoc.getPage(i)
          if (await page.hasText()) {
            return true
          }
        }
      }
    }
    return false
  }

  async search(query: string): Promise<SearchResult[]> {
    if (this.#pagesText !== undefined) {
      return PdfSearch.searchInPagesText({
        pages: this.#pagesText,
        query: query,
      })
    }
    let results = <SearchResult[]>[]
    for (let i = 0; i < this.#parts.length; i++) {
      const { startPage, pdfDoc } = this.#parts[i]
      if (pdfDoc) {
        const pageResults = await pdfDoc.search(query)
        const partResults = pageResults.map((value) => ({
          ...value,
          pageNum: startPage - 1 + value.pageNum,
        }))
        results = [...results, ...partResults]
      }
    }
    return results
  }

  async loadPart(index: number, data: Uint8Array): Promise<void> {
    this.#parts[index].pdfDoc = await PdfDocument.from({ data })

    // if (this.partLoadEvent) {
    this.#loadedPartSubject.next(this.#parts[index])
    // }
  }

  get partLoadEvent() {
    return this.#loadedPartSubject.asObservable()
  }

  loadText(pagesText: string[]): void {
    if (pagesText.length !== this.totalPages) {
      // TODO: Se debe revisar la excepcion, no permite visualizar el libro cuando
      // throw new Error('[PdfReaderContent] Wrong length')
      console.warn('[PdfReaderContent] Wrong length')
      return
    }
    this.#pagesText = pagesText
  }
}
