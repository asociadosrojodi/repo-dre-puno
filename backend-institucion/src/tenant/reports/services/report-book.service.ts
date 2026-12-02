import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/sequelize';
import { ExcelManager } from '../manager/excel.manager';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Sequelize } from 'sequelize';
import { ReportQueries } from '../queries/report.queries';
import { ReportDto } from '../dto/report.dto';
import { DownloadBooksByPeriodReport, DownloadGeneralReportFilter, DownloadStudentsReportFilter, FilterStudentsReport, GeneralReportFilter } from '../models';

@Injectable()
export class ReportBookService {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
  ) {}

  private pageSize = 50;

  async reportAllBooks(filter: GeneralReportFilter) {
    const { page, careerIds,categoryIds,isBought } = filter;
    const queryEditions = ReportQueries.allEditions({
      careerIds,
      categoryIds,
      isBought,
    });
    const queryLimitEditions = ReportQueries.limit(queryEditions, page);
    const queryCountEditions = ReportQueries.count(queryEditions);

    const editions: any[] = await this.sequelize.query(queryLimitEditions, { nest: true });
    const [count]: any[] = await this.sequelize.query(queryCountEditions, { nest: true });

    const result = {
      pagination: {
        current: page,
        pages: this.pageSize,
        total: count.total,
      },
      data: editions,
    };

    return result;
  }
  async downloadGeneralReport(excelResponse, filter: DownloadGeneralReportFilter) {

    const { careerIds, categoryIds, isBought } = filter;
    const columns = [
      { key: 'title', label: 'TITULO' },
      { key: 'authors', label: 'AUTORES' },
      { key: 'editorial', label: 'EDITORIAL' },
      { key: 'numberEdition', label: 'EDICIÓN' },
      { key: 'isbn', label: 'ISBN' },
      { key: 'categoryName', label: 'CATEGORÍA' },
      { key: 'source', label: 'FUENTE' },
      { key: 'language', label: 'IDIOMA' },
      { key: 'date', label: 'AÑO' },
      { key: 'numberPages', label: 'PAGINAS' },
      { key: 'isBought', label: 'COMPRADO' },
    ];

    let filterCareer:string = ''

    if (careerIds && careerIds.length > 0) {
      filterCareer = `AND id In (${careerIds.join(',')})`;
    }

    const queryCareers = `
    SELECT id, name
    FROM career
    WHERE
      deletedAt IS NULL
      ${filterCareer}
    `;

    const careers: any[] = await this.sequelize.query(queryCareers, { nest: true });

    for (let career of careers) {
      const queryEditions = ReportQueries.allEditions({
        careerIds: [career.id],
        categoryIds,
        isBought
      });
      career.content = await this.sequelize.query(queryEditions, { nest: true });
    }

    const manager = new ExcelManager(careers, columns);
    const report = manager.generate();
    excelResponse.attachment('reporte_libros.xlsx');
    return excelResponse.send(report);
  }

  async reportAllBooksByPdf(source: number, careerId?: number) {
    const queryEditions = ReportQueries.allEditionsOwn(careerId);

    const editions: any[] = await this.sequelize.query(queryEditions, { nest: true });

    return editions;
  }

  async download(excelResponse: any, source: number, careerId?: number) {
    const columns = [
      { key: 'title', label: 'TITULO' },
      { key: 'authors', label: 'AUTORES' },
      { key: 'editorial', label: 'EDITORIAL' },
      { key: 'numberEdition', label: 'EDICION' },
      { key: 'isbn', label: 'ISBN' },
      { key: 'categoryName', label: 'CATEGORIA' },
      // { key: 'source', label: 'FUENTE' },
      { key: 'language', label: 'IDIOMA' },
      { key: 'date', label: 'AÑO' },
      { key: 'numberPages', label: 'PAGINAS' },
      { key: 'isBought', label: 'COMPRADO' },
    ];

    const filterCareer = careerId ? `AND id = ${careerId}` : '';
    const queryCareers = `
    SELECT id, name
    FROM career
    WHERE
      deletedAt IS NULL
      ${filterCareer}
    ORDER BY name;
    `;
    const careers: any[] = await this.sequelize.query(queryCareers, { nest: true });

    for (let career of careers) {
      const queryEditions = ReportQueries.allEditionsOwn(career.id);
      career.content = await this.sequelize.query(queryEditions, { nest: true });
    }

    const manager = new ExcelManager(careers, columns);
    const report = manager.generate();
    excelResponse.attachment('reporte_libros.xlsx');
    return excelResponse.send(report);
  }

  async reportAllStudents(body:FilterStudentsReport) {
    const { page, careerIds } = body;
 
    const queryStudents = ReportQueries.allStudents(careerIds);
    const queryLimitStudents = ReportQueries.limit(queryStudents, page);
    const queryCountStudents = ReportQueries.count(queryStudents);

    const students: any[] = await this.sequelize.query(queryLimitStudents, { nest: true });
    const [count]: any[] = await this.sequelize.query(queryCountStudents, { nest: true });

    const result = {
      page,
      pageSize: this.pageSize,
      total: count.total,
      students,
    };

    return result;
  }

  async booksByPeriod(page?: number) {
    const queryStudents = ReportQueries.booksByPeriod();
    const queryLimitStudents = page ? ReportQueries.limit(queryStudents, page) : queryStudents;
    const queryCountStudents = ReportQueries.count(queryStudents);
    const students: any[] = await this.sequelize.query(queryLimitStudents, { nest: true });
    const [count]: any[] = await this.sequelize.query(queryCountStudents, { nest: true });

    const result = {
      page,
      pageSize: this.pageSize,
      total: count.total,
      students,
    };
    return result;
  }

  async booksByPeriodDetail(
    page: number,
    initDate?: string,
    endDate?: string,
  ) {
    const queryStudents = ReportQueries.booksByPeriodDetail(
      initDate,
      endDate,
    );
    const queryLimitStudents = page ? ReportQueries.limit(queryStudents, page) : queryStudents;
    const queryCountStudents = ReportQueries.count(queryStudents);
    const students: any[] = await this.sequelize.query(queryLimitStudents, { nest: true });
    const [count]: any[] = await this.sequelize.query(queryCountStudents, { nest: true });
    const result = {
      page:Number(page),
      pageSize: this.pageSize,
      total: count.total,
      students,
    };
    return result;
  }
  async readershipByInstitute(page?: number) {
    const queryStudents = ReportQueries.readershipByInstitute();
    const queryLimitStudents = page ? ReportQueries.limit(queryStudents, page) : queryStudents;
    const queryCountStudents = ReportQueries.count(queryStudents);
    const students: any[] = await this.sequelize.query(queryLimitStudents, { nest: true });
    const [count]: any[] = await this.sequelize.query(queryCountStudents, { nest: true });

    const result = {
      page,
      pageSize: this.pageSize,
      total: count.total,
      students,
    };
    return result;
  }

  async downloadStudents(excelResponse, body :DownloadStudentsReportFilter) {
    const columns = [
      { key: 'dni', label: 'DNI' },
      { key: 'fullname', label: 'NOMBRE' },
      { key: 'phone', label: '# CELULAR' },
      { key: 'email', label: 'CORREO' },
      { key: 'isActive', label: 'ESTADO' },
      { key: 'career', label: 'CARRERA' }
    ];
    const { careerIds } = body;

    const queryStudents = ReportQueries.allStudents(careerIds);

    const students: any[] = await this.sequelize.query(queryStudents, { nest: true });

    const reportSheetsDefinition: any[] = [
      {
        name: 'Reporte de Estudiantes', 
        content: students, 
      },
    ];
    const manager = new ExcelManager(reportSheetsDefinition, columns);// 🧐 es necesario validar
    const report = manager.generate();
    excelResponse.attachment('reporte_estudiantes.xlsx');
    return excelResponse.send(report);
  }
  async accessReport(page?: number, careerId?: string) {
    const queryStudents = ReportQueries.accessReport(careerId);
    const queryLimitStudents = page ? ReportQueries.limit(queryStudents, page) : queryStudents;
    const queryCountStudents = ReportQueries.count(queryStudents);
    const students: any[] = await this.sequelize.query(queryLimitStudents, { nest: true });
    const [count]: any[] = await this.sequelize.query(queryCountStudents, { nest: true });

    const result = {
      page,
      pageSize: this.pageSize,
      total: count.total,
      students,
    };
    return result;
  }

  async inactivityReport(page: number, careerId?: string) {
    const queryStudents = ReportQueries.inactivityReport(careerId);
    const queryLimitStudents = page ? ReportQueries.limit(queryStudents, page) : queryStudents;
    const queryCountStudents = ReportQueries.count(queryStudents);
    const students: any[] = await this.sequelize.query(queryLimitStudents, { nest: true });
    const [count]: any[] = await this.sequelize.query(queryCountStudents, { nest: true });

    const result = {
      page,
      pageSize: this.pageSize,
      total: count.total,
      students,
    };
    return result;
  }
  async reportReadingTime(body:FilterStudentsReport) {
    const { page, careerIds } = body;

    const queryStudents = ReportQueries.reportReadingTime(careerIds);
    const queryLimitStudents = page ? ReportQueries.limit(queryStudents, page) : queryStudents;
    const queryCountStudents = ReportQueries.count(queryStudents);
    const students: any[] = await this.sequelize.query(queryLimitStudents, { nest: true });
    const [count]: any[] = await this.sequelize.query(queryCountStudents, { nest: true });
    const bookNames: any[]= await this.sequelize.query(ReportQueries.bookNames(), { nest: true });
    students.forEach(student => {
      const book = bookNames.find(book => book.id === student.editionId);
      student.bookTitle = book ? book.title : 'N/A';
    });
    const result = {
      page,
      pageSize: this.pageSize,
      total: count.total,
      students
    };
    return result;
  }
   formatReadingTime (time: number)  {
    let retorno = '';
    const hours = time / 3600;
    if (hours >= 1) {
      const wholeHours = Math.floor(hours);
      const minutes = Math.round((hours - wholeHours) * 60);
      retorno = `${wholeHours} h ${minutes} m`;
    } else {
      const minutes = time / 60;
      if (minutes >= 1) {
        const wholeMinutes = Math.floor(minutes);
        const seconds = Math.round((minutes - wholeMinutes) * 60);
        retorno = `${wholeMinutes} m ${seconds} s`;
      } else {
        const seconds = time;
        retorno = `${Number(seconds).toFixed(0)} s`; // Asegúrate de que seconds sea un número
      }
    }
    return retorno;
  };

  async downloadTimeReadReport(excelResponse, body:DownloadStudentsReportFilter) {
    const columns = [
      { key: 'fullname', label: 'NOMBRE' },
      { key: 'documentNumber', label: 'DNI' },
      { key: 'email', label: 'CORREO' },
      { key: 'bookTitle', label: 'TITULO' },
      { key: 'career', label: 'CARRERA' },
      { key: 'readingTime', label: 'TIEMPO DE LECTURA' },
    ];
    const { careerIds } = body;
    const queryStudents = ReportQueries.reportReadingTime(careerIds);
    const students: any[] = await this.sequelize.query(queryStudents, { nest: true });
    const bookNames: any[]= await this.sequelize.query(ReportQueries.bookNames(), { nest: true });
    students.forEach(student => {
      const book = bookNames.find(book => book.id === student.editionId);
      student.bookTitle = book ? book.title : 'N/A';
      student.fullname = `${student.name} ${student.lastName}`;
      student.readingTime = this.formatReadingTime(student.readingTime);
    });

    const manager = new ExcelManager([
      {
        name: 'Reporte Tiempo de Lectura',
        content: students
      }
    ], columns);
    const report = manager.generate();
    excelResponse.attachment('reporte_tiempo_lectura.xlsx');
    return excelResponse.send(report);
  }

  async downloadBooksByPeriodReport(excelResponse, body: DownloadBooksByPeriodReport) {
    const columns = [
      { key: 'title', label: 'TÍTULOS' },
      { key: 'authors', label: 'AUTORES' },
      { key: 'isbn', label: 'ISBN' },
      { key: 'email', label: 'CORREO' },
      { key: 'visitedAt', label: 'FECHA' },
    ];
    const {initDate,endDate } = body;
    const queryStudents = ReportQueries.booksByPeriodDetail(initDate, endDate);
    const students: any[] = await this.sequelize.query(queryStudents, { nest: true });

    const manager = new ExcelManager([
      {
        name: 'Reporte de Libros por Periodo',
        content: students
      }
    ], columns);
    const report = manager.generate();
    excelResponse.attachment('reporte_libros_por_periodo.xlsx');
    return excelResponse.send(report);
  }
  
  async downloadReport(excelResponse: any, data: ReportDto) {
    const { columns, reportId, reportName, careerId, source } = data;

    const reportsList = [
      'reportAllBooks',
      'reportAllStudents',
      'readershipByInstitute',
      'booksByPeriod',
      'booksByPeriodDetail',
      'accessReport',
      'inactivityReport',
      'reportReadingTime',
    ];
    const institutionMethods = [
      'readershipByInstitute',
      'booksByPeriod',
      'booksByPeriodDetail',
      'inactivityReport',
    ];

    const careerMethods = ['accessReport', 'reportReadingTime'];
    const reportMethod = reportsList[reportId];

    const filterCareer = careerId ? `AND id = ${careerId}` : '';

    const queryCareers = `
    SELECT id, name
    FROM career
    WHERE
      deletedAt IS NULL
      ${filterCareer}
    ORDER BY name;
    `;
    let careers: any[] = await this.sequelize.query(queryCareers, { nest: true });

    const queryEditions = (reportMethod, careerId) => {
      if (institutionMethods.includes(reportMethod)) {
        return ReportQueries[reportMethod]();
      } else if (careerMethods.includes(reportMethod)) {
        return ReportQueries[reportMethod](careerId);
      } else {
        return '';
      }
    };
    const students: any[] = await this.sequelize.query(
      queryEditions(reportMethod, careerId),
      { nest: true },
    );
    if (institutionMethods.includes(reportMethod)) {
      const career = careers[0];
      career.content = students;
      careers = [];
      careers.push(career);
    } else if (careerMethods.includes(reportMethod)) {
      for (let career of careers) {
        career.content = students.filter((item) => Number(item.careerId) === career.id);
      }
    }

    const manager = new ExcelManager(careers, columns);
    const report = manager.generate();
    excelResponse.attachment('reporte_libros.xlsx');
    return excelResponse.send(report);
  }
}
