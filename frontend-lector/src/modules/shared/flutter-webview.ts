export class FlutterWebView {
  static get #instance() {
    return (window as any).flutter_inappwebview as
      | {
          callHandler: (handlerName: string, args?: unknown) => Promise<any>
        }
      | undefined
  }

  static get isAvailable() {
    return FlutterWebView.#instance !== undefined
  }

  static async callHandler<T = any>(
    handlerName: string,
    args?: unknown
  ): Promise<T> {
    if (!FlutterWebView.#instance) {
      throw new Error(
        `[FlutterWebView] window.flutter_inappwebview is undefined`
      )
    }
    return await FlutterWebView.#instance.callHandler(handlerName, args)
  }
}
