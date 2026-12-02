import { NewBook } from '@/common/store/models'

export interface CategoryDTO {
  id?: number
  name: string
}

export interface GeneralOption {
  value: number
  label: string
}

export interface CareerDTO {
  id?: number
  name: string
}

export interface AuthorDTO {
  id?: number
  name: string
  lastname: string
}

export interface ResumedBookDTO {
  id?: number
  title: string
  categoriesId: number[]
  careersId: number[]
}

export interface SendBookDTO {
  id?: number
  title: string
  categoryId: number
  careersId: number[]
  edition: {
    id?: number
    numberEdition: number
    isbn: string
    editorial: string
    numberPages: number
    authorsId: number[]
  }
}

export interface ResultBookDTO {
  book: {
    id?: number
    title: string
    categoryId: number
  }
  edition: {
    id?: number
    bookId?: number
    numberEdition: number
    isbn: string
    editorial: string
    numberPages: number
  }
}

export interface FullBookDTO {
  id: number
  title: string
  edition: [
    {
      id: number
      numberEdition: number
      author_edition: {
        id: number
        author: {
          name: string
          lastname: string
        }
      }[]
      dublin_core: {
        description: string
      } | null
      file: {
        front: string
      } | null
    }
  ]
}

export interface FullBookDTO {}

export interface EditionDTO {
  id?: number
  bookId: number
  numberEdition: number
  isbn: string
  editorial: string
  numberPages: number
  front: string
  authorsId: number[]
}

export interface GeneralFormDTO {
  title: number
  description: string
  editorial: string
  isbn: string
  numberEdition: number
  date: string
  numberPages: number
  careersId: number[]
  authorsId: number[]
  categoriesId: number[]
}

export interface DublinFormDTO {
  id?: number
  editionId?: number
  title: string
  keywords: string
  description: string
  source: string
  language: string
  relation: string
  coverage: string
  date: string
  resourceType: string
  format: string
  idResource: number
  creator: string
  editor: string
  collaborator: string
  rights: string
}

export interface QuoteDTO {
  editionId?: number
  quote: string
  format: string
}

export interface MultipleQuotesDTO {
  editionId: number
  quotes: QuoteDTO[]
}

export interface SelectDTO {
  careers: { id: number; name: string }[]
  categories: { id: number; name: string }[]
  authors: { id: number; name: string; lastname: string }[]
}

export interface SelectDTOTransformed {
  categories: { value: number; label: string }[]
  careers: { value: number; label: string }[]
  authors: { value: number; label: string }[]
}

export interface QuoteFormatDTO {
  id: number
  format: string
  disabled?: boolean
}

export interface SelectedQuoteDTO {
  // id: number
  // editionId: number
  // formatId: number
  // quote: string
  // quote_format: {
  //   id: number
  //   format: string
  // }
  id?: number
  editionId?: number
  quote: string
  formatId: number
  format: string
}

export interface QuotesDTO {
  editionId: number
  formatsId: number[]
}

export interface MultimediaForm {}
