export interface SelectDTO {
  categories: { id?: number; name: string, isAssigned: boolean }[]
  careers: { id?: number; name: string }[]
  authors: { id: number; name: string; lastname: string }[]
}

export interface AllBooksDTO {
  page: number
  pageSize: number
  total: number
  books: BookDTO[]
}

export interface BookDTO {
  id: number
  isAssigned: boolean
  title: string
  categoryId: number
  category: {
    id: number
    name: string
  }
  careers: {
    id: number
    name: string
  }[]
  lastEdition: {
    id: number
    isbn: string;
    numberEdition: number
    rating: number
    description: string
    front: string
    authors: {
      id: number
      name: string
      lastname: string
    }[]
  }
}
