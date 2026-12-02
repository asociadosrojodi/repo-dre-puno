export interface BookDTO {
  id: string
  title: string
  createdAt: number
  updatedAt: string
  deletedAt: string | null
}

export interface Book {
  title: string
  editorial: string
  numberEdition: number
  isbn: string
  categoryName: string
  description: string
  source: string
  language: string
  date: string
  numberPages: number
  isBought: string
}

export interface editionBook {
  title: string
  edition: number
  isbn: string
}

export interface BookReport {
  data: Book[]
  pagination: {
    current: number
    pages: number
    total: number
  }
}

export interface DuplicatedBook {
  title: string
  isbn: string
  category: string
}

export interface DuplicatedBookReport {
  data: DuplicatedBook[]
  pagination: {
    current: number
    pages: number
    total: number
  }
}

export interface Career {
  value: number | undefined
  label: string
}

export interface CareerDTO {
  careers: {
    id: number
    name: string
  }[]
}

export interface Institution {
  value: number | undefined
  label: string
}

export interface InstitutionDTO {
  institutions: {
    id: number
    name: string
  }[]
}
export interface ReportDto {
  columns: { key: string; label: string }[]
  reportName: string
  reportId: number
  institutionId?: number
}
