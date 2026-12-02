import http from '@/common/http'
import store from '@/common/store'
import { AppInfoUpdateDto, UserInfoUpdateDto } from './dtos'
import { SystemConfigurationModel, UserInfoResponse } from './models'

export class SettingsRepository {
  getConfig() {
    return http.get<SystemConfigurationModel>('/settings/getConfig')
  }

  updateInfo(data: AppInfoUpdateDto) {
    return http.put<AppInfoUpdateDto>('/settings/updateName', data)
  }

  getShowPdfReader() {
    return http.get<boolean>('/settings/profile/getShowPdfReader')
  }

  updateLogo(file: File) {
    return http.putForm<string>('/settings/updateLogo', { file })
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

  updatePassword(currentPassword: string, newPassword: string) {
    return http.put(
      '/settings/profile/updatePassword/' + store.getters['getUser'].id,
      {
        currentPassword,
        newPassword,
      }
    )
  }

  getSupportEmails() {
    return http.get<{
      institution: string[]
      admin: string[]
    }>('/support/getEmails')
  }
}

export default new SettingsRepository()
