import { ConnectionEnum } from '@/config/enums/connection.enum';
import { HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { StudentEntity } from '../entities/student.entity';
import { StudentHelper } from '../helpers/student.helper';
import { StudentProfile } from '../models/student-profile';
import { Transaction } from 'sequelize';

@Injectable()
export class StudentService {
  constructor(
    @InjectModel(StudentEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly studentEntity: typeof StudentEntity
  ) {}

  async findByEmail(email: string) {
    const student = await this.studentEntity.findOne({
      where: { email },
      include: [{ association: 'person' }],
    });

    if (!student) {
      throw new NotFoundException(`No se encontró el correo: ${email}`);
    }
    if (!student.isActive) {
      throw new HttpException('Estudiante inactivo', HttpStatus.BAD_REQUEST);
    }
    if (!student.isEmailVerified) {
      throw new HttpException('Correo no verificado', HttpStatus.BAD_REQUEST);
    }

    return student;
  }

  async findOne(options: {}) {
    const findUser = await this.studentEntity.findOne(options);
    if (!findUser) throw new Error(`No encontramos el Estudiante`);
    return findUser;
  }

  async profile(studentId: number, transaction?: Transaction): Promise<StudentProfile> {
    const student = await this.studentEntity.findOne({
      where: { id: studentId },
      include: [{ association: 'person' }],
      transaction,
    });

    return StudentHelper.map(student);
  }

  async update<T>({
    id,
    data,
    transaction,
  }: {
    id: number;
    data: T;
    transaction?: Transaction;
  }): Promise<void> {
    const [, student] = await this.studentEntity.update(
      {
        ...data,
      },
      {
        where: {
          id,
        },
        transaction,
        returning: true,
      },
    );
  }
}
