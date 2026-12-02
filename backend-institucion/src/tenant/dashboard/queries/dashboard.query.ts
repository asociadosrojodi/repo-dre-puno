import { Srt } from '@/tenant/shared/utils/srt';

export class DashboardQuery {
  static pageSize = 20;

  static limit(query: string, page: number) {
    return `
    ${query}
    LIMIT ${this.pageSize}
    OFFSET ${page * this.pageSize}
    `;
  }

  static count(query: string) {
    return `
    SELECT COUNT(*) AS total
    FROM (${query}) results
    `;
  }

  static studentsByCareer() {
    const query = `
    SELECT 
      c.id  AS careerId,
      c.name,
      (
        SELECT COUNT(*)
        FROM student
        WHERE 
          deletedAt IS NULL
          AND careerId = c.id
      ) AS value
    FROM career c
    WHERE deletedAt IS NULL
    ORDER BY value DESC
    `;

    return query;
  }
}
