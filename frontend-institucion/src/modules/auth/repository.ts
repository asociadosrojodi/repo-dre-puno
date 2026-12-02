import http from '@/common/http'
import { AppDataDTO, LoginDTO } from './models'

class AuthRepository {
  readonly defaultBaseUrl = '/auth'
  readonly defaultPublicUrl = '/public'

  login(data: { email: string; password: string,recaptchaToken:string | null}) {
    return http.post<LoginDTO>(this.defaultBaseUrl + '/login', data)
  }

  getAppName() {
    return http.get<AppDataDTO>(this.defaultPublicUrl + '/getConfig')
  }

  resetPassword(email: string) {
    return http.post(this.defaultBaseUrl + '/reset-password', {
      email,
    })
  }

  verifyResetToken(token: string) {
    return http.post<{ success: boolean; message: string }>(
      this.defaultBaseUrl + '/verify-reset-token',
      {
        token,
      }
    )
  }

  changePassword(email: string, password: string, token: string) {
    return http.put(this.defaultBaseUrl + '/change-password', {
      email,
      password,
      token,
    })
  }
}

export default new AuthRepository()
