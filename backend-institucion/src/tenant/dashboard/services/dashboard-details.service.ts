import { Injectable } from '@nestjs/common';
import { Sequelize } from 'sequelize';
import { InjectConnection } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { DashboardQuery } from '../queries/dashboard.query';
import { HomeDetailsRequest, HomeDetailsResponse } from '../models/dashboard.model';

@Injectable()
export class DashboardDetailsService {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
  ) {}

  private pageSize = 20;

  async homeDetails(body: HomeDetailsRequest) {
    if (body.key === undefined) {
      throw new Error('Parametro key requerido');
    }
    if (body.page === undefined) {
      throw new Error('Parametro page requerido');
    }

    let response: any;
    switch (body.key) {
      case 'usersThisMonth':
        response = await this.getUsersThisMonthDetails(body);
        break;
      case 'purchasedBooks':
        response = await this.getBooksIsBoughtDetails(body, true);
        break;
      case 'freeBooks':
        response = await this.getBooksIsBoughtDetails(body, false);
        break;
      case 'topBooksByCareer':
        response = await this.getTopBooksByCareerDetails(body);
        break;
      case 'topVisitsByCareer':
        response = await this.getTopVisitsByCareerDetails(body);
        break;
      case 'popularBooks':
        response = await this.getPopularBooksDetails(body);
        break;
      case 'topReadingCareer':
        response = await this.getTopReadingCareerDetails(body);
        break
      case 'popularBooks':
        response = await this.getPopularBooksDetails(body);
        break;
      default:
        throw new Error('key no admitida');
    }

    return response;
  }
  async getTopReadingCareerDetails(body: HomeDetailsRequest) {
    const { page, parameters } = body;
    const { id } = parameters;
    const query = `
      select st.email,vs.createdAt from visits as vs
      INNER JOIN student st on st.id=vs.studentId
      WHERE st.careerId=${id}
      and st.deletedAt is null
      AND MONTH(vs.createdAt) = MONTH(NOW()) AND
      YEAR(vs.createdAt) = YEAR(NOW())
    `;
    const selectBookAndCategory = await this.sequelize.query(DashboardQuery.limit(query, page), {
      nest: true,
    });

    const [selectCount, _] = await this.sequelize.query(DashboardQuery.count(query), {
      nest: true,
    });

    const response: HomeDetailsResponse = {
      paginate: {
        page,
        pageSize: this.pageSize,
        total: selectCount['total'],
      },
      headers: ['#', 'correo', 'ultima visita'],
      body: selectBookAndCategory.map((value, index) => {
        return {
          num: page * this.pageSize + (index + 1),
          email: value['email'],
          lastVisits: this.formatDate(value['createdAt']),
        };
      }),
    };

    return response;
  }
  // Visitas de usuarios el ultimo mes - detalles
  async getUsersThisMonthDetails(body: HomeDetailsRequest) {
    const { page } = body;
    const query = `
        SELECT s.email, MAX(v.createdAt) AS createdAt
        FROM visits AS v
        INNER JOIN student AS s ON s.id = v.studentId
        WHERE 
          v.deletedAt IS NULL AND
          MONTH(v.createdAt) = MONTH(NOW()) AND 
          YEAR(v.createdAt) = YEAR(NOW())
        GROUP BY s.id
        ORDER BY createdAt DESC
        `;
    const selectVisitsAndStudent = await this.sequelize.query(DashboardQuery.limit(query, page), {
      nest: true,
    });

    const [selectCount, _] = await this.sequelize.query(DashboardQuery.count(query), {
      nest: true,
    });

    const response: HomeDetailsResponse = {
      paginate: {
        page,
        pageSize: this.pageSize,
        total: selectCount['total'],
      },
      headers: ['#', 'correo', 'institucion', 'ultima visita'],
      body: selectVisitsAndStudent.map((value, index) => {
        return {
          num: page * this.pageSize + (index + 1),
          email: value['email'],
          lastVisits: this.formatDate(value['createdAt']),
        };
      }),
    };

    return response;
  }

  // Libros comprados o gratuitos - detalles
  async getBooksIsBoughtDetails(body: HomeDetailsRequest, isBought: boolean) {
    const { page } = body;
    const query = `
        SELECT DISTINCT b.title AS book, IFNULL(c.name, 'Libro sin categoría') AS category
        FROM book AS b
        LEFT JOIN category AS c ON c.id = b.categoryId
        INNER JOIN book_career AS bc ON bc.bookId = b.id
        WHERE 
          b.deletedAt IS NULL AND
          b.isBought = ${isBought}
        ORDER BY b.title ASC`;
    const selectBookAndCategory = await this.sequelize.query(DashboardQuery.limit(query, page), {
      nest: true,
    });

    const [selectCount, _] = await this.sequelize.query(DashboardQuery.count(query), {
      nest: true,
    });

    const response: HomeDetailsResponse = {
      paginate: {
        page,
        pageSize: this.pageSize,
        total: selectCount['total'],
      },
      headers: ['#', 'libro', 'categoria'],
      body: selectBookAndCategory.map((value, index) => {
        return {
          num: page * this.pageSize + (index + 1),
          book: value['book'],
          category: value['category'],
        };
      }),
    };

    return response;
  }

  // Libros de una carrera - detalles
  async getTopBooksByCareerDetails(body: HomeDetailsRequest) {
    const { page, parameters } = body;
    const { id } = parameters;

    const query = `
        SELECT b.title AS book, IFNULL(c.name, 'Libro sin categoría') AS category
        FROM book AS b
        LEFT JOIN category AS c ON c.id = b.categoryId
        INNER JOIN book_career AS bc ON bc.bookId = b.id
        inner join book bk on bk.id=bc.bookId
        WHERE 
          b.deletedAt IS NULL AND
          bc.careerId = ${id}
        ORDER BY b.title ASC`;
    const selectBookAndCategory = await this.sequelize.query(DashboardQuery.limit(query, page), {
      nest: true,
    });

    const [selectCount, _] = await this.sequelize.query(DashboardQuery.count(query), {
      nest: true,
    });

    const response: HomeDetailsResponse = {
      paginate: {
        page,
        pageSize: this.pageSize,
        total: selectCount['total'],
      },
      headers: ['#', 'libro', 'categoria'],
      body: selectBookAndCategory.map((value, index) => {
        return {
          num: page * this.pageSize + (index + 1),
          book: value['book'],
          category: value['category'],
        };
      }),
    };

    return response;
  }

  // Usuarios que visitaron una carrera - detalles
  async getTopVisitsByCareerDetails(body: HomeDetailsRequest) {
    const { page, parameters } = body;
    const { id } = parameters;

    const query = `
        SELECT s.email, v.createdAt
        FROM visits AS v
        INNER JOIN student AS s ON s.id = v.studentId
        WHERE
          v.deletedAt IS NULL AND
					st.careerId = ${id} AND
          AND v.createdAt >= DATE_SUB(NOW(), INTERVAL 1 MONTH)
  AND v.createdAt < NOW()
        ORDER BY v.createdAt DESC`;
    const selectVisitsAndStudent = await this.sequelize.query(DashboardQuery.limit(query, page), {
      nest: true,
    });

    const [selectCount, _] = await this.sequelize.query(DashboardQuery.count(query), {
      nest: true,
    });

    const response: HomeDetailsResponse = {
      paginate: {
        page,
        pageSize: this.pageSize,
        total: selectCount['total'],
      },
      headers: ['#', 'correo', 'institucion', 'visita'],
      body: selectVisitsAndStudent.map((value, index) => {
        return {
          num: page * this.pageSize + (index + 1),
          email: value['email'],
          lastVisits: this.formatDate(value['createdAt']),
        };
      }),
    };

    return response;
  }

  // Usuarios que visitaron un libro - detalles
  async getPopularBooksDetails(body: HomeDetailsRequest) {
    const { page, parameters } = body;
    const { id } = parameters;

    const query = `        
        SELECT s.email, v.createdAt
        FROM visits AS v
        INNER JOIN student AS s ON s.id = v.studentId
        WHERE
          v.deletedAt IS NULL AND
          v.editionId = ${id}
          AND v.createdAt >= DATE_SUB(NOW(), INTERVAL 1 MONTH)
  AND v.createdAt < NOW()
        ORDER BY v.createdAt DESC
        `;
    const selectVisitsAndStudent = await this.sequelize.query(DashboardQuery.limit(query, page), {
      nest: true,
    });

    const [selectCount, _] = await this.sequelize.query(DashboardQuery.count(query), {
      nest: true,
    });
    const response: HomeDetailsResponse = {
      paginate: {
        page,
        pageSize: this.pageSize,
        total: selectCount['total'],
      },
      headers: ['#', 'correo', 'visita'],
      body: selectVisitsAndStudent.map((value, index) => {
        return {
          num: page * this.pageSize + (index + 1),
          email: value['email'],
          lastVisits: this.formatDate(value['createdAt']),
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
