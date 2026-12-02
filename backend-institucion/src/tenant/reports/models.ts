export interface BookItemReport {
  id: string;
  title: string;
  editions: number;

  details: Array<EditionItemReport>;
  career: Array<string>;
}

export interface EditionItemReport {
  title: string;
  edition: string;
  isbn: string;
}

export interface BookReport {
  data: Array<BookItemReport>;
  pagination: {
    current: number;
    pages: number;
    total: number;
  };
}

export interface DuplicatedBook {
  title: string;
  isbn: string;
  category: string;
}

export interface DuplicatedBookReport {
  data: DuplicatedBook[];
  pagination: {
    current: number;
    pages: number;
    total: number;
  };
}

export type  DownloadGeneralReportFilter = Omit<GeneralReportFilter, 'page'>;
export type DownloadStudentsReportFilter = Omit<FilterStudentsReport, 'page'>;
export type DownloadBooksByPeriodReport=Omit<booksByPeriodReport,'page'>
export type booksByPeriodReport={
  page: number
  initDate: string
  endDate: string
}
export interface GeneralReportFilter {
  page: number;
  careerIds: number[] | null,
  categoryIds: CategoryDTO[] | null,
  isBought: boolean | null
}
export type FilterStudentsReport = {
  page: number
  careerIds: number[] | null
}

export interface CategoryDTO{
  id: number;
  source: string;
}