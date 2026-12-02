import { Module, Role, User } from '@/common/store/models'
// import { SystemConfigurationModel } from '../settings/models'

export interface LoginDTO {
  modules: Module[]
  permissions: any[]
  roles: Role[]
  token: string
  // tokenReaderBook: { value: string },
  tokenReaderBook: string
  institution: {
    logo: string
    name: string
  }

  user: User
  //   settings: SystemConfigurationModel
}

export interface AppNameDto {
  applicationName: string
}

export interface AppDataDTO {
  applicationName: string
  favicon: string
  logo: string
  banner: string
  supportEmails: string[]
  institutionLoginComponent: string | null
}
