import mitt, { Emitter } from 'mitt'
import { EmitterEvents } from '@/modules/app/emitter-events'

const emitter: Emitter<EmitterEvents> = mitt<EmitterEvents>()

export default emitter
