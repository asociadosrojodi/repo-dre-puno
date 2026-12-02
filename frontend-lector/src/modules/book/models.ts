export interface CommentsResponse {
  page: number
  pageSize: number
  total: number
  comments: Array<CommentDTO>
}
export interface CommentDTO {
  id: number | null
  student: string
  comment: string
  ago: string
  replyId: number | null
  avatar: string | null
  showAnswers: boolean
  answers: Array<CommentDTO>
}

export interface CommentResponse {
  page: 0
  pageSize: 10
  total: 1
  comments: CommentDTO[]
}

export interface CareerDTO {
  id: number
  name: string
}

export interface EditionDTO {
  id: number
  bookId: number
  numberEdition: number
  isbn: string
  editorial: string
  numberPages: number
  visits: null
  authors: AuthorDTO[]
  dublinCore: DublinDTO
  quotes: QuoteDTO[]
  file: FileDTO
}

export interface BookDetails {
  id: number
  title: string
  author: string
  category: string
  isbn: string
  editorial: string
  edition: number
  date?: string
  numberPages: number
  description: string
  dublin?: DublinDTO
  quotes?: Quote[]
  editions: Edition[]
  cover?: string | null
  isAssigned: boolean
  editionId: number
}

export interface Author {
  name: string
}

export interface Quote {
  format: string
  quote: string
}

export interface Edition {
  id: number
  title: string
  numberEdition: number
  rating: number
  isbn: string
  language: string
}

export interface DublinDTO {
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
  idResource: string
  creator: string
  editor: string
  collaborator: string
  rights: string
}

export interface AuthorDTO {
  id: number
  name: string
  lastname: string
}

export interface QuoteDTO {
  id: number
  quote: string
  formatId: number
  format: string
}

export interface FileDTO {
  id: number
  editionId: number
  file: string
  isDownloadable: boolean
  front: string
  createdAt: string
  updatedAt: string
  deletedAt: null
}

//Nuevas interfaces

export interface BookDTO {
  id: number
  isAssigned: boolean
  title: string
  categoryId: number
  careers: {
    id: number
    name: string
  }[]
  category: {
    id: number
    name: string
  }
  lastEdition: {
    id: number
    numberEdition: number
    rating: number
    isbn: string
    description: string
    front: string | null
    social_networks?: {
      whatsapp: string
      twitter: string
      facebook: string
    }
    authors: {
      id: number
      name: string
      lastname: string
    }[]
  }
}

export interface BookDetailsDTO {
  id: number
  isAssigned: boolean
  isFavorite: boolean
  title: string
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
    numberEdition: number
    rating: number
    isbn: string
    editorial: string
    numberPages: number
    visits: number
    social_networks?: {
      whatsapp: string
      twitter: string
      facebook: string
    }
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
      idResource: string
      creator: string
      editor: string
      collaborator: string
      rights: string
    }
    quotes: {
      id: number
      format: string
      quote: string
    }[]

    // file: {
    //   id: number
    //   file: string
    //   isDownloadable: boolean
    // }
    front: string
    uuid: string
  }
  oldEditions: {
    id: number
    title: string
    numberEdition: number
    rating: number
    isbn: string
    language: string
  }[]
}

export interface TopBook {
  id: number
  isAssigned: boolean
  title: string
  categoryId: number
  careers: {
    id: number
    name: string
  }[]
  category: {
    id: number
    name: string
  }

  lastEdition: {
    id: number
    numberEdition: number
    isbn: string
    rating: number
    description: string
    front: string
    social_networks?: {
      whatsapp: string
      twitter: string
      facebook: string
    }
    authors: {
      id: number
      name: string
      lastname: string
    }[]
  }
}

export interface Metadata {
  image: string | null
  title: string
  description: string
  type: string
}
