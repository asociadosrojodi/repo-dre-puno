import { AxiosError, AxiosResponse } from 'axios'
import { HttpClientError } from './error'
import authDomain from '../../modules/auth/domain'
import router from '@/router'
import { ResponseData } from '../domain/models'

export interface SuccessResponseModel<T> {
  success: boolean
  data: T
  message?: string
}

// const isProduction = import.meta.env.VITE_APP_PRODUCTION
const isDev = import.meta.env.DEV

enum StatusCode {
  OK = 200,
  CREATED = 201,
  ACCEPTED = 202,
  NO_CONTENT = 204,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  METHOD_NOT_ALLOWED = 405,
  CONFLICT = 409,
  UNSUPPORTED_MEDIA_TYPE = 415,
  INTERNAL_SERVER_ERROR = 500,
  BAD_GATEWAY = 502,
  SERVICE_UNAVAILABLE = 503,
  SEE_OTHER = 303
}

// export interface ErrorResponse {
//   message: string[]
//   statusCode: number
//   error?: string
// }

export async function tryHttpRequest<T>(requestFn: {
  (): Promise<AxiosResponse<SuccessResponseModel<T>>>
}): Promise<ResponseData<T>> {
  try {
    const result = await requestFn()
    const { success, data, message } = result.data

    if (isDev) {
      await sleep()
    }

    if (success) {
      return Promise.resolve({ data, message })
    }

    return Promise.reject(message)
  } catch (e) {
    console.error(e)

    if (e instanceof AxiosError) {
      // Handle
      switch (e.response?.status) {
        case StatusCode.UNAUTHORIZED:
          authDomain.logout()
          router.push('/login')
          break
        
          case StatusCode.SEE_OTHER:
            authDomain.logout()
            router.push('/not-found')
            break
      }

      const responseMessage = e.response?.data?.message

      if (responseMessage !== undefined) {
        let message = responseMessage
        if (responseMessage instanceof Array) {
          message = responseMessage[0]
        }
        const error = new HttpClientError(message)

        // toastShowError(error)
        return Promise.reject(error)
      } else {
        const code = e.code !== undefined ? e.code : 'UNKNOWN'
        const error = HttpClientError.code(code)

        // toastShowError(error)
        return Promise.reject(error)
      }
    }

    const error = HttpClientError.code('CLIENT')

    // toastShowError(error)
    return Promise.reject(error)
  }
}

const sleep = () => new Promise((res) => setTimeout(res, 1000))
