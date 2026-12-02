import { FlutterWebView } from '../shared/flutter-webview'

export class FlutterEvents {
  static readonly initLoad = 'initLoad'
  static readonly pageChange = 'pageChange'
}

export class WebCalls {
  // static readonly getFullBook = 'getFullBook'
  static readonly getBookPart = 'getBookPart'
  static readonly notifyMounted = 'onMounted'
  static readonly notifyFirstRendering = 'onFirstRendering'
}

type EventCallback = (event: CustomEvent) => void

type InitLoadEventCallback = (event: {
  numberOfPages: number
  offlineBookIsAvailable: boolean
}) => void

type PageChangeEventCallback = (event: { pageNumber: number }) => void

// type SetFullBookAvailabilityCallback = (event: { isAvailable: boolean }) => void

export class FlutterChannel {
  async notifyMounted(): Promise<void> {
    await FlutterWebView.callHandler(WebCalls.notifyMounted)
  }

  async notifyFirstRendering(): Promise<void> {
    await FlutterWebView.callHandler(WebCalls.notifyFirstRendering)
  }

  async getBookPartAsBase64(args: {
    startPage: number
    endPage: number
  }): Promise<string> {
    return await FlutterWebView.callHandler(WebCalls.getBookPart, args)
  }

  // async getFullBookAsBase64(): Promise<string> {
  //   return await FlutterWebView.callHandler(WebCalls.getFullBook)
  // }

  onInitLoad?: EventCallback
  onPageChange?: EventCallback
  onSetFullBookAvailability?: EventCallback

  subscribe(args: {
    onInitLoad: InitLoadEventCallback
    onPageChange: PageChangeEventCallback
    // onSetFullBookAvailability: SetFullBookAvailabilityCallback
  }) {
    this.onInitLoad = (event: CustomEvent) => args.onInitLoad(event.detail)
    this.onPageChange = (event: CustomEvent) => args.onPageChange(event.detail)
    // this.onSetFullBookAvailability = (event: CustomEvent) =>
    //   args.onSetFullBookAvailability(event.detail)
    window.addEventListener(FlutterEvents.initLoad, this.onInitLoad as any)
    window.addEventListener(FlutterEvents.pageChange, this.onPageChange as any)
    // window.addEventListener(
    //   FlutterEvents.pageChange,
    //   this.onSetFullBookAvailability as any
    // )
  }

  dispose(): void {
    window.removeEventListener(FlutterEvents.initLoad, this.onInitLoad as any)
    window.removeEventListener(
      FlutterEvents.pageChange,
      this.onPageChange as any
    )
  }
}
