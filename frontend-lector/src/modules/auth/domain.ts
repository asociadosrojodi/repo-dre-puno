import { tryDomainTask } from '@/common/domain/try'
import store from '@/common/store'
import repository from './repository'

class AuthDomain {
  async login(email: string, password: string) {
    return tryDomainTask(async () => {
      const { data } = await repository.login({ email, password })
      store.commit('setToken', data.token)
      store.commit('setAdminToken', data.tokenReaderBook)
      store.commit('setUser', data.user)
      store.commit('setModules', data.modules)
      store.commit('setInstitution',data.institution)
    })
  }

  logout() {
    return tryDomainTask(async () => {
      // Delete session info
      store.commit('setUser', null)
      store.commit('setToken', null)
    })
  }

  resetPassword(email: string) {
    return tryDomainTask(() => repository.resetPassword(email))
  }

  verifyResetToken(resetToken: string) {
    return tryDomainTask(() => repository.verifyResetToken(resetToken))
  }

  changePassword(email: string, password: string, token: string) {
    return tryDomainTask(() =>
      repository.changePassword(email, password, token)
    )
  }
}

export default new AuthDomain()
