import { PdfReaderBookmark } from '@/common/ui/pdf-reader/models'

export interface MarksAndComments {
  markers: Array<PdfReaderBookmark>
  comments: Array<CommentGroup>
}

export interface CommentGroup {
  page: string
  list: Array<Comment>
}

export interface Comment {
  id?: number
  comment: string
}

export interface BookInfo {
  bookId: number
  isPrintable: boolean
  numberOfPages: number
  titlePdf: string
  title: string
}

export interface BookPageText {
  pageIndex: number
  formattedContent: string
}
