import { BookAllResponse } from "./book_all.response";

export interface CareerOneResponse {
    id: number;
    name: string;
    visits: number;
    paginate: BookAllResponse;
}