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
  careers: {
    id: number
    name: string
  }[]
  lastEdition: {
    id: number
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
