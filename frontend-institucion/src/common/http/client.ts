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

class HttpClient {
  readonly #http: AxiosInstance

  constructor() {
    this.#http = axios.create({
      baseURL: Environment.serverUrl,
      headers: JSON_HEADERS,
    })
    this.#http.interceptors.request.use(
      (config) => {
        if (store.state.token === null) {
          return config
        }
        if (config.headers === undefined) {
          config.headers = {}
        }
        config.headers['Authorization'] = `Bearer ${store.state.token}`
        return config
      }
      // (error) => {
      //   // Do something with request error
      //   return Promise.reject(error)
      // }
    )
  }

  async get<T>(url: string) {
    return tryHttpRequest<T>(() => this.#http.get(url))
  }
  
  async getBlob<T>(url: string) {
    return await this.#http.get(url, {
      responseType: 'blob'})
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

  async download<T>(url: string, name: string, data: object) {
    return new Promise((resolve, reject) => {
      this.#http.post(url, data, { responseType: 'blob' }).then((res: any) => {
        const formatDownload =
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        const extension = 'xlsx'
        const blob = new Blob([res.data], { type: formatDownload })
        const url = window.URL.createObjectURL(blob)
        var a = document.createElement('a')
        a.href = url
        a.target = '_blank'
        a.download = `${name}.${extension}`
        document.body.appendChild(a)
        a.click()
        resolve(true)
      })
    })
  }

  async downloadGet<T>(url: string, name: string) {
    return new Promise((resolve, reject) => {
      this.#http.get(url, { responseType: 'blob' }).then((res: any) => {
        const formatDownload =
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        const extension = 'xlsx'
        const blob = new Blob([res.data], { type: formatDownload })
        const url = window.URL.createObjectURL(blob)
        var a = document.createElement('a')
        a.href = url
        a.target = '_blank'
        a.download = `${name}.${extension}`
        document.body.appendChild(a)
        a.click()
        resolve(true)
      })
    })
  }

  async downloadPost<T>(url: string, name: string, data: object) {
    return new Promise((resolve, reject) => {
      this.#http.post(url, data, { responseType: 'blob' }).then((res: any) => {
        const formatDownload =
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        const extension = 'xlsx'
        const blob = new Blob([res.data], { type: formatDownload })
        const url = window.URL.createObjectURL(blob)
        var a = document.createElement('a')
        a.href = url
        a.target = '_blank'
        a.download = `${name}.${extension}`
        document.body.appendChild(a)
        a.click()
        resolve(true)
      })
    })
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

export default new HttpClient()
