import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { Op, Transaction, col, fn, where } from 'sequelize';
import { StudentFilterDto } from '../dto/filter.dto';
import { PersonEntity } from '../entities/person.entity';
import { StudentEntity } from '../entities/student.entity';
import { ImportResponse, StudentImport, StudentListResponse } from '../models';
import { hash } from 'bcrypt';
import { StudentDto } from '../dto/student.dto';
import { PersonDto } from '../dto/person.dto';
import { UpdateStatusDto } from '../dto/update-status.dto';
import { BadRequestException } from '@nestjs/common/exceptions';
import { UpdatePasswordDto } from '../dto/update-password.dto';
import { read, utils, WorkBook, WorkSheet } from 'xlsx';
import { CareerEntity } from '../entities/career.entity';
import { Srt } from '@/common/utils/srt';
import { HashPasswordStudentEnum } from '../enums/hash-password';
import { ConfigService } from '@nestjs/config';
import { SendPasswordEvent } from '@/events/events/send-password.event';
import { EventEmitter2 } from '@nestjs/event-emitter';
import * as path from 'path';
import * as fs from 'fs';
import * as ExcelJS from 'exceljs';
import { Sequelize } from 'sequelize-typescript';
import { ValidPassword } from '@/tenant/settings/helpers/valid-password.helper';

@Injectable()
export class StudentService {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    // Tenant
    @InjectModel(StudentEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly studentEntity: typeof StudentEntity,
    @InjectModel(PersonEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly personEntity: typeof PersonEntity,
    @InjectModel(CareerEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly careerEntity: typeof CareerEntity,

    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2,
  ) { }

  async listAll(body: StudentFilterDto): Promise<StudentListResponse> {
    const {
      filters: { search, career },
      pagination: { limit, page },
    } = body;

    const sqlCount = `
    SELECT COUNT(*) total
    `;

    const sqlHeader = `
    SELECT
      s.id,
      s.email,
      s.isActive,
      CONCAT(TRIM(p.name),' ',TRIM(p.lastName)) name,
      p.documentNumber,
      c.name career
    `;

    const sqlBody = `
    FROM student s
    INNER JOIN person p ON s.personId = p.id 
    INNER JOIN career c ON s.careerId = c.id
    WHERE
      s.deletedAt IS NULL
      AND p.deletedAt IS NULL
      AND c.deletedAt IS NULL
      ${career ? `AND c.id = ${career}` : ''}
      ${search
        ? `AND (
              s.email LIKE '%${search}%'
              OR CONCAT(TRIM(p.name),' ',TRIM(p.lastName)) LIKE '%${search}%'
              OR p.documentNumber LIKE '%${search}%'
              OR c.name LIKE '%${search}%'
            )`
        : ''
      }
    `;

    const sqlFooter = `
    LIMIT ${limit} 
    OFFSET ${limit * Number(page)}
    `;

    const querySelect = Srt.queryInLine(`
    ${sqlHeader}
    ${sqlBody}
    ${sqlFooter}
    `);

    const queryCount = Srt.queryInLine(`
    ${sqlCount}
    ${sqlBody}
    `);

    const rows: any[] = await this.sequelize.query(querySelect, { nest: true });
    const [{ total }]: any[] = await this.sequelize.query(queryCount, { nest: true });

    return {
      page,
      pageSize: limit,
      total,
      rows: rows.map((item) => ({
        id: item.id,
        email: item.email,
        isActive: item.isActive,
        name: item.name,
        dni: item.documentNumber,
        career: item.career,
      })),
    };
  }

  async findOne(studentId: number) {
    const findStudent = await this.studentEntity.findByPk(studentId, {
      include: [{ association: 'person' }],
    });

    if (!findStudent) {
      throw new BadRequestException('¡Estudiante no encontrado!');
    }

    const findCareers = await this.careerEntity.findAll();
    const careers = findCareers.map((career) => ({
      value: career.id,
      label: career.name,
    }));
    const index = careers.findIndex((career) => career.value === findStudent.careerId);

    const result = {
      dni: findStudent.person.documentNumber,
      name: findStudent.person.name,
      lastName: findStudent.person.lastName,
      careers,
      index,
      email: findStudent.email,
    };

    return result;
  }

  async create(body: StudentDto, t: Transaction) {
    const { careerId, email, dni, name, lastName } = body;

    if (dni.length !== 8) {
      throw new NotFoundException('¡El DNI debe tener 8 dígitos!');
    }

    const trimEmail = email.trim();
    await this.verifyEmail(0, trimEmail);

    const password = dni;
    const encryptPassword = await hash(password, 12);

    const findCareer = await this.careerEntity.findByPk(careerId);
    if (!findCareer) {
      throw new NotFoundException('¡Carrera no encontrada!');
    }

    const person = { dni, name, lastName };
    const newPerson = await this.createPerson(person, t);

    const values = {
      email: trimEmail,
      password: encryptPassword,
      careerId,
      personId: newPerson.id,
      isEmailVerified: true,
      isActive: true,
    };

    const newStudent = await this.studentEntity.create(values, { transaction: t });

    const enableNotification = this.configService.get<string>('ENABLE_NOTIFICACION');

    if (enableNotification === 'true') {
      const emailFrom = this.configService.get<string>('MAIL_FROM');
      const from = `bibliotecalatina" <${emailFrom}>`;
      const sendPasswordEvent = new SendPasswordEvent();
      sendPasswordEvent.from = from;
      sendPasswordEvent.email = trimEmail;
      sendPasswordEvent.name = person.name + ' ' + person.lastName;
      sendPasswordEvent.password = password;
      this.eventEmitter.emit('send.password', sendPasswordEvent);
    }

    return newStudent;
  }

  async createPerson(person: PersonDto, t: Transaction) {
    const { dni, name, lastName } = person;

    const findDni = await this.personEntity.findOne({
      where: { documentNumber: dni },
    });

    if (findDni) {
      throw new NotFoundException('¡El DNI ya se encuentra registrado!');
    }

    const newPerson = await this.personEntity.create(
      { name, lastName, documentNumber: dni },
      { transaction: t },
    );

    return newPerson;
  }

  async update(id: number, body: StudentDto, t: Transaction) {
    const { dni, name, lastName, careerId, email } = body;

    if (dni.length !== 8) {
      throw new NotFoundException('¡El DNI debe tener 8 dígitos!');
    }

    const findCareer = await this.careerEntity.findByPk(careerId);
    if (!findCareer) {
      throw new NotFoundException('¡Carrera no encontrada!');
    }

    const findStudent = await this.studentEntity.findByPk(id);
    if (!findStudent) {
      throw new NotFoundException('¡Estudiante no encontrado!');
    }

    const trimEmail = email.trim();
    await this.verifyEmail(id, trimEmail);

    const person = { id: findStudent.personId, dni, name, lastName };
    await this.updatePerson(person, t);
    await findStudent.update({ email, careerId }, { transaction: t });
  }

  async updatePerson(person: any, t: Transaction) {
    const { id, dni, name, lastName } = person;
    const findDni = await this.personEntity.findOne({
      where: {
        id: { [Op.ne]: id },
        documentNumber: dni,
      },
    });
    if (findDni) {
      throw new NotFoundException('¡El DNI ya se encuentra registrado!');
    }

    const findPerson = await this.personEntity.findByPk(id);
    await findPerson.update({ name, lastName, documentNumber: dni }, { transaction: t });
  }

  async updateStatus(id: number, body: UpdateStatusDto, t: Transaction) {
    const { isActive } = body;
    const updated = await this.studentEntity.update(
      {
        isActive,
      },
      {
        where: { id },
        transaction: t,
      },
    );

    await this.studentEntity.update(
      {
        isActive,
      },
      { where: { id }, transaction: t },
    );

    return updated;
  }

  async updatePassword(
    id: number,
    body: UpdatePasswordDto,
    t: Transaction,
  ) {
    const { password } = body;

    const requestSecurePassword = (this.configService.get<string>('ENABLE_SECURE_PASSWORD') === 'true');

    if (requestSecurePassword) ValidPassword.test(password);

    const findStudent = await this.studentEntity.findByPk(id);
    if (!findStudent) {
      throw new NotFoundException('¡Estudiante no encontrado!');
    }

    const encryptPassword = await hash(password, 12);
    await findStudent.update({ password: encryptPassword }, { transaction: t });
  }

  async verifyEmail(id: number, email: string) {
    const find = await this.studentEntity.findOne({
      where: {
        id: { [Op.ne]: id },
        email,
      },
    });

    if (find) {
      throw new NotFoundException(`¡El correo ${email} ya se encuentra registrado!`);
    }
  }

  async delete(studentIds: number[], t: Transaction) {
    const findStudents = await this.studentEntity.findAll({
      attributes: ['id', 'personId', 'email'],
      where: { id: { [Op.in]: studentIds } },
    });
    if (findStudents.length !== studentIds.length) {
      throw new Error('¡Algunos estudiantes no fueron encontrados!');
    }

    await this.studentEntity.destroy({
      where: { id: { [Op.in]: studentIds } },
      force: true,
      transaction: t,
    });

    await this.personEntity.destroy({
      where: { id: { [Op.in]: findStudents.map((item) => item.personId) } },
      force: true,
      transaction: t,
    });
  }

  async import(excel: Express.Multer.File, t: Transaction) {
    const workBook: WorkBook = read(excel.buffer, {
      type: 'buffer',
      cellDates: true,
      cellNF: false,
    });

    const sheetName = workBook?.SheetNames[0];
    const sheet: WorkSheet = workBook.Sheets[sheetName];

    const studentsImport: StudentImport[] = utils.sheet_to_json(sheet, { skipHidden: true });
    if (studentsImport.length > 101) {
      throw new NotFoundException(
        'Lo sentimos, de momento solo se permite la importación masiva de máximo 100 estudiantes.',
      );
    }

    const findStudents = await this.studentEntity.findAll({
      include: [{ association: 'person' }],
    });

    const studentsNotImported = [];
    const personsToImport = [];
    const studentsToImport = [];
    const careers = [];
    const sendEmails = [];

    const lastPerson = await this.personEntity.findOne({
      attributes: ['id'],
      order: [['id', 'DESC']],
    });
    let lastPersonId: number = lastPerson?.id ?? 0;

    for (const student of studentsImport) {
      const dni = student.DNI.toString().trim();
      const nombres = student.NOMBRES.toString().trim();
      const apellidos = student.APELLIDOS.toString().trim();
      const email = student.EMAIL.toString().trim();
      const carrera = student.CARRERA.toString().trim();

      // Verificamos que el DNI sea de 8 dígitos
      if (dni.length !== 8) {
        studentsNotImported.push({ ...student, MOTIVO: '¡El DNI debe tener 8 dígitos!' });
        continue;
      }

      const checkDocument = findStudents.some(
        (item) => Srt.toLowerCase(item.person.documentNumber) === Srt.toLowerCase(dni),
      );
      if (checkDocument) {
        studentsNotImported.push({
          ...student,
          MOTIVO: `¡El DNI (${dni}) ya se encuentra registrado en la institución!`,
        });
        continue;
      }

      const checkEmailInExcel = studentsToImport.some(
        (item) => Srt.toLowerCase(item.email) === Srt.toLowerCase(email),
      );
      if (checkEmailInExcel) {
        studentsNotImported.push({
          ...student,
          MOTIVO: `¡El EMAIL (${email}) se encuentra repetido en el excel!`,
        });
        continue;
      }

      const checkDocumentInExcel = personsToImport.some(
        (item) => Srt.toLowerCase(item.documentNumber) === Srt.toLowerCase(dni),
      );
      if (checkDocumentInExcel) {
        studentsNotImported.push({
          ...student,
          MOTIVO: `¡El DNI (${dni}) se encuentra repetido en el excel!`,
        });
        continue;
      }

      const career = await this.careerEntity.findOne({
        where: {
          name: where(fn('LOWER', fn('TRIM', col('name'))), '=', carrera.toLowerCase()),
        },
      });
      if (!career) {
        studentsNotImported.push({ ...student, MOTIVO: `¡La CARRERA (${carrera}) no existe!` });
        continue;
      }
      careers.push(career);

      lastPersonId++;
      const dataPerson = {
        id: lastPersonId,
        name: Srt.toCamelCase(nombres),
        lastName: Srt.toCamelCase(apellidos),
        documentNumber: dni,
      };
      personsToImport.push(dataPerson);

      const password = dni;
      const passwordHash = await hash(password, HashPasswordStudentEnum.SIZE);

      const dataStudent = {
        email: Srt.toLowerCase(email),
        password: passwordHash,
        careerId: career.id,
        personId: dataPerson.id,
        isEmailVerified: true,
        isActive: true,
      };
      studentsToImport.push(dataStudent);

      sendEmails.push({
        email: dataStudent.email,
        name: dataPerson.name + ' ' + dataPerson.lastName,
        password: password,
      });
    }

    const personsBulk = await this.personEntity.bulkCreate(personsToImport, { transaction: t });
    personsBulk.forEach((value, key) => {
      studentsToImport[key].personId = value.id;
    });

    const studentBulk = await this.studentEntity.bulkCreate(studentsToImport, { transaction: t });

    const mapStudentsImported: StudentImport[] = studentBulk.map((item) => {
      const person = personsBulk.find((person) => person.id === item.personId);
      const career = careers.find((career) => career.id === item.careerId);
      return {
        DNI: person.documentNumber,
        NOMBRES: person.name,
        APELLIDOS: person.lastName,
        EMAIL: item.email,
        CARRERA: career.name,
      };
    });

    const response: ImportResponse = {
      numImportedCareers: 0,
      careers: careers.map((item) => item.name),
      numImportedStudents: studentsToImport.length,
      studentsNotImported: studentsNotImported,
      studentsImported: mapStudentsImported,
    };

    // Envió de correos
    const enableNotification = this.configService.get<string>('ENABLE_NOTIFICACION');

    if (enableNotification === 'true') {
      this.eventEmitter.emit('send.emails', {emails: sendEmails });
    }

    return response;
  }

  async export() {
    const fileName = 'plantilla_alumnos.xlsx';
    const url = path.join(__dirname, '..', '..', '../../src/assets/' + fileName);

    return fs.readFileSync(url, { encoding: 'base64' });
  }

  async generateExcel() {
    const data = [
      {
        DNI: '00000001',
        NOMBRES: 'Michael Phelps',
        APELLIDOS: 'Libby Lenton',
        EMAIL: 'botov72369@jernang.com',
        CARRERA: '',
      },
    ];

    const findCareers = await this.careerEntity.findAll({
      attributes: ['name'],
      order: [['name', 'ASC']],
    });
    const dropdownOptions = findCareers.map((item) => item.name);

    // Crear un nuevo archivo de Excel usando ExcelJS
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Hoja1');

    // Definir estilo para la primera fila (cabecera)
    const headerRow = worksheet.addRow(['DNI', 'NOMBRES', 'APELLIDOS', 'EMAIL', 'CARRERA']);

    // Aplicar estilos a las celdas individuales
    for (let i = 1; i <= 5; i++) {
      headerRow.getCell(i).font = { color: { argb: 'FFFFFFFF' } }; // Letra blanca
      headerRow.getCell(i).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: '00008B' },
      }; // Fondo azul
    }

    // Agregar datos a la hoja de cálculo
    data.forEach((item) => {
      worksheet.addRow([item.DNI, item.NOMBRES, item.APELLIDOS, item.EMAIL, '']);
    });

    // Ajustar el ancho de las columnas al contenido de las celdas
    for (let i = 1; i <= 5; i++) {
      let maxCellLength = 0;
      worksheet.getColumn(i).eachCell({ includeEmpty: true }, (cell) => {
        const cellLength = cell.text.length;
        if (cellLength > maxCellLength) {
          maxCellLength = cellLength;
        }
      });
      worksheet.getColumn(i).width = maxCellLength < 10 ? 12 : maxCellLength + 2;
    }

    // Crea una nueva hoja de cálculo
    const careersSheet = workbook.addWorksheet('Carreras');

    // Agrega las carreras a la nueva hoja de cálculo
    dropdownOptions.forEach((career, index) => {
      careersSheet.getCell(`A${index + 1}`).value = career;
    });

    // Oculta la nueva hoja de cálculo
    careersSheet.state = 'hidden';

    // Aplica la validación de datos a las celdas de la columna 5 a partir de la fila 2
    for (let i = 2; i <= worksheet.rowCount; i++) {
      const cell = worksheet.getCell(`E${i}`);
      cell.protection = { locked: false };
      cell.dataValidation = {
        type: 'list',
        formulae: [`Carreras!A1:A${dropdownOptions.length}`],
        showErrorMessage: true,
        errorTitle: 'Valor inválido',
        error: 'El valor debe estar en la lista de opciones',
      };
    }

    // Establecer el ancho de la columna 5 a 70.71
    worksheet.getColumn(5).width = 70.71;

    const buffer = await workbook.xlsx.writeBuffer();
    const base64Data = Buffer.from(buffer).toString('base64');
    return base64Data;
  }
}
