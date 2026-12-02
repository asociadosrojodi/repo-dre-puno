export class Environment {
  static get mobileReaderBuildEnabled(): boolean {
    const value = import.meta.env.VITE_MOBILE_READER_BUILD_ENABLED
    return value === '1'
  }

  static get serverUrl() {
    return import.meta.env.VITE_SERVER_URL as string
  }

  static get dev() {
    return import.meta.env.DEV
  }

  static get institutionFrontUrl() {
    return import.meta.env.VITE_INSTITUTION_ADMIN_FRONT as string
  }

  static get adminBackendUrl() {
    return import.meta.env.VITE_ADMIN_SERVER_URL as string
  }

  static get institutionBackendUrl() {
    return import.meta.env.VITE_INSTITUTION_SERVER_URL as string
  }

  static get golangApiUrl() {
    return import.meta.env.VITE_GOLANG_API_URL as string
  }

  static get appLogoUrl() {
    return Environment.institutionBackendUrl + '/public/logo'
  }

  static get applicationName() {
    return Environment.institutionBackendUrl + '/public/applicationName'
  }

  static getStorageUrl(relativePath: string | undefined | null) {
    if (typeof relativePath !== 'string') {
      return null
    }
    return Environment.serverUrl + '/storage/getFile?url=' + relativePath
  }

  static getStorageUrlExternal(relativePath: string, fromAdmin = false) {
    if (typeof relativePath !== 'string') return null
    if (fromAdmin) {
      return (
        Environment.adminBackendUrl + '/storage/getFile?url=' + relativePath
      )
    } else {
      return (
        Environment.institutionBackendUrl +
        '/storage/getFile?url=' +
        relativePath
      )
    }
  }

  // static get domanin() {
  //   return import.meta.env.VITE_APP_DOMAIN as string
  // }
}

export const getStorageUrl = Environment.getStorageUrl
export const getStorageUrlExternal = Environment.getStorageUrlExternal
