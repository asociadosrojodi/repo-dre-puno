// import http from '../../common/http'
import http from '@/common/http'
import { AppDataDTO, AppNameDto, LoginDTO } from './models'

class AuthRepository {
  readonly defaultBaseUrl = '/auth'
  readonly defaultPublicUrl = '/public'

  login(data: { email: string; password: string }) {
    return http.post<LoginDTO>(this.defaultBaseUrl + '/login', data)
  }

  // getAppName(): Promise<AppNameDto> {
  //   // return http.get<AppNameDto>('/public/app')
  //   return http
  //     .get<AppNameDto>(this.defaultPublicUrl + '/applicationName')
  //     .then()
  // }

  // getAppName(): Promise<AppNameDto> {
  //   // return http.get<AppNameDto>('/public/app')
  //   return Promise.resolve({
  //     applicationName: 'Biblioteca Rojodi',
  //   })
  //}

  getAppName() {
    return http.get<AppDataDTO>(this.defaultPublicUrl + '/getConfig')
  }
}

export default new AuthRepository()
