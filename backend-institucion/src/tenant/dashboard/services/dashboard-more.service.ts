import { Injectable } from '@nestjs/common';
import { Sequelize } from 'sequelize';
import { InjectConnection } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { HomeMoreRequest, HomeMoreResponse } from '../models/dashboard.model';
import { DashboardQuery } from '../queries/dashboard.query';

@Injectable()
export class DashboardMoreService {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
  ) {}

  private pageSize = 20;

  async homeMore(body: HomeMoreRequest) {
    const { key, page } = body;

    if (key === undefined) {
      throw new Error('Parametro key requerido');
    }
    if (page === undefined) {
      throw new Error('Parametro page requerido');
    }

    let response: any;
    switch (key) {
      case 'topBooksByCareer':
        response = await this.getBooksByCareer(page);
        break;
      case 'topVisitsByCareer':
        response = await this.getVisitsByCareer(page);
        break;
      case 'topReadingCareer':
        response = await this.getTopReadingCareer(page);
        break;
        case 'popularBooks':
          response = await this.getPopularBooks(page);
          break;
      default:
        throw new Error('key no admitida');
    }

    return response;
  }
  async getPopularBooks(page:number,) {
    const query = `
    		SELECT
      c.id AS bookId,
      c.title AS name,
      COALESCE ( cv_count.total_count, 0 ) AS value 
    FROM
      book AS c
      LEFT JOIN (
    		SELECT book.id as bookId,COUNT( vs.editionId ) AS total_count 
        FROM book
        INNER JOIN edition ed on ed.bookId=book.id
        LEFT JOIN visits vs on  vs.editionId=ed.id AND vs.createdAt >= DATE_SUB(NOW(), INTERVAL 1 MONTH)
        AND vs.createdAt < NOW()
        GROUP BY book.id 
      ) AS cv_count ON c.id = cv_count.bookId 
    WHERE	c.deletedAt IS NULL 
    ORDER BY total_count DESC
    `;

  const select = await this.sequelize.query(DashboardQuery.limit(query, page), {
    nest: true,
  });

  const [selectCount, _] = await this.sequelize.query(DashboardQuery.count(query), {
    nest: true,
  });

  const response: HomeMoreResponse = {
    paginate: {
      page,
      pageSize: this.pageSize,
      total: selectCount['total'],
    },
    headers: ['#', 'libro', 'visitas'],
    body: select.map((value, index) => {
      return {
        num: page * this.pageSize + (index + 1),
        career: value['name'],
        books: value['value'],
        id: value['bookId'],
      };
    }),
  };

  return response;
  }
  async getTopReadingCareer(page: number,) {
    const query = `
        SELECT
	ca.id AS id,
	ca.NAME AS name,
	COUNT( DISTINCT st.id ) AS current_students,
	COUNT(
	DISTINCT
	CASE
			
			WHEN (
				YEAR ( st.createdAt ) < YEAR (
				NOW())) 
			OR (
				YEAR ( st.createdAt ) = YEAR (
				NOW()) 
				AND MONTH ( st.createdAt ) < MONTH (
				NOW())) THEN
				st.id 
			END 
			) AS totalStudentsUntilLastMonth,
			IFNULL( rt.readingTime, 0 ) AS readingTime,
		CASE
				
				WHEN COUNT(
				DISTINCT
				CASE
						
						WHEN (
							YEAR ( st.createdAt ) < YEAR (
							NOW())) 
						OR (
							YEAR ( st.createdAt ) = YEAR (
							NOW()) 
							AND MONTH ( st.createdAt ) < MONTH (
							NOW())) THEN
							st.id 
						END 
							) = 0 THEN
							NULL ELSE (
								(
									COUNT( DISTINCT st.id ) - COUNT(
									DISTINCT
									CASE
											
											WHEN (
												YEAR ( st.createdAt ) < YEAR (
												NOW())) 
											OR (
												YEAR ( st.createdAt ) = YEAR (
												NOW()) 
												AND MONTH ( st.createdAt ) < MONTH (
												NOW())) THEN
												st.id 
											END 
											)) / COUNT(
										DISTINCT
										CASE
												
												WHEN (
													YEAR ( st.createdAt ) < YEAR (
													NOW())) 
												OR (
													YEAR ( st.createdAt ) = YEAR (
													NOW()) 
													AND MONTH ( st.createdAt ) < MONTH (
													NOW())) THEN
													st.id 
												END 
												) * 100 
											) 
										END AS percentage_difference 
									FROM
										student st
										INNER JOIN career ca ON ca.id = st.careerId
										LEFT JOIN student std ON std.careerId = ca.id
										LEFT JOIN visits vs ON vs.studentId = std.id 
										AND MONTH ( vs.createdAt ) <= MONTH (
										NOW()) 
										AND YEAR ( vs.createdAt ) <= YEAR (
										NOW())
										LEFT JOIN (
										SELECT
											std.careerId,
											ROUND(SUM(v.readingTime) / 3600, 2) AS readingTime 
										FROM
											visits v
											JOIN student std ON std.id = v.studentId 
										WHERE
											MONTH ( v.createdAt ) >= MONTH (
											NOW()) 
											AND YEAR ( v.createdAt ) >= YEAR (
											NOW())
                      AND v.deletedAt IS NULL
										GROUP BY
											std.careerId 
										) AS rt ON rt.careerId = ca.id 
									GROUP BY
									ca.id,
	ca.NAME
  order by readingTime desc
    `;

    const select = await this.sequelize.query(DashboardQuery.limit(query, page), { nest: true });
    const [selectCount, _] = await this.sequelize.query(DashboardQuery.count(query), { nest: true });

    if (select == null) return [];

    const response: HomeMoreResponse = {
      paginate: {
        page,
        pageSize: this.pageSize,
        total: selectCount['total'],
      },
      headers: ['#', 'Carrera', 'Horas de lectura'],
      body: select.map((value, index) => {
        return {
          num: page * this.pageSize + (index + 1),
          career: value['name'],
          readingTime: value['readingTime'],
          id: value['id'],
        };
      }),
    };

    return response;
  }


  async getBooksByCareer(page: number) {
    const query = `
      SELECT c.id AS careerId, c.name, COUNT(bc.id) AS value
      FROM career AS c
      INNER JOIN book_career AS bc ON bc.careerId = c.id
      inner join book bk on bk.id=bc.bookId
      WHERE 
        c.deletedAt IS NULL
      GROUP BY c.id, c.name
      ORDER BY COUNT(bc.id) DESC
      `;

    const select = await this.sequelize.query(DashboardQuery.limit(query, page), { nest: true });

    const [selectCount, _] = await this.sequelize.query(DashboardQuery.count(query), {
      nest: true,
    });

    const response: HomeMoreResponse = {
      paginate: {
        page,
        pageSize: this.pageSize,
        total: selectCount['total'],
      },
      headers: ['#', 'carrera', 'libros'],
      body: select.map((value, index) => {
        return {
          num: page * this.pageSize + (index + 1),
          career: value['name'],
          books: value['value'],
          id: value['careerId'],
        };
      }),
    };

    return response;
  }

  async getVisitsByCareer(page: number, ) {
    const query = `
    select ca.id as careerId,ca.name as name,count(vs.id)as value from visits as vs
    inner join student st on st.id=vs.studentId
    inner join career ca on ca.id=st.careerId
    WHERE 
      vs.createdAt >= DATE_SUB(NOW(), INTERVAL 1 MONTH)
      AND vs.createdAt < NOW()
    GROUP BY ca.id,ca.name
    order by value desc
    `;

    const select = await this.sequelize.query(DashboardQuery.limit(query, page), {
      nest: true,
    });

    const [selectCount, _] = await this.sequelize.query(DashboardQuery.count(query), {
      nest: true,
    });

    const response: HomeMoreResponse = {
      paginate: {
        page,
        pageSize: this.pageSize,
        total: selectCount['total'],
      },
      headers: ['#', 'carrera', 'visitas'],
      body: select.map((value, index) => {
        return {
          num: page * this.pageSize + (index + 1),
          career: value['name'],
          books: value['value'],
          id: value['careerId'],
        };
      }),
    };

    return response;
  }

  formatDate(date: Date) {
    const _date = new Date(date);
    const localTime = _date
      .toLocaleString('es-PE', {
        timeZone: 'America/Lima',
        hour12: true,
        hourCycle: 'h12',
      })
      .replace(',', ' -')
      .replace(/\b(a)\.?\s*m\.?/gi, 'AM')
      .replace(/\b(p)\.?\s*m\.?/gi, 'PM');
    const dateString = _date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return localTime;
  }
}
