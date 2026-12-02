export interface UserListDtoUser {
  id?: number
  email: string
  isActive: boolean
  name: string
  dni: string
  career: string
}
export interface UserListDto {
  page: number
  pageSize: number
  total: number
  rows: UserListDtoUser[]
}

export interface UserArgs {
  dni: string
  name: string
  lastName: string
  careerId: number
  email: string
}

export interface UserRole {
  id: string
  name: string
}

export interface UserUpdateStatus {
  isActive: boolean
}

// excel
export interface ImportResponse {
  numImportedCareers: number
  careers: Array<string>
  numImportedStudents: number
  studentsNotImported: Array<StudentImport>
  studentsImported: Array<StudentImport>
}

export interface StudentImport {
  DNI: string
  NOMBRES: string
  APELLIDOS: string
  EMAIL: string
  CARRERA: string
  MOTIVO?: string
}
