import { ReportKeys } from "./content"
import { CategorySendDTO } from "./utils/categories/models"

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


export type FilterGeneralReport = {
  careerIds: number[] | null,
  categoryIds: CategorySendDTO[] | null,
  isBought: boolean | null
}
export type InstitutionPeriod = {
  availableBooks: number,
  booksRead: number,
  institution: string,
  institutionId: number,
}

export type InstitutionPeriodDetail = {
  authors: string | null
  email: string | null
  institution : string
  institutionId: number
  title : string
  visitedAt: Date
  isbn : string
  numberPages: number
  numberEdition: number
  }
  export type FilterBooksByPeriodDetail={
    initDate: string
    endDate: string
    page: number
  }
export type FilterStudentsReport = {
  careerIds: number[] | null
}

export type MaterialBibliographyReport = {
  institutionIds: number[] | null
}

export type MaterialBibliography = {
  availableAssignedBooks : number
  availableBooks : number
  institution : string
  institutionId : number
  visitsBooksAssigned: number
  visitsBooksOwned : number
  visitsBooksTotal : number
}

export type ReportKeyValues = typeof ReportKeys[keyof typeof ReportKeys];

export interface ItemReport {
  name: string
  description: string
  key: ReportKeyValues
  icon: string
}