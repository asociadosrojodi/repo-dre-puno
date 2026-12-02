export type DialogColor =
  | 'info'
  | 'error'
  | 'warning'
  | 'success'
  | 'errorLogin'

export type DialogContentType = 'text' | 'html'

export interface ToastRequest {
  content: string
  contentType?: DialogContentType
  type?: DialogColor
}

export type ModalActions = 'confirmation'

export interface ModalOpenEvent {
  id: number
  actions?: ModalActions
  title?: string
  content: string
  contentType?: DialogContentType
  type?: DialogColor
}

export interface ModalCloseEvent {
  id: number
  args: unknown
}
