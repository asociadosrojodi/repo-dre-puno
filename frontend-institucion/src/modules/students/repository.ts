import { ResponseData } from '@/common/domain/models'
import http from '@/common/http'
import {
  UserArgs,
  UserListDto,
  UserUpdateStatus,
  ImportResponse,
} from './models'

class UsersRepository {
  private readonly url = '/student'

  listUsers(page: number, search?: string, career?: number) {
    return http.post<UserListDto>(this.url + `/list-all`, {
      filters: {
        search,
        career,
      },
      pagination: {
        limit: 10,
        page,
      },
      sorts: [],
    })
  }

  getUser(id: number) {
    return http.get(this.url + '/findone/' + id)
  }

  createUser(args: UserArgs) {
    return http.post(this.url + `/create`, args)
  }

  updateUser(userId: number, args: UserArgs) {
    return http.put(this.url + `/update/` + userId, args)
  }

  updateUserStatus(userId: number, isActive: boolean) {
    return http.put<UserUpdateStatus>(this.url + `/updateStatus/${userId}`, {
      isActive,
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

  deleteStudents(studentIds: number[]) {
    const url = this.url + '/delete'
    const data = { studentIds }

    return http.put(url, data)
  }

  importStudents(file: File) {
    return http.putForm<ImportResponse>(this.url + '/import', {
      file,
    })
  }

  downloadTemplate() {
    return http.get(this.url + '/export')
  }
}

export default new UsersRepository()
