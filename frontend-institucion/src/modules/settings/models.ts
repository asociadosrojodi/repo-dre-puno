export interface SystemConfigurationModel {
  applicationName: string | null
  supportEmails: string | string[] | null
  favicon: string | null
  logo: string | null
  banner: string | null
  usedRecaptcha: boolean
  linkName: string | null
  linkUrl: string | null
}

export interface UserInfoResponse {
  id: number
  name: string
  email: string
  profileAvatar: string | null
  profilePhone: string | null
}
