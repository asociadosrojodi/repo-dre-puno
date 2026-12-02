import { tryDomainTask } from '@/common/domain/try'
import repository from './repository'
import { ImportResponse, UserArgs, UserListDto } from './models'

class UsersDomain {
  async listUsers(page: number, search?: string, career?: number) {
    return tryDomainTask<UserListDto>(async () => {
      const result = await repository.listUsers(page, search, career)
      return result
    })
  }

  async getUser(id: number) {
    return tryDomainTask(() => repository.getUser(id))
  }

  async createUser(args: UserArgs) {
    return tryDomainTask(() => repository.createUser(args))
  }

  async updateUser(userId: number, args: UserArgs) {
    return tryDomainTask(() => repository.updateUser(userId, args))
  }

  async updateUserStatus(userId: number, isActive: boolean) {
    return tryDomainTask(() => repository.updateUserStatus(userId, isActive))
  }

  async updateUserPassword(userId: number, password: string) {
    return tryDomainTask(() => repository.updateUserPassword(userId, password))
  }

  async updateLoginPassword(password: string) {
    return tryDomainTask(() => repository.updateLoginPassword(password))
  }

  async importStudents(file: File) {
    return tryDomainTask<ImportResponse>(async () => {
      const result = await repository.importStudents(file)
      return result
    })
  }

  async downloadTemplate() {
    return tryDomainTask(async () => {
      const result = await repository.downloadTemplate()
      return result
    })
  }

  async deleteStudents(studentIds: number[]) {
    return tryDomainTask(() => repository.deleteStudents(studentIds))
  }
}

export default new UsersDomain()
