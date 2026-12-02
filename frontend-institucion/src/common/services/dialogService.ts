import { Subject } from 'rxjs'

class DialogService {
  protected modalOpen = false
  protected readonly state = new Subject<number>()

  get stateChanges() {
    return this.state.asObservable()
  }

  success(params?: { modalOpen: boolean }) {
    this.modalOpen = true
    this.state.next(1)
  }

  danger(params?: { modalOpen: boolean }) {
    this.modalOpen = true
    this.state.next(2)
  }

  warning(params?: { modalOpen: boolean }) {
    this.modalOpen = true
    this.state.next(3)
  }

  info(params?: { modalOpen: boolean }) {
    this.modalOpen = true
    this.state.next(4)
  }
}

const instance = new DialogService()

export default instance
