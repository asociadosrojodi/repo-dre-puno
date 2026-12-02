export interface UserListDtoUser {
  id?: number
  name: string
  email: string
  isActive: boolean
  mainRole: string
}
export interface UserListDto {
  page: number
  pageSize: number
  total: number
  users: UserListDtoUser[]
}

export interface UserCreateArgs {
  email: string
  name: string
  password: string
  rolesId: number[]
}

export interface UserUpdateArgs {
  email: string
  name: string
  rolesId: number[]
}

export interface UserRole {
  id: string
  name: string
}

export interface UserDetailDto extends UserListDtoUser {}

export interface UserUpdateStatus {
  isActive: boolean
}

export interface UserRolesConfig {
  id: number
  name: string
  isAssigned: boolean
}
