export interface CategoryAllResponse {
    page: number;
    pageSize: number;
    total: number;
    categories: {
        id: number;
        name: string;
        countBooks: number;
    }[]
}