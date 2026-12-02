// import * as pdfjsLib from 'pdfjs-dist'

export interface PdfReaderBookmark {
  id?: number
  pageNum: number
  createdAt: Date
}

export interface PdfReaderComment {
  id: number
  content: string
}

export interface PdfReaderCommentSet {
  pageNum: number
  comments: PdfReaderComment[]
}

export interface PdfReaderQuote {
  id: number
  format: string
  quote: string
}

// export type PdfReaderData =
//   | Uint8Array
//   | {
//       totalPages: number
//       parts: {
//         startPage: number
//         endPage: number
//         data: Uint8Array | null
//       }[]
//     }
