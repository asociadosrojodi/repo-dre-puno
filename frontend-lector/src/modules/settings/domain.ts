import { tryDomainTask } from '@/common/domain/try'
import repository from './repository'
import { AppInfoUpdateDto, UserInfoUpdateDto } from './dtos'
import { SystemConfigurationModel, UserInfoResponse } from './models'

class SettingDomain {
  getConfig() {
    return tryDomainTask<SystemConfigurationModel>(() => repository.getConfig())
  }

  updateInfo(data: AppInfoUpdateDto) {
    return tryDomainTask<AppInfoUpdateDto>(async () => {
      return await repository.updateInfo(data)
    })
  }

  getShowPdfReader() {
    return tryDomainTask<boolean>(async () => {
      return await repository.getShowPdfReader()
    })
  }

  updateLogo(file: File) {
    return tryDomainTask<string>(async () => {
      return await repository.updateLogo(file)
    })
  }

  // updatePwaIcon(file: File) {
  //   return tryDomainTask<string>(async () => {
  //     return await repository.updatePwaIcon(file)
  //   })
  // }

  updateFavicon(file: File) {
    return tryDomainTask<string>(async () => {
      return await repository.updateFavicon(file)
    })
  }

  // updateNotificationSound(file: File) {
  //   return tryDomainTask<string>(async () => {
  //     return await repository.updateNotificationSound(file)
  //   })
  // }

  getUserInfo() {
    return tryDomainTask<UserInfoResponse>(async () => {
      return await repository.getUserInfo()
    })
  }

  updateUserInfo(data: UserInfoUpdateDto) {
    return tryDomainTask<UserInfoResponse>(async () => {
      return await repository.updateUserInfo(data)
    })
  }

  updateProfilePhoto(file: File) {
    return tryDomainTask<string>(async () => {
      return await repository.updateProfilePhoto(file)
    })
  }

  updatePassword(currentPassword: string, newPassword: string) {
    return tryDomainTask(() =>
      repository.updatePassword(currentPassword, newPassword)
    )
  }

  getSupportEmails() {
    return tryDomainTask(() => repository.getSupportEmails())
  }
}

export default new SettingDomain()
