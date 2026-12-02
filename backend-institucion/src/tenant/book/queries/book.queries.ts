import { Srt } from '@/tenant/shared/utils/srt';

export class BookQueries {
  static pageSize = 16;

  static limit = (query: string, page: number) => {
    return Srt.queryInLine(`
    ${query}
    LIMIT ${this.pageSize}
    OFFSET ${this.pageSize * page};
    `);
  };

  static count = (query: string) => {
    return Srt.queryInLine(`
    SELECT COUNT(*) AS total
    FROM (${query}) results;
    `);
  };

  static allBooks = (conditions: {
    ids?: number[];
    notIds?: number[];
    search?: string;
    categoryId?: number;
  }) => {
    const { ids, notIds, search, categoryId } = conditions;
    const filterId = ids?.length ? `AND b.id IN (${ids.join(',')})` : '';
    const filterNotId = notIds?.length ? `AND b.id NOT IN (${notIds.join(',')})` : '';
    const filterTitle = search ? `AND b.title LIKE '%${search}%'` : '';
    const filterCategory = categoryId ? `AND b.categoryId = ${categoryId}` : '';

    return Srt.queryInLine(`
    SELECT 
      b.id,
      b.title,
      b.categoryId
    FROM book b
    INNER JOIN edition e ON b.id = e.bookId AND e.deletedAt IS NULL
    WHERE 
      b.deletedAt IS NULL
      ${filterId}
      ${filterNotId}
      ${filterTitle}
      ${filterCategory}
    GROUP BY b.id
    ORDER BY b.title ASC
    `);
  };

  static allCareers = (bookIds: number[]) => {
    return Srt.queryInLine(`
    SELECT 
      bc.bookId,
      c.id,
      c.name
    FROM book_career bc
    INNER JOIN career c ON bc.careerId = c.id AND c.deletedAt IS NULL
    WHERE bc.bookId IN (${bookIds.join(',')})
    ORDER BY c.name ASC
    `);
  };

  static allEditions = (bookIds: number[]) => {
    return Srt.queryInLine(`
    SELECT 
      e.bookId,
      e.id,
      e.numberEdition,
      e.rating,
      d.description,
      f.front
    FROM edition e
    LEFT JOIN dublin_core d ON e.id = d.editionId AND d.deletedAt IS NULL
    LEFT JOIN file f ON e.id = f.editionId AND f.deletedAt IS NULL
    WHERE 
      e.deletedAt IS NULL
      AND e.bookId IN (${bookIds.join(',')})
    ORDER BY e.numberEdition DESC
    `);
  };

  static allAuthors = (editionIds: number[]) => {
    return Srt.queryInLine(`
    SELECT 
      ae.editionId, 
      a.id,
      a.name,
      a.lastname
    FROM author_edition ae
    INNER JOIN author a ON ae.authorId = a.id AND a.deletedAt IS NULL
    WHERE ae.editionId IN (${editionIds.join(',')})
    ORDER BY a.name ASC
    `);
  };
}
