import emitter from '@/common/emmit'
import { DialogColor } from '@/modules/app/components/dialog-types'

export class ToastService {
  static async show(message: string, type?: DialogColor) {
    emitter.emit('toast_open', { content: message, type })
  }

  static async success(message?: string) {
    if (!message) {
      message = 'Done'
    }
    ToastService.show(message, 'success')
  }

  static async error(reason: string | Error) {
    ToastService.show(reason.toString(), 'error')
  }

  static async errorLogin(reason: string | Error) {
    ToastService.show(reason.toString(), 'errorLogin')
  }

  static async handle(fn: { (): Promise<string | undefined | void> }) {
    try {
      const message = await fn()
      if (typeof message === 'string' && message.length > 0) {
        ToastService.success(message)
      }
    } catch (e) {
      if (typeof e === 'string' || e instanceof Error) {
        ToastService.error(e)
      } else {
        console.warn('Unexpected error:', e)
        ToastService.error('Unexpected error (1)')
      }
    }
    return Promise.resolve()
  }
}

export const toastShow = ToastService.show

export const toastSuccess = ToastService.success

export const toastError = ToastService.error

export const toastErrorLogin = ToastService.errorLogin

export const toastHandle = ToastService.handle
