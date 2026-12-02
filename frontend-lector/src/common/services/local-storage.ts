class LocalStorageService {
  get(key: string): string | null {
    return localStorage.getItem(key)
  }

  getObject<T extends object = any>(key: string): T | null {
    const value = this.get(key)
    return value !== null ? JSON.parse(value) : null
  }

  set(key: string, value: string | object | null): void {
    if (value !== null) {
      if (typeof value === 'object') {
        value = JSON.stringify(value)
      }
      localStorage.setItem(key, value)
    } else {
      localStorage.removeItem(key)
    }
  }
}

const instance = new LocalStorageService()

export default instance
