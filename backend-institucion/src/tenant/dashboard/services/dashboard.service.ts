import { Injectable } from '@nestjs/common';
import { Sequelize } from 'sequelize';
import { ConfigService } from '@nestjs/config';
import { InjectConnection } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Days } from '../models/dashboard.model';

@Injectable()
export class DashboardService {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private configService: ConfigService,
  ) { }

  private app_server = this.configService.get<string>('SERVER_INSTITUTION');

  async home(type: string) {
    switch (type) {
      case 'usersThisMonth':
        return await this.getUsersThisMonth();
      case 'mostVisitedBooks':
        return await this.getMostVisitedBooks();
      case 'inactiveUsers':
        return await this.getInactiveUsers();
      case 'purchasedBooks':
        return await this.getBooksIsBought(true);
      case 'hoursPerday':
        return await this.getHoursPerDay();
      case 'freeBooks':
        return await this.getBooksIsBought(false);
      case 'topReadingCareer':
        return await this.getTopReadingByCareer();
      case 'topBooksByCareer':
        return await this.getTopBooksByCareer();
      case 'topVisitsByCareer':
        return await this.getTopVisitsByCareer();
      case 'chartData':
        return await this.getChartData();
      case 'popularBooks':
        return await this.getPopularBooks();
      case 'hoursReadLastMonths':
        return await this.getHoursReadLastMonths();
      case 'topBooksByCategory':
        return await this.getTopBooksByCategory();

      default:
        return [];
    }
  }
  async getTopBooksByCategory() {
    const select = await this.sequelize.query(
      `
      
	select c.id as categoryId, c.name,count(bk.id)as value from category as c
	inner join book bk on bk.categoryId=c.id
	WHERE c.deletedAt IS NULL
	GROUP BY c.id, c.name
	ORDER BY COUNT(bk.id) DESC
      LIMIT 8
      `,
      { nest: true },
    );
    return select;
  }
  async getHoursReadLastMonths() {
    const select = await this.sequelize.query(
      `
  SELECT 
    DATE_FORMAT(vs.createdAt, '%Y-%m') AS month_year,
    MONTH(vs.createdAt) as month,
    ROUND(SUM(vs.readingTime) / 3600, 2) AS time,
    count(vs.id) as visits
  FROM 
    visits AS vs
  WHERE 
    vs.deletedAt IS NULL
    AND vs.createdAt >= DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 6 MONTH), '%Y-%m-01')
  GROUP BY 
    month_year,month
  ORDER BY 
    month ASC;
        `,
      { nest: true },
    );
    return select;
  }
  async getMostVisitedBooks() {
    const select = await this.sequelize.query(
      `
      WITH current_period_avg AS (
    SELECT 
      ROUND(COUNT(*) / DATEDIFF(CURDATE(), DATE_SUB(CURDATE(), INTERVAL 1 MONTH))) AS avg_visits_per_day_current
    FROM visits
    WHERE 
      deletedAt IS NULL AND
      createdAt >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) AND
      createdAt < CURDATE()
),
previous_period_avg AS (
    SELECT 
      COUNT(*) / DATEDIFF(DATE_SUB(CURDATE(), INTERVAL 1 MONTH), DATE_SUB(CURDATE(), INTERVAL 2 MONTH)) AS avg_visits_per_day_previous
    FROM visits
    WHERE 
      deletedAt IS NULL AND
      createdAt >= DATE_SUB(CURDATE(), INTERVAL 2 MONTH) AND
      createdAt < DATE_SUB(CURDATE(), INTERVAL 1 MONTH)
)
SELECT 
    (SELECT avg_visits_per_day_current FROM current_period_avg) AS current_avg,
    (SELECT avg_visits_per_day_previous FROM previous_period_avg) AS previous_avg,
    ROUND(
      (
        (SELECT avg_visits_per_day_current FROM current_period_avg) - 
        (SELECT avg_visits_per_day_previous FROM previous_period_avg)
      ) / NULLIF((SELECT avg_visits_per_day_previous FROM previous_period_avg), 0) * 100, 2
    ) AS percentage_difference;
      `,
      { nest: true },
    );
    return select;
  }
  async getUsersThisMonth() {
    const [select, _] = await this.sequelize.query(
      `
SELECT 
  COUNT(DISTINCT CASE WHEN createdAt >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) AND createdAt < CURDATE() THEN studentId END) AS current_month_count,
  COUNT(DISTINCT CASE WHEN createdAt >= DATE_SUB(CURDATE(), INTERVAL 2 MONTH) AND createdAt < DATE_SUB(CURDATE(), INTERVAL 1 MONTH) THEN studentId END) AS previous_month_count,
  ROUND(
    (
      (COUNT(DISTINCT CASE WHEN createdAt >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) AND createdAt < CURDATE() THEN studentId END) - 
      COUNT(DISTINCT CASE WHEN createdAt >= DATE_SUB(CURDATE(), INTERVAL 2 MONTH) AND createdAt < DATE_SUB(CURDATE(), INTERVAL 1 MONTH) THEN studentId END))
      /
      NULLIF(COUNT(DISTINCT CASE WHEN createdAt >= DATE_SUB(CURDATE(), INTERVAL 2 MONTH) AND createdAt < DATE_SUB(CURDATE(), INTERVAL 1 MONTH) THEN studentId END), 0)
    ) * 100, 2
  ) AS percentage_difference
FROM visits
WHERE 
  deletedAt IS NULL AND 
  (createdAt >= DATE_SUB(CURDATE(), INTERVAL 2 MONTH) AND createdAt < CURDATE())
        `,
      { nest: true },
    );
    return select;
  }
  async getInactiveUsers() {
    const [select, _] = await this.sequelize.query(
      `
      WITH inactive_current_month AS (
    SELECT s.id
    FROM student s
    LEFT JOIN visits v ON s.id = v.studentId 
        AND v.createdAt >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) 
        AND v.createdAt < CURDATE() 
        AND v.deletedAt IS NULL 
        WHERE v.id IS NULL 
        AND s.isActive = 1 
        AND s.deletedAt IS NULL 
),
inactive_previous_month AS (
    SELECT s.id
    FROM student s
    LEFT JOIN visits v ON s.id = v.studentId 
        AND v.createdAt >= DATE_SUB(CURDATE(), INTERVAL 2 MONTH) 
        AND v.createdAt < DATE_SUB(CURDATE(), INTERVAL 1 MONTH) 
        AND v.deletedAt IS NULL
        WHERE v.id IS NULL 
        AND s.isActive = 1 
        AND s.deletedAt IS NULL
)
SELECT 
    (SELECT COUNT(*) FROM inactive_current_month) AS inactive_current_count,
    (SELECT COUNT(*) FROM inactive_previous_month) AS inactive_previous_count,
    ROUND(
        (
            (SELECT COUNT(*) FROM inactive_current_month) - 
            (SELECT COUNT(*) FROM inactive_previous_month)
        ) / NULLIF((SELECT COUNT(*) FROM inactive_previous_month), 0) * 100, 2
    ) AS percentage_difference;
      `
    );
    return select;
  }
  async getHoursPerDay() {
    const [select, _] = await this.sequelize.query(
      `
    		WITH inactive_current_month AS (
		select v.readingTime from visits v
		where  v.createdAt >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) 
        AND v.createdAt < CURDATE() 
        AND v.deletedAt IS NULL 
				),
				inactive_previous_month AS (
   select v.readingTime from visits v
		where    v.createdAt >= DATE_SUB(CURDATE(), INTERVAL 2 MONTH) 
        AND v.createdAt < DATE_SUB(CURDATE(), INTERVAL 1 MONTH) 
          AND v.deletedAt IS NULL
)
SELECT 
    (SELECT SUM(readingTime) FROM inactive_current_month) AS inactive_current_count,
    (SELECT SUM(readingTime) FROM inactive_previous_month) AS inactive_previous_count,
    ROUND(
        (
            (SELECT SUM(readingTime) FROM inactive_current_month) - 
            (SELECT SUM(readingTime) FROM inactive_previous_month)
        ) / NULLIF((SELECT SUM(readingTime) FROM inactive_previous_month), 0) * 100, 2
    ) AS percentage_difference;
      `
    );
    return select;

  }
  async getTopReadingByCareer() {
    const select = await this.sequelize.query(
      `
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
											st.careerId,
											ROUND(SUM(v.readingTime) / 3600, 2) AS readingTime 
										FROM
											visits v
											JOIN student std ON std.id = v.studentId 
                      INNER JOIN student st on st.email=std.email
										WHERE
											MONTH ( v.createdAt ) >= MONTH (
											NOW()) 
											AND YEAR ( v.createdAt ) >= YEAR (
											NOW())
                      AND v.deletedAt IS NULL
										GROUP BY
											st.careerId 
										) AS rt ON rt.careerId = ca.id 
									GROUP BY
									ca.id,
	ca.NAME
  order by readingTime desc
  limit 20;
      `,
      { nest: true },
    );
    return select;
  }
  async getBooksIsBought(isBought: boolean) {
    const [select, _] = await this.sequelize.query(
      `
        SELECT COUNT(*) AS total
        FROM book AS b
        WHERE 
          b.deletedAt IS NULL AND
          b.isBought = ${isBought}
        `,
      { nest: true },
    );
    return select['total'];
  }

  async getTopBooksByCareer() {
    const select = await this.sequelize.query(
      `
        SELECT c.id AS careerId, c.name, COUNT(bc.id) AS value
        FROM career AS c
        INNER JOIN book_career AS bc ON bc.careerId = c.id
        WHERE 
          c.deletedAt IS NULL
        GROUP BY c.id, c.name
        ORDER BY COUNT(bc.id) DESC
        LIMIT 5
        `,
      { nest: true },
    );
    return select;
  }

  async getTopVisitsByCareer() {
    const selectVisits = await this.sequelize.query(
      `
      select ca.id as careerId,ca.name as name,count(vs.id)as value from visits as vs
      inner join student st on st.id=vs.studentId
      inner join student tst on tst.email=st.email
			inner join career ca on ca.id=tst.careerId
      WHERE
      vs.createdAt >= DATE_SUB(NOW(), INTERVAL 1 MONTH)
      AND vs.createdAt < NOW()
      GROUP BY ca.id,ca.name
      order by value desc
      `,
      { nest: true },
    );
    return selectVisits;
  }


  async getChartData() {
    const selectVisits = await this.sequelize.query(
      `
      SELECT createdAt 
      FROM visits 
      WHERE 
        deletedAt IS NULL AND
        MONTH(createdAt) = MONTH(NOW()) AND
        YEAR(createdAt) = YEAR(NOW())
      `,
      { nest: true },
    );
    const lastMonthVisits = await this.sequelize.query(
      `
      SELECT createdAt
      FROM visits 
      WHERE 
        deletedAt IS NULL AND
        MONTH(createdAt) = MONTH(DATE_SUB(CURDATE(), INTERVAL 1 MONTH)) AND
        YEAR(createdAt) = YEAR(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))
      `,
      { nest: true },
    );
    const daysCurrent: Days = {};
    const daysPrevious: Days = {};
    for (let element of selectVisits) {
      const fullDate = element['createdAt'];
      const day = fullDate.getDate();
      if (day in daysCurrent) {
        daysCurrent[day] += 1;
        continue;
      }
      daysCurrent[day] = 1;
    }

    for (let element of lastMonthVisits) {
      const fullDate = element['createdAt'];
      const day = fullDate.getDate();
      if (day in daysPrevious) {
        daysPrevious[day] += 1;
        continue;
      }
      daysPrevious[day] = 1;
    }

    const daysArrayCurrent = Object.entries(daysCurrent);
    // daysArrayCurrent.sort((a, b) => parseInt(a[0]) - parseInt(b[0]));

    const daysArrayPrevious = Object.entries(daysPrevious);
    daysArrayPrevious.sort((a, b) => parseInt(a[0]) - parseInt(b[0]));

    let series1: number[] = [];
    let series2: number[] = [];
    let labels: string[] = [];

    const maxDays = Math.max(
      ...daysArrayCurrent.map(([day]) => parseInt(day)),
      ...daysArrayPrevious.map(([day]) => parseInt(day))
    );

    for (let day = 1; day <= maxDays; day++) {
      const currentDayData = daysArrayCurrent.find(([d]) => parseInt(d) === day);
      const previousDayData = daysArrayPrevious.find(([d]) => parseInt(d) === day);

      series1.push(currentDayData ? currentDayData[1] : 0);
      series2.push(previousDayData ? previousDayData[1] : 0);
      labels.push(day.toString());
    }

    const totalCurrentMonthVisits = series1.reduce((acc, val) => acc + val, 0);
    const totalPreviousMonthVisits = series2.reduce((acc, val) => acc + val, 0);
    const percentageDifference = totalPreviousMonthVisits
      ? ((totalCurrentMonthVisits - totalPreviousMonthVisits) / totalPreviousMonthVisits) * 100
      : 0;

    return {
      series1,
      series2,
      labels,
      totalCurrentMonthVisits,
      percentageDifference
    };
  }

  async getPopularBooks() {
    const appServe = this.app_server;

    const select = await this.sequelize.query(
      `
      SELECT
        ed.id AS editionId,
        d.title AS name,
        CONCAT('${appServe}/api/storage/getFile?url=', f.front) AS image,
        COUNT(v.id) AS value,
        ed.numberEdition AS edition,
        year(ed.createdAt) as year
      FROM book b
      INNER JOIN (
          SELECT
              bookId,
              MAX(numberEdition) AS lastEdition
          FROM edition
          WHERE deletedAt IS NULL
          GROUP BY bookId
      ) e ON b.id = e.bookId
      LEFT JOIN edition ed ON b.id = ed.bookId
        AND ed.deletedAt IS NULL
      LEFT JOIN dublin_core d ON ed.id = d.editionId
        AND d.deletedAt IS NULL
      LEFT JOIN file f ON ed.id = f.editionId
        AND f.deletedAt IS NULL
      INNER JOIN visits v ON ed.id = v.editionId
        AND v.deletedAt IS NULL 
        AND v.createdAt >= DATE_SUB(NOW(), INTERVAL 1 MONTH)
  AND v.createdAt < NOW()
      GROUP BY ed.id, d.title, f.front
      ORDER BY value DESC
      LIMIT 5;
      `,
      { nest: true },
    );
    return select;
  }
}
