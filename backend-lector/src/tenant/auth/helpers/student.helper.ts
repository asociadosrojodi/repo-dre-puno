import { StudentEntity } from '../entities/student.entity';
import { StudentProfile } from '../models/student-profile';

export class StudentHelper {
  static map = (student: StudentEntity): StudentProfile => {
    return {
      name: student.person.name,
      lastname: student.person.lastName,
      email: student.email,
      studentId: student.id,
      avatar: student.avatar,
      phone: student.person.phone,
      isActive: student.isActive,
      isEmailVerified: student.isEmailVerified,
      document: student.person.documentNumber,
    };
  };
}
