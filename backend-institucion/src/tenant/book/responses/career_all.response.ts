import { BookAllResponse } from "./book_all.response";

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