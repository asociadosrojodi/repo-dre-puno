export class BookAllResponse {
    page: number;
    pageSize: number;
    total: number;
    books: {
        id: number;
        title: string;
        categoryId: number;
        careers: {
            id: number;
            name: string;
        }[];
        editions: {
            id: number;
            numberEdition: number;
            description: string;
            front: string;
            authors: {
                id: number;
                name: string;
                lastname: string;
            }[];
        }[];
    }[];
}