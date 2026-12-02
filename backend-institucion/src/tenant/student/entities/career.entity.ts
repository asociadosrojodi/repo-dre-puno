import { CareerEntity as TenantCareerEntity } from '@/tenant/book/entities/career.entity';
import { HasMany } from 'sequelize-typescript';
import { StudentEntity } from './student.entity';

export class CareerEntity extends TenantCareerEntity {
  @HasMany(() => StudentEntity)
  students: Array<StudentEntity>;
}
