import { tryDomainTask } from '@/common/domain/try'
import store from '@/common/store'
import repository from './repository'

class AuthDomain {
  async login(body: {
    email: string, password: string,recaptchaToken:string | null
  }) {
    return tryDomainTask(async () => {
      const { data } = await repository.login(body)

      store.commit('setRequestSecurePassword', data.requestSecurePassword)
      store.commit('setToken', data.token)
      store.commit('setUser', data.user)
      store.commit('setModules', data.modules)
    })
  }

  logout() {
    return tryDomainTask(async () => {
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
