export interface SystemConfigurationModel {
  applicationName: string | null
  // companyName: string
  // pwaIcon: string | null
  favicon: string | null
  logo: string | null
  // notificationSound: string | null
  // enableGroupChat: boolean | null
  // membersCanAddGroup: boolean | null
}

export interface UserInfoResponse {
  name: string
  email: string
  lastname:string
  profileAvatar: string | null
  profilePhone: string | null
  // profileBiography: string | null
  // profileGenderId: number
  // profilePrivacyId: number
}
