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

  updateLogo(file: File) {
    return tryDomainTask<string>(async () => {
      return await repository.updateLogo(file)
    })
  }

  updateBanner(file: File) {
    return tryDomainTask<string>(async () => {
      return await repository.updateBanner(file)
    })
  }

  updateFavicon(file: File) {
    return tryDomainTask<string>(async () => {
      return await repository.updateFavicon(file)
    })
  }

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
}

export default new SettingDomain()
