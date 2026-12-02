import { tryDomainTask } from '@/common/domain/try'
import store from '@/common/store'
import { LoginDTO } from './models'
import repository from './repository'

class AuthDomain {
  async login(email: string, password: string) {
    return tryDomainTask(async () => {
      // Request login
      const { data, message } = await repository.login({ email, password })

      // Save session info
      store.commit('setToken', data.token)
      store.commit('setUser', data.user)
      store.commit('setModules', data.modules)
      store.commit('setPermissions', data.permissions)
      store.commit('setRoles', data.roles)
      // store.commit('setSettings', data.settings)
    })
  }

  logout() {
    return tryDomainTask(async () => {
      // Delete session info
      store.commit('setUser', null)
      store.commit('setToken', null)
    })
  }
}

export default new AuthDomain()
