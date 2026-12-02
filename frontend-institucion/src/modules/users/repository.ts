import { ResponseData } from '@/common/domain/models'
import http from '@/common/http'
import {
  UserCreateArgs,
  UserListDto,
  UserDetailDto,
  UserUpdateStatus,
  UserRole,
  UserRolesConfig,
  UserUpdateArgs,
} from './models'

class UsersRepository {
  private readonly url = '/user'

  listUsers(page: number, search?: string) {
    return http.get<UserListDto>(
      this.url +
        `/findall?${Object.entries({ page, search })
          .filter(([_, value]) => value !== undefined)
          .map(([key, value]) => `${key}=${value}`)
          .join('&')}`
    )
  }

  getUser(id: number): Promise<ResponseData<UserDetailDto>> {
    return http.get<UserDetailDto>(this.url + `/findone/${id}`)
  }

  getAllUserRoles() {
    return http.get<UserRole[]>(this.url + `/findAllRoles`)
  }

  createUser(args: UserCreateArgs) {
    return http.post(this.url + `/create`, args)
  }

  updateUser(userId: number, args: UserUpdateArgs) {
    return http.put(this.url + `/update/` + userId, args)
  }

  updateUserStatus(userId: number, isActive: boolean) {
    return http.put<UserUpdateStatus>(this.url + `/updateStatus/${userId}`, {
      isActive,
    })
  }

  getUserRolesConfig(userId: number) {
    return http.get<UserRolesConfig[]>(this.url + `/getConfigRoles/${userId}`)
  }

  setUserRolesConfig(userId: number, rolesId: number[]) {
    return http.put(this.url + `/setConfigRoles/${userId}`, {
      rolesId,
    })
  }

  updateUserPassword(userId: number, password: string) {
    return http.put(this.url + `/updatePassword/${userId}`, {
      password,
    })
  }

  updateLoginPassword(password: string) {
    return http.put(`settings/profile/updatePassword`, {
      password,
    })
  }

  deleteUser(userId: number, currentUserPassword: string) {
    return http.put(this.url + `/delete/${userId}`, {
      password: currentUserPassword,
    })
  }
}

export default new UsersRepository()
