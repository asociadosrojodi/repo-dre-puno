import { Module, Role, User } from '@/common/store/models'

export interface BookDTO {
  id: string
  title: string
  createdAt: number
  updatedAt: string
  deletedAt: string | null
}

export interface FrontBookDTO {
  id: number
  categoryId?: number
  editionId?: number
  title: string
  front?: string | null
  author?: AuthorDTO
}

export interface FullBookDTOModel {
  id: number
  title: string
  categoryId: number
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

export interface FullBookDto {
  id: number
  categoryId: number
  editionId: number
  title: string
  front: string | null
  author: {
    name: string
    lastname: string
  }
}

export interface AuthorDTO {
  id?: number
  name: string
  lastname: string
}

export interface LastEditionBookDTO {
  id: number
  title: string
  edition: [
    {
      id: number
      numberEdition: number
      front: string
      author_edition: [
        {
          id: number
          authorId: number
          editionId: number
          author: {
            id: number
            name: string
            lastname: string
          }
        }
      ]
    }
  ]
}

export interface NewEditionDTO {
  id?: number
  bookId?: number
  numberEdition: number
  isbn: string
  editorial: string
  numberPages: number
  authorsId: number[]
  visits?: any | null
}

export interface EditEditionDTO {
  id?: number
  bookId?: number
  numberEdition: number
  isbn: string
  editorial: string
  numberPages: number
  authorsId: { label: string; value: number }[]
  visits?: any | null
}

export interface DublinFormDTO {
  // DublinForm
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

export interface BookEditionsDTO {
  id: number
  title: string
  categoryId: number
  editions: EditionDTO[]
}

export interface FileDTO {
  id: number
  editionId: number
  file: string
  isDownloadable: boolean
  front: string | null
}

export interface EditionDTO {
  id: number
  bookId: number
  numberEdition: number
  isbn: string
  editorial: string
  numberPages: number
  visits: null
  authors: {
    id: number
    name: string
    lastname: string
  }[]
  dublinCore: {
    id: number
    editionId: number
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
  } | null
  quote: {
    id: number
    editionId: number
    quote: string
    formatId: number
    format: string
  }[]
  file: FileDTO | null
}

export interface EditBookDTO {
  title: string
  categoryId: number
  careersId: number[]
}

// Estos dos modelos estan iguales a lo que viene de back
export interface BooksResponse {
  page: number
  pageSize: number
  total: number
  books: CompleteBook[]
}

export interface CompleteBook {
  id?: number
  title: string
  categoryId: number
  careers: {
    id: number
    name: string
  }[]
  isPrintable?: boolean
  isBought?: boolean
  editions: Array<BookEdition>
}

export interface BookEdition {
  id: number
  numberEdition: number
  description: string
  front: string
  authors: {
    id: number
    name: string
    lastname: string
  }[]
  rating: number
}

export interface Edition {
  id: number
  numberEdition: number
  isbn: string
  numberPages: number
  editorial: string
  authors: {
    label: string
    value: number
  }[]
}

export interface NewBooksResponse {
  page: number
  pageSize: number
  total: number
  books: FullBook[]
}

export interface FullBook {
  id: number
  title: string
  categoryId: number
  careers: {
    id: number
    name: string
  }[]
  lastEdition: Array<BookEdition>
}
