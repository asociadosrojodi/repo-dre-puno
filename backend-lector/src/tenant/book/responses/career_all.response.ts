export interface CareerAllResponse {
    page: number;
    pageSize: number;
    total: number;
    careers: {
        id: number;
        name: string;
        visits: number;
        countBooks: number;
    }[]
}