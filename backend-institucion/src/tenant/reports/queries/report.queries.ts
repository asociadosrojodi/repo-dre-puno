import { Srt } from '@/tenant/shared/utils/srt';
import { CategoryDTO } from '../models';

export class ReportQueries {
  static pageSize = 50;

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
  static allEditions = ({
    careerIds,
    categoryIds,
    isBought
  }: {
    careerIds: number[] | null;
    categoryIds: CategoryDTO[] | null;
    isBought: boolean | null;
  }) => {

    let filterCareer:string = '',
      filterCategoryTenant:String='';
    if (careerIds && careerIds.length > 0) {
      filterCareer = `INNER JOIN book_career bc ON b.id = bc.bookId AND bc.careerId In (${careerIds.join(',')})`;
    }

    if (categoryIds && categoryIds.length > 0) {
      var tenantIds=categoryIds.filter(c => c.source === 'tenant').map(c => c.id);

      if(tenantIds.length==0){
        filterCategoryTenant = `AND b.categoryId In (-1)`;
      }
      else{
        filterCategoryTenant = `AND b.categoryId In (${tenantIds.join(',')})`;
      }
    }

    const filterIsBought = isBought !== null ? `AND b.isBought = ${isBought}` : '';
    return Srt.queryInLine(`
    SELECT
      e.id,
      b.title,
      IF(b.isBought = 1, 'Si', 'No') AS isBought,
      c.name AS categoryName,
      e.isbn,
      e.editorial,
      e.numberPages,
      e.numberEdition,
      d.source,
      d.language,
      d.date,
      (
        SELECT GROUP_CONCAT(c.name ORDER BY c.name SEPARATOR ', ')
        FROM book_career bc
        INNER JOIN career c ON bc.careerId = c.id AND c.deletedAt IS NULL
        WHERE bc.bookId = b.id
      ) AS careers,
      (
        SELECT GROUP_CONCAT( TRIM(CONCAT( a.name, ' ',a.lastname )) ORDER BY a.name, a.lastname SEPARATOR '; ' )
        FROM author_edition ae
        INNER JOIN author a ON ae.authorId = a.id AND a.deletedAt IS NULL
        WHERE ae.editionId = e.id
      ) AS authors
    FROM edition e
    INNER JOIN book b ON e.bookId = b.id AND b.deletedAt IS NULL
    ${filterCareer}
    LEFT JOIN dublin_core d ON e.id = d.editionId AND d.deletedAt IS NULL
    LEFT JOIN category c ON b.categoryId = c.id AND c.deletedAt IS NULL
    WHERE 
      e.deletedAt IS NULL
      AND e.numberEdition = (
        SELECT MAX(numberEdition)
        FROM edition
        WHERE bookId = b.id
      )
      ${filterCategoryTenant}
      ${filterIsBought}
    ORDER BY title ASC
    `);
  };

  static allEditionsOwn = (careerId?: number) => {
    const filterCareer = careerId
      ? `INNER JOIN book_career bc ON b.id = bc.bookId AND bc.careerId = ${careerId}`
      : '';

    return Srt.queryInLine(`
    SELECT
        e.id,
        b.title,
        IF(b.isBought = 1, 'Si', 'No') AS isBought,
        c.name AS categoryName,
        e.isbn,
        e.editorial,
        e.numberPages,
        e.numberEdition,
        d.source,
        d.language,
        d.date,
        (
          SELECT GROUP_CONCAT(c.name ORDER BY c.name SEPARATOR ', ')
          FROM book_career AS bc
          INNER JOIN career AS c ON bc.careerId = c.id
          WHERE bc.bookId = b.id
        ) AS careers,
        (
          SELECT GROUP_CONCAT( TRIM(CONCAT( a.name, ' ',a.lastname )) ORDER BY a.name, a.lastname SEPARATOR '; ' )
          FROM author_edition ae
          INNER JOIN author a ON ae.authorId = a.id AND a.deletedAt IS NULL
          WHERE ae.editionId = e.id
        ) AS authors
    FROM edition e
    INNER JOIN book b ON e.bookId = b.id AND b.deletedAt IS NULL
    ${filterCareer}
    LEFT JOIN dublin_core d ON e.id = d.editionId AND d.deletedAt IS NULL
    LEFT JOIN category c ON b.categoryId = c.id AND c.deletedAt IS NULL
    WHERE 
      e.deletedAt IS NULL
      AND e.numberEdition = (
        SELECT MAX(numberEdition)
        FROM edition
        WHERE bookId = b.id
      )
    ORDER BY b.title
    `);
  };

  static bookNames= ()=>{
    let query:string='';
    query+=Srt.queryInLine(`
      SELECT bk.title, ed.id from book bk 
      inner join edition ed on ed.bookId=bk.id
      `)
    return query;
  }
  static readershipByInstitute = () => {
    let query: string = '';

    query += Srt.queryInLine(`
      SELECT
        (
          SELECT COUNT(s.id) 
          FROM student s
          INNER JOIN person p ON s.personId = p.id
          INNER JOIN career c ON s.careerId = c.id 
          WHERE s.deletedAt IS NULL
        ) AS totalStudents,
        (
          SELECT COUNT(DISTINCT v.studentId) 
          FROM visits v 
          INNER JOIN student cst on cst.id=v.studentId
          INNER JOIN student st on st.email=cst.email
          WHERE cst.deletedAt is null
          and v.deletedAt is null
          and st.deletedAt is null
        ) AS readerStudents,
        (
          SELECT COUNT(s.id) 
          FROM student s
          INNER JOIN person p ON s.personId = p.id
          INNER JOIN career c ON s.careerId = c.id 
          WHERE s.deletedAt IS NULL
        ) - (
          SELECT COUNT(DISTINCT v.studentId) 
          FROM visits v 
          INNER JOIN student cst on cst.id=v.studentId
          INNER JOIN student st on st.email=cst.email
          WHERE cst.deletedAt is null
          and v.deletedAt is null
          and st.deletedAt is null
        ) AS nonReaderStudents
      `);

    return query;
  };

  static booksByPeriod = (
    initDate: string = '',
    endDate: string = '',
  ) => {
    const period = initDate ? `WHERE v.createdAt BETWEEN '${initDate}' AND '${endDate}'` : ``;
    let query: string = `
      SELECT
      ( SELECT COUNT(id) FROM book ) AS availableBooks,
      ( SELECT COUNT(DISTINCT v.editionId) FROM visits v ${period} ) AS booksRead
    `;

    return query;
  };

  static booksByPeriodDetail = (
    initDate?: string, 
    endDate?: string,
  ) => {
    let query: string = '';
    let period = ''
    if (initDate && endDate) {
      period = `v.createdAt BETWEEN '${initDate}' AND '${endDate}' AND`;
    }

    query += Srt.queryInLine(`
    SELECT
      b.title,
      e.isbn as isbn,
      e.numberEdition as numberEdition,
      e.numberPages as numberPages,
      DATE_FORMAT(v.createdAt, '%d/%m/%Y %H:%i:%s') as visitedAt,
      s.email as email,
      COUNT( DISTINCT v.editionId ) AS visits,
      (
        SELECT GROUP_CONCAT(c.name ORDER BY c.name SEPARATOR ', ')
        FROM book_career bc
        INNER JOIN career c ON bc.careerId = c.id AND c.deletedAt IS NULL
        WHERE bc.bookId = b.id
      ) AS careers,
      (
        SELECT GROUP_CONCAT( TRIM(CONCAT( a.name, ' ',a.lastname )) ORDER BY a.name, a.lastname SEPARATOR '; ' )
        FROM author_edition ae
        INNER JOIN author a ON ae.authorId = a.id AND a.deletedAt IS NULL
        WHERE ae.editionId = e.id
      ) AS authors
    FROM
      visits AS v
      INNER JOIN student AS s ON v.studentId = s.id
      RIGHT JOIN edition AS e ON e.id = v.editionId
      RIGHT JOIN book AS b ON e.bookId = b.id
      
    WHERE
      ${period}
      e.deletedAt IS NULL AND b.deletedAt IS NULL
    GROUP BY b.title,careers, authors, isbn, numberEdition, numberPages,visitedAt,email
    ORDER BY visitedAt DESC
    `);

    return query;
  };
  static allStudents = (careerIds:number[] | null) => {
    let query: string = '';

    let filterCareer = '';
    if (careerIds && careerIds.length > 0) {
      filterCareer = `AND s.careerId IN (${careerIds.join(',')})`;
    }
    query += Srt.queryInLine(`
    SELECT
      p.documentNumber AS dni,
      CONCAT(TRIM(REPLACE(p.name, ',', '')),' ',TRIM(p.lastName)) AS fullname,
      p.phone,
      s.email,
      IF(s.isActive = 1,'Activo','Inactivo') AS isActive,
      c.name AS career
    FROM student s
    INNER JOIN person p ON s.personId = p.id
    INNER JOIN career c ON s.careerId = c.id 
    WHERE	s.deletedAt IS NULL
    ${filterCareer}
    `);
    query += ' ORDER BY fullname ASC ';

    return query;
  };

  static accessReport = (careerId: string) => {
    const filterStudents = careerId ? `WHERE c.id = ${careerId}` : '';

    let query: string = `
    SELECT
        p.name,
        p.lastName,
        p.documentNumber,
        s.email,
        c.name AS career,
        c.id AS careerId,
        IFNULL( DATE ( s.createdAt ), 'no data' ) AS createAt,
        IFNULL( DATE ( s.lastLogin ), 'no data' ) AS lastLogin,
        IFNULL( DATEDIFF( NOW(), s.lastLogin ), 'no data' ) AS daysSinceLastLogin,
        IFNULL( DATEDIFF( NOW(), s.createdAt ), 'no data' ) AS daysFromCreateAt 
      FROM
        student AS s
        INNER JOIN person AS p ON s.personId = p.id
        INNER JOIN career AS c ON s.careerId = c.id
      ${filterStudents}
    `;

    return query;
  };

  static inactivityReport = ( careerId: string) => {
    const filterStudents = careerId ? `WHERE c.id = ${careerId}` : '';
    let query: string = `
     SELECT
      p.name,
      p.lastName,
      p.documentNumber,
      s.email,
      c.name AS career,
      c.id AS careerId,
      IFNULL( DATE ( s.createdAt ), 'no data' ) AS createdAt,
      IFNULL( DATE ( s.lastLogin ), 'no data' ) AS lastLogin,
      ( CASE WHEN EXISTS ( SELECT 1 FROM visits csv WHERE csv.studentId = ( SELECT css.id FROM student css WHERE css.email = s.email LIMIT 1 ) ) THEN 'Ha ingresado a la biblioteca' ELSE 'Nunca ha ingresado a la biblioteca' END ) AS hasVisits,
      IFNULL( DATEDIFF( NOW(), ( SELECT MAX( csv.createdAt ) FROM visits csv WHERE csv.studentId = ( SELECT css.id FROM student css WHERE css.email = s.email LIMIT 1 ) ) ), DATEDIFF( NOW(), s.createdAt ) ) AS daysSinceLastVisit 
    FROM
      student AS s
      INNER JOIN person AS p ON s.personId = p.id
      INNER JOIN career AS c ON s.careerId = c.id
      ${filterStudents}
    `;

    return query;
  };
  static reportReadingTime = (careerIds:number[] | null) => {
    let query: string = '';

    let filterCareer = '';
    if (careerIds && careerIds.length > 0) {
      filterCareer = `WHERE s.careerId IN (${careerIds.join(',')})`;
    }

    //!revisar
    query += Srt.queryInLine(`
    SELECT
      p.name,
      p.lastName,
      p.documentNumber,
      s.email,
      c.name AS career,
      csv.editionId,
      SUM(csv.readingTime) AS readingTime
    FROM
      student AS s
      INNER JOIN person AS p ON s.personId = p.id
      INNER JOIN career AS c ON s.careerId = c.id
      INNER JOIN visits AS csv ON s.id = csv.studentId
      ${filterCareer}
    GROUP BY
      p.name, p.lastName, p.documentNumber, s.email, c.name,csv.editionId
    `);
    query += ' ORDER BY readingTime DESC ';

    return query;
  };
}
