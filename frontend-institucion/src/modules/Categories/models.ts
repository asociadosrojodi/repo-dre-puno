export interface CategoryDTO {
  id: number
  name: string
}
export interface CategoryResponse {
  page: number
  pageSize: number
  total: number
  categories: CategoryDTO[]
}
