import http from '@/common/http'
import { AppInfoUpdateDto, UserInfoUpdateDto } from './dtos'
import { SystemConfigurationModel, UserInfoResponse } from './models'

export class SettingsRepository {
  getConfig() {
    return http.get<SystemConfigurationModel>('/public/getConfig')
  }

  updateInfo(data: AppInfoUpdateDto) {
    return http.put<AppInfoUpdateDto>('/settings/updateName', data)
  }

  updateLogo(file: File) {
    return http.putForm<string>('/settings/updateLogo', { file })
  }

  updateBanner(file: File) {
    return http.putForm<string>('/settings/updateBanner', { file })
  }

  updateFavicon(file: File) {
    return http.putForm<string>('/settings/updateFavicon', { file })
  }

  getUserInfo() {
    return http.get<UserInfoResponse>('/settings/profile/getUserInfo')
  }

  updateUserInfo(data: UserInfoUpdateDto) {
    return http.put<UserInfoResponse>('/settings/profile/updateUserInfo', data)
  }

  updateProfilePhoto(file: File) {
    return http.putForm<string>('/settings/profile/updateProfilePhoto', {
      file,
    })
  }
}

export default new SettingsRepository()
