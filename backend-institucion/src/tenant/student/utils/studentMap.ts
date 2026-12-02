import { StudentEntity } from '../entities/student.entity';
import { StudentDto } from '../models';

export const StudentMap = (model: StudentEntity): StudentDto => {
  return {
    id: model.id,
    email: model.email,
    isActive: model.isActive,
    name: model.person.name.trim() + ' ' + model.person.lastName.trim(),
    dni: model.person.documentNumber,
    career: model.career.name,
  };
};
