import { BookAllResponse } from "./book_all.response";

export interface CategoryOneResponse {
    id: number;
    name: string;
    paginate: BookAllResponse;
}