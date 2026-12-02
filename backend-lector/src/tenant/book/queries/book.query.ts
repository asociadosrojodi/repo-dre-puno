export class BookQuery {
  private static pageSize = 16;

  static count(query: string) {
    return `
        SELECT COUNT(*) AS total
        FROM (${query}) results
        `;
  }

  static limit(query: string, page: number) {
    return `
        ${query}
        LIMIT ${this.pageSize}
        OFFSET ${page * this.pageSize}
        `;
  }

  static selectBooksByFavorite(
    dbTenant: string,
    bookIds: number[],
  ) {
    return `
        SELECT DISTINCT 
          tb.id, tb.categoryId, tb.title, tb.isBought, tb.isPrintable , 0 AS isAssigned, '${dbTenant}' AS dbSource
        FROM 
          book AS tb
        INNER JOIN book_career AS tbc ON tbc.bookId = tb.id
        WHERE 
          tb.id > 0
          AND tb.id IN (${bookIds.length > 0 ? bookIds : 0})
        ORDER BY 
          title ASC
        `;
  }
}
