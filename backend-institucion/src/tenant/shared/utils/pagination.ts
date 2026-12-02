export class Pagination {
  static paginate = <T>(query: T, { page, pageSize }: { page: number; pageSize: number }) => {
    const offset = page * pageSize;
    const limit = pageSize;

    return {
      ...query,
      offset,
      limit,
    };
  };

  static getNumPages = (total: number, pageSize: number): number => {
    return Math.ceil(total / pageSize);
  };

  static getListNumberPage = (total: number, pageSize: number): number[] => {
    const perPage = this.getNumPages(total, pageSize);
    let list: number[] = [];
    Array.from({ length: perPage }).forEach((_, i) => {
      list.push(i + 1);
    });
    return list;
  };
}

export interface PaginationModel {
  numPages: number;
  total: number;
  currentPage?: number;
}
