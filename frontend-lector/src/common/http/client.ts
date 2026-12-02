import axios, { AxiosInstance } from 'axios'
import { tryHttpRequest } from './try'
import store from '@/common/store'
import { Environment } from '../services/environment'

const JSON_HEADERS = { 'Content-type': 'application/json' }
const FORM_DATA_HEADERS = { 'Content-Type': 'multipart/form-data' }

const objectToFormData = (data: object) => {
  return Object.entries(data).reduce((formData, [key, value]) => {
    formData.append(key, value)
    return formData
  }, new FormData())
}

export class HttpClient {
  readonly #http: AxiosInstance

  constructor({
    baseUrl,
    authToken,
  }: {
    baseUrl: string
    authToken: () => string | null
  }) {
    this.#http = axios.create({
      baseURL: baseUrl,
      headers: JSON_HEADERS,
    })
    this.#http.interceptors.request.use(
      (config) => {
        const token = authToken()
        if (token === null) {
          return config
        }
        if (config.headers === undefined) {
          config.headers = {}
        }
        config.headers['Authorization'] = `Bearer ${token}`
        return config
      }
      // (error) => {
      //   // Do something with request error
      //   return Promise.reject(error)
      // }
    )
  }

  async getPublicTenant<T>(url: string) {
    return tryHttpRequest<T>(() => this.#http.get(url))
  }

  async get<T>(url: string) {
    return tryHttpRequest<T>(() => this.#http.get(url))
  }

  async getDownloadBookFormatPdf<T>(url: string) {
    return this.#http.get<T>(url, {
      responseType: 'arraybuffer',
    })
  }

  async post<T>(url: string, data: object) {
    return tryHttpRequest<T>(() => this.#http.post(url, data))
  }

  async put<T>(url: string, data: object) {
    return tryHttpRequest<T>(() => this.#http.put(url, data))
  }

  async delete<T>(url: string) {
    return tryHttpRequest<T>(() => this.#http.delete(url))
  }

  async postForm<T>(url: string, data: object) {
    const formData = objectToFormData(data)
    return tryHttpRequest<T>(() =>
      this.#http.postForm(url, formData, {
        headers: FORM_DATA_HEADERS,
      })
    )
  }

  async putForm<T>(url: string, data: object) {
    const formData = objectToFormData(data)
    return tryHttpRequest<T>(() =>
      this.#http.putForm(url, formData, {
        headers: FORM_DATA_HEADERS,
      })
    )
  }
}

export default new HttpClient({
  baseUrl: Environment.serverUrl,
  authToken: () => store.state.token,
})
