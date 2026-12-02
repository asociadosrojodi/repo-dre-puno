export class Environment {
  static get serverUrl() {
    return import.meta.env.VITE_SERVER_URL as string
  }

  static get adminBackendUrl() {
    return import.meta.env.VITE_ADMIN_SERVER_URL as string
  }


  static get appLogoUrl() {
    return Environment.serverUrl + '/public/logo'
  }

  static getStorageUrl(relativePath: string | undefined | null) {
    if (typeof relativePath !== 'string') {
      return null
    }
    return Environment.serverUrl + '/storage/getFile?url=' + relativePath
  }

  static getFromAdminServer(relativePath: string) {
    if (typeof relativePath !== 'string') 
      return null
    
      return Environment.adminBackendUrl + '/storage/getFile?url=' + relativePath
  }

  static getRecaptchaKey() {
    if (import.meta.env.VITE_RECAPTCHA_SITE_KEY) {
      return import.meta.env.VITE_RECAPTCHA_SITE_KEY as string
    }

    return null
  }
}

export const getStorageUrl = Environment.getStorageUrl
export const getFromAdminServer = Environment.getFromAdminServer
