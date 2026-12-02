import { AuthorResponse } from "./author.response";
import { DublinCoreResponse } from "./dublin_core.response";
import { FileResponse } from "./file.response";
import { QuoteResponse } from "./quote.response";

export interface EditionResponse {
    id?: number;
    bookId?: number;
    numberEdition: number;
    isbn: string;
    editorial: string;
    numberPages: number;
    visits: number;
    authors: AuthorResponse[],
    dublinCore: DublinCoreResponse,
    quotes: QuoteResponse[],
    file: FileResponse
}
