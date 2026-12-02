import emitter from '@/common/emmit'
import { ModalOpenEvent } from '@/modules/app/components/dialog-types'

interface ModalOpenEventAux extends Omit<ModalOpenEvent, 'id'> {}

let counter = 0

const resolvers: { [key: number]: (value: any) => void } = {}

emitter.on('modal_close', ({ id, args }) => {
  const resolve = resolvers[id]
  if (resolve) resolve(args)
})

export class ModalService {
  static #show<T = void>(args: ModalOpenEventAux) {
    return new Promise<T>((resolve) => {
      counter += 1
      const id = counter
      resolvers[id] = resolve
      emitter.emit('modal_open', { ...args, id })
    })
  }

  static show(args: ModalOpenEventAux) {
    return ModalService.#show(args)
  }

  static success(message: string) {
    return ModalService.#show({
      type: 'success',
      title: 'Success',
      content: message,
    })
  }

  static error(reason: string | Error) {
    const message = reason.toString()
    return ModalService.#show({
      type: 'error',
      title: 'Error',
      content: message,
    })
  }

  static async handle(fn: { (): Promise<string | undefined | void> }) {
    try {
      const message = await fn()
      if (message !== undefined && message.length > 0) {
        return ModalService.success(message)
      }
    } catch (e) {
      if (typeof e === 'string' || e instanceof Error) {
        return ModalService.error(e)
      } else {
        console.warn('Unexpected error:', e)
        return ModalService.error('Unexpected error (1)')
      }
    }
    return Promise.resolve()
  }

  static confirmation(args: Omit<ModalOpenEventAux, 'actions'>) {
    return ModalService.#show<boolean>({ ...args, actions: 'confirmation' })
  }
}

export const modalShow = ModalService.show

export const modalSuccess = ModalService.success

export const modalError = ModalService.error

export const modalHandle = ModalService.handle

export const modalConfirmation = ModalService.confirmation
