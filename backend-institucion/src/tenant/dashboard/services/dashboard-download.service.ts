import { Injectable } from '@nestjs/common';
import { Sequelize } from 'sequelize';
import { InjectConnection } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { DownloadRequest } from '../models/dashboard.model';
import { ExcelManager } from '../manager/excel.manager';

@Injectable()
export class DashboardDownloadService {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
  ) {}

  async download(excelResponse, body: DownloadRequest) {
    if (body.key === undefined) {
      throw new Error('Parametro key requerido');
    }

    let response: any;
    switch (body.key) {
      case 'usersThisMonth':
        response = await this.getUsersThisMonthDetailsExcel();
        break;
      case 'topBooksByCareer':
        response = await this.getTopBooksByCareerDetailsExcel(body);
        break;
      case 'topVisitsByCareer':
        response = await this.getTopVisitsByCareerDetailsExcel(body);
        break;
      case 'popularBooks':
        response = await this.getPopularBooksDetailsExcel(body);
        break;
      case 'topReadingCareer':
        response = await this.getTopReadingCareer(body);
        break;
      case 'purchasedBooks': 
        response = await this.getPurchasedBooks();
        break;
      default:
        throw new Error('key no admitida');
    }

    const manager = new ExcelManager(response.name, response.data, response.columns);
    const report = manager.generate();
    excelResponse.attachment(`Dashboard-${response.name}.xlsx`);
    return excelResponse.send(report);
  }
  async getTopReadingCareer(body: DownloadRequest) {
    const name = 'CARRERAS CON MAS HORAS';
    const { id } = body.parameters;
    const columns = [
      { key: 'num', label: '#' },
      { key: 'email', label: 'CORREO' },
      { key: 'institution', label: 'INSTITUCION' },
      { key: 'lastVisits', label: 'ULTIMA VISITA' },
    ];
  
    const selectVisitsAndStudent = await this.sequelize.query(
      `
      select st.email,vs.createdAt from visits as vs
      INNER JOIN student st on st.id=vs.studentId
      WHERE st.careerId=${id}
      and st.deletedAt is null
      AND MONTH(vs.createdAt) = MONTH(NOW())
      AND YEAR(vs.createdAt) = YEAR(NOW())
      `,
      { nest: true },
    );
  
    const data = selectVisitsAndStudent.map((value, index) => {
      return {
        num: index + 1,
        email: value['email'],
        lastVisits: this.formatDate(value['createdAt']),
      };
    });
  
    return { name, data, columns };
  }

  async getUsersThisMonthDetailsExcel() {
    const name = 'USUARIOS ESTE MES';

    const columns = [
      { key: 'num', label: '#' },
      { key: 'email', label: 'CORREO' },
      { key: 'institution', label: 'INSTITUCION' },
      { key: 'lastVisits', label: 'ULTIMA VISITA' },
    ];

    const selectVisitsAndStudent = await this.sequelize.query(
      `
        SELECT s.email, MAX(v.createdAt) AS createdAt
        FROM visits AS v
        INNER JOIN student AS s ON s.id = v.studentId
        WHERE 
          v.deletedAt IS NULL AND
          MONTH(v.createdAt) = MONTH(NOW()) AND 
          YEAR(v.createdAt) = YEAR(NOW()) AND
        GROUP BY s.id
        ORDER BY createdAt DESC`,
      { nest: true },
    );

    const data = selectVisitsAndStudent.map((value, index) => {
      return {
        num: index + 1,
        email: value['email'],
        lastVisits: this.formatDate(value['createdAt']),
      };
    });

    return { name, data, columns };
  }

  async getTopBooksByCareerDetailsExcel(body: DownloadRequest) {
    const name = 'LIBROS POR CARRERA';

    const { id } = body.parameters;

    const columns = [
      { key: 'num', label: '#' },
      { key: 'book', label: 'LIBRO' },
      { key: 'category', label: 'CATEGORIA' },
    ];

    const selectBookAndCategory = await this.sequelize.query(
      `
        SELECT b.title AS book, IFNULL(c.name, 'Libro sin categoría') AS category
        FROM book AS b
        LEFT JOIN category AS c ON c.id = b.categoryId
        INNER JOIN book_career AS bc ON bc.bookId = b.id
        WHERE
          b.deletedAt IS NULL AND
          bc.careerId = ${id}
        ORDER BY b.title ASC
        `,
      { nest: true },
    );

    const data = selectBookAndCategory.map((value, index) => {
      return {
        num: index + 1,
        book: value['book'],
        category: value['category'],
      };
    });

    return { name, data, columns };
  }

  async getTopVisitsByCareerDetailsExcel(body: DownloadRequest) {
    const name = 'VISITAS POR CARRERA';

    const { id } = body.parameters;

    const columns = [
      { key: 'num', label: '#' },
      { key: 'email', label: 'CORREO' },
      { key: 'institution', label: 'INSTITUCION' },
      { key: 'lastVisits', label: 'VISITA' },
    ];

    const selectVisitsAndStudent = await this.sequelize.query(
      `
        SELECT s.email, v.createdAt
        FROM visits AS v
        INNER JOIN student AS s ON s.id = v.studentId
        WHERE
          v.deletedAt IS NULL AND
           v.createdAt >= DATE_SUB(NOW(), INTERVAL 1 MONTH)
          AND v.createdAt < NOW()
        ORDER BY v.createdAt DESC`,
      { nest: true },
    );

    const data = selectVisitsAndStudent.map((value, index) => {
      return {
        num: index + 1,
        email: value['email'],
        lastVisits: this.formatDate(value['createdAt']),
      };
    });

    return { name, data, columns };
  }

  async getPopularBooksDetailsExcel(body: DownloadRequest) {
    const name = 'VISITAS POR LIBRO';
    const { id } = body.parameters;

    const columns = [
      { key: 'num', label: '#' },
      { key: 'email', label: 'CORREO' },
      { key: 'institution', label: 'INSTITUCION' },
      { key: 'lastVisits', label: 'VISITA' },
    ];

    const selectVisitsAndStudent = await this.sequelize.query(
      `        
        SELECT s.email, v.createdAt
        FROM visits AS v
        INNER JOIN student AS s ON s.id = v.studentId
        WHERE
          v.deletedAt IS NULL AND
          v.editionId = ${id}
          AND v.createdAt >= DATE_SUB(NOW(), INTERVAL 1 MONTH)
  AND v.createdAt < NOW()
        ORDER BY v.createdAt DESC
        `,
      { nest: true },
    );

    const data = selectVisitsAndStudent.map((value, index) => {
      return {
        num: index + 1,
        email: value['email'],
        lastVisits: this.formatDate(value['createdAt']),
      };
    });

    return { name, data, columns };
  }

  async getPurchasedBooks() {
    const name = 'LISTA DE LIBROS';
    const columns = [
      { key: 'num', label: '#' },
      { key: 'book', label: 'LIBRO' },
      { key: 'category', label: 'CATEGORIA' },
    ];

    const selectBookAndCategory = await this.sequelize.query(
      `
        SELECT b.title AS book, IFNULL(c.name, 'Libro sin categoría') AS category
        FROM book AS b
        LEFT JOIN category AS c ON c.id = b.categoryId
        WHERE
          b.deletedAt IS NULL
        ORDER BY b.title ASC
        `,
      { nest: true },
    );

    const data = selectBookAndCategory.map((value, index) => {
      return {
        num: index + 1,
        book: value['book'],
        category: value['category'],
      };
    });

    return { name, data, columns };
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

    return localTime;
  }
}
