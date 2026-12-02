export interface SplitPdfResponse {
    numPages : number;
    metadata : PdfMetadata;
    base64 : string;
}

export interface PdfMetadata {
    title :string;
    author :string;
    subject :string;
    creator :string;
    keywords :string;
    producer :string;
    creationDate : Date;
    modificationDate : Date;
} 