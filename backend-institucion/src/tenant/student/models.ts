export interface StudentListResponse {
  page: number | string;
  pageSize: number;
  total: number;
  rows: Array<StudentDto>;
}

export interface StudentDto {
  id?: number;
  email: string;
  isActive: boolean;
  name: string;
  dni: string;
  career: string;
}

export interface StudentDetailDto extends StudentDto {}

export interface StudentUpdateStatus {
  isActive: boolean;
}

export interface StudentImport {
  DNI: string;
  NOMBRES: string;
  APELLIDOS: string;
  EMAIL: string;
  CARRERA: string;
}

export interface ImportResponse {
  numImportedCareers: number;
  careers: Array<string>;
  numImportedStudents: number;
  studentsNotImported: Array<StudentImport>;
  studentsImported: Array<StudentImport>;
}
