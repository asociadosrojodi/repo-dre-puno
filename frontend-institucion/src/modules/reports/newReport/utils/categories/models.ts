
export interface ResponseCategory {
    page: number
    pageSize: number
    total: number
    categories: CategoryDTO[]
}

export interface CategoryDTO {
    id: number
    name: string
    countBooks: number
    source:string
    position:number
}
export interface CategorySendDTO{
    id: number
    source:string
}