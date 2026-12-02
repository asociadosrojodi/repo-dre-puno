import { tryDomainTask } from '@/common/domain/try'
import repository from './repository'
import { UserCreateArgs, UserListDto, UserUpdateArgs } from './models'

class UsersDomain {
  listUsers(page: number, search?: string) {
    return tryDomainTask<UserListDto>(async () => {
      const result = await repository.listUsers(page, search)
      return result
    })
  }

  getUser(id: number) {
    return tryDomainTask(() => repository.getUser(id))
  }

  createUser(args: UserCreateArgs) {
    return tryDomainTask(() => repository.createUser(args))
  }

  updateUser(userId: number, args: UserUpdateArgs) {
    return tryDomainTask(() => repository.updateUser(userId, args))
  }

  updateUserStatus(userId: number, isActive: boolean) {
    return tryDomainTask(() => repository.updateUserStatus(userId, isActive))
  }

  getAllUserRoles() {
    return tryDomainTask(() => repository.getAllUserRoles())
  }

  getUserRolesConfig(userId: number) {
    return tryDomainTask(() => repository.getUserRolesConfig(userId))
  }

  setUserRolesConfig(userId: number, rolesIds: number[]) {
    return tryDomainTask(() => repository.setUserRolesConfig(userId, rolesIds))
  }

  updateUserPassword(userId: number, password: string) {
    return tryDomainTask(() => repository.updateUserPassword(userId, password))
  }

  updateLoginPassword(password: string) {
    return tryDomainTask(() => repository.updateLoginPassword(password))
  }

  deleteUser(userId: number, currentUserPassword: string) {
    return tryDomainTask(() =>
      repository.deleteUser(userId, currentUserPassword)
    )
  }
}

export default new UsersDomain()
