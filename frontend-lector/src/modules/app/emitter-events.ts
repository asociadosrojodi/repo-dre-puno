
import { ReaderModeTypeEnum } from '@/common/store/models'
import {
  ModalCloseEvent,
  ModalOpenEvent,
  ToastRequest,
} from '@/modules/app/components/dialog-types'

export type EmitterEvents = {
  toast_open: ToastRequest
  modal_open: ModalOpenEvent
  modal_close: ModalCloseEvent
  readerModeBook: ReaderModeTypeEnum
}
