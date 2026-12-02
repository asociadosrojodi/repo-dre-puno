import { CompleteBook } from '../book/models'

export interface InstitutionDTO {
  id?: number
  name: string
  ruc: string
  direction: string
  isUniversity: boolean
  isPublic: string
  subdomain?: string
  dbName?: string
  logo?: string
}

export interface ResponseCategory {
  page: number
  pageSize: number
  total: number
  categories: CategoryDTO[]
}

export interface CategoryDTO {
  id: number
  name: string
}

export interface FrontBookDTO {
  id: number
  editionId?: number
  title: string
  front?: string
  author?: AuthorDTO
}

export interface AuthorDTO {
  id?: number
  name: string
  lastname: string
}

export interface AuthorDTO {
  id?: number
  name: string
  lastname: string
}

export interface CareerDTO {
  id: number
  name: string
  visits?: number
  countBooks: number
}

export interface CareerResponse {
  page: number
  pageSize: number
  total: number
  careers: CareerDTO[]
}

export interface BookCareerDTO {
  id: number | null
  book: {
    id: number
    title: string
    categoryId: number
    edition: {
      id: number
      numberEdition: number
      author_edition: {
        id: number
        author: {
          name: string
          lastname: string
        }
      }[]
      file: {
        front?: string
      }
    }[]
  }
}

export interface AllBooksDTO {
  id?: number
  name: string
  visits: number
  countBooks: number
  books?: BooksResponse[]
}

export interface CareerBooksResponse {
  page: number
  pageSize: number
  total: number
  books: CompleteBook[]
}

export interface CareerRejectedBooksResponse {
  id: number
  name: string
  visits: null | number
  paginate: {
    page: number
    pageSize: number
    total: number
    books: CompleteBook[]
  }
}

export interface BooksResponse {
  id?: number
  title: string
  categoryId: number
  careers: {
    id: number
    name: string
  }[]
  editions: {
    id: number
    numberEdition: number
    description: string | null
    front: string | null
    authors: {
      id: number
      name: string
      lastname: string
    }[]
  }[]
}

export interface AssignedBooksDTO {
  booksId: number[]
}

export interface FullBookDTO {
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
