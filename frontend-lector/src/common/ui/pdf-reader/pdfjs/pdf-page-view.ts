import * as pdfjsLib from 'pdfjs-dist'
import * as pdfjsViewer from 'pdfjs-dist/web/pdf_viewer'
import { hightlightText, removeFeatured, setFeatured } from '../core/markjs'
import { SearchResult } from './search'
import { Subject, takeUntil } from 'rxjs'
import { PdfPageViewport } from './pdf-page'

let idCounter = 0
const REQUEST_RENDERING_AWAIT_MS = 50

export type RenderingRequest = {
  pdfPage: pdfjsLib.PDFPageProxy
  pageNum: number
  scale: number
  naturalScaleHeight: number
}

export type RenderingInfo = { pageNum: number }

export type ResizeInfo = { height: number; width: number }

export class PdfPageView {
  readonly #instance: pdfjsViewer.PDFPageView

  #isRendering = false

  #pendingRequest: RenderingRequest | null = null
  #lastRequest: RenderingRequest | null = null

  #featuredIndex?: number

  #pageGhostEl: HTMLCanvasElement

  readonly #unsubscribe = new Subject<void>()

  readonly #renderStartEvent = new Subject<RenderingInfo>()

  readonly #renderEndEvent = new Subject<RenderingInfo>()

  readonly #resizeEvent = new Subject<ResizeInfo>()

  readonly #pageChangeEvent = new Subject<RenderingInfo>()

  constructor(args: {
    pdfPageView: pdfjsViewer.PDFPageView
    onRenderStart: { (info: RenderingInfo): void }
    onRenderEnd: { (info: RenderingInfo): void }
    onResize: { (info: ResizeInfo): void }
    onPageChange: { (info: RenderingInfo): void }
  }) {
    this.#instance = args.pdfPageView
    this.#pageGhostEl = this.#instance.div.parentElement!.querySelector(
      '.page-ghost'
    ) as HTMLCanvasElement
    this.#renderStartEvent
      .pipe(takeUntil(this.#unsubscribe))
      .subscribe(args.onRenderStart)
    this.#renderEndEvent
      .pipe(takeUntil(this.#unsubscribe))
      .subscribe(args.onRenderEnd)
    this.#resizeEvent
      .pipe(takeUntil(this.#unsubscribe))
      .subscribe(args.onResize)
    this.#pageChangeEvent
      .pipe(takeUntil(this.#unsubscribe))
      .subscribe(args.onPageChange)
  }

  /**
   * https://github.com/mozilla/pdf.js/blob/master/examples/components/pageviewer.js
   */
  static async fromDocument({
    container,
    isPureXfa,
    onRenderStart,
    onRenderEnd,
    onResize,
    onPageChange,
  }: {
    container: HTMLDivElement
    isPureXfa: boolean
    onRenderStart: { (info: RenderingInfo): void }
    onRenderEnd: { (info: RenderingInfo): void }
    onResize: { (info: ResizeInfo): void }
    onPageChange: { (info: RenderingInfo): void }
  }): Promise<PdfPageView> {
    // Build
    const pdfPageView = new pdfjsViewer.PDFPageView({
      id: idCounter,

      container,

      // node_modules/pdfjs-dist/lib/web/pdf_page_view.js:87
      // node_modules/pdfjs-dist/lib/web/pdf_page_view.js:116
      defaultViewport: { width: 0, height: 0 } as any,

      eventBus: new pdfjsViewer.EventBus(),

      textLayerFactory: !isPureXfa
        ? new pdfjsViewer.DefaultTextLayerFactory()
        : undefined,
      annotationLayerFactory: new pdfjsViewer.DefaultAnnotationLayerFactory(),
      xfaLayerFactory: isPureXfa
        ? new pdfjsViewer.DefaultXfaLayerFactory()
        : undefined,
      structTreeLayerFactory: new pdfjsViewer.DefaultStructTreeLayerFactory(),
    })

    idCounter++

    return new PdfPageView({
      pdfPageView,
      onRenderStart,
      onRenderEnd,
      onResize,
      onPageChange,
    })
  }

  timer: NodeJS.Timeout | undefined = undefined

  /**
   * Handle rendering request
   * @param request rendering arguments
   * @returns Promise when the rendering request was scheduled
   */
  async render(request: RenderingRequest): Promise<void> {
    // Check pageNum change
    if (request.pageNum !== this.#lastRequest?.pageNum) {
      this.#pageChangeEvent.next({ pageNum: request.pageNum })
    }

    this.#renderStartEvent.next({ pageNum: request.pageNum })

    // Calculate next dimentions
    const nextDimentions = this.#calculateNextDimentions(request)

    // Show ghost
    await this.#updateAndShowGhost(nextDimentions.viewport)
    this.#resizeEvent.next(nextDimentions.viewport)

    if (this.#isRendering) {
      // Replace pending request
      this.#pendingRequest = request
      return
    }

    // Schedule rendering
    clearTimeout(this.timer)
    this.timer = setTimeout(() => {
      this.#handleRenderingRequest({ request, scale: nextDimentions.scale })
    }, REQUEST_RENDERING_AWAIT_MS)
  }

  async #handleRenderingRequest({
    request,
    scale,
  }: {
    request: RenderingRequest
    scale: number
  }): Promise<void> {
    this.#isRendering = true

    await this.#draw({
      pdfPage: request.pdfPage,
      scale: scale,
    })

    this.#lastRequest = request
    this.#isRendering = false

    // If there is a pending request
    if (this.#pendingRequest) {
      // New page rendering is pending
      this.render(this.#pendingRequest)
      this.#pendingRequest = null
      return
    }

    // Finally
    this.#hideGhost()
    this.#renderEndEvent.next({ pageNum: request.pageNum })
  }

  async #draw({
    pdfPage,
    scale,
  }: {
    pdfPage: pdfjsLib.PDFPageProxy
    scale: number
  }): Promise<void> {
    // Set params and render
    this.#instance.setPdfPage(pdfPage)
    this.#instance.update({ scale: scale })
    await this.#instance.draw()

    // Update position of textLayer
    await this.updateTextLayer()
  }

  #calculateNextDimentions(request: RenderingRequest): {
    viewport: PdfPageViewport
    scale: number
  } {
    const viewport = request.pdfPage.getViewport({ scale: request.scale })
    const realScale = request.naturalScaleHeight / viewport.height
    const nextViewport: PdfPageViewport = request.pdfPage.getViewport({
      scale: realScale,
    })
    return {
      viewport: nextViewport,
      // node_modules/pdfjs-dist/lib/web/pdf_page_view.js:283
      scale: realScale / pdfjsLib.PixelsPerInch.PDF_TO_CSS_UNITS,
    }
  }

  async updateTextLayer(): Promise<void> {
    const canvas = this.#instance.canvas
    if (!canvas) return
    const container = canvas.parentElement!.parentElement!
    const textLayer = container.querySelector<HTMLElement>('.textLayer')

    if (textLayer) {
      textLayer!.style.top = canvas.offsetTop + 'px'
      textLayer!.style.left = canvas.offsetLeft + 'px'
      await this.#waitForTextLayer()
    } else {
      throw new Error('[PageViewController] textLayer not founded ')
    }
  }

  async #updateAndShowGhost({
    // aspectRatio,
    height,
    width,
  }: {
    // aspectRatio: number
    height: number
    width: number
  }): Promise<void> {
    // https://stackoverflow.com/a/8306028/11026079

    const oldCanvas = this.#instance.canvas
    if (oldCanvas === undefined) return

    // Clone main canvas to ghost
    // const context = this.#pageGhostEl.getContext('2d')!
    // this.#pageGhostEl.width = width
    // this.#pageGhostEl.height = height
    // context.drawImage(oldCanvas, 0, 0)
    // context.scale(width / oldCanvas.width, height / oldCanvas.height)
    // this.#pageGhostEl.style.border = '1px solid red'

    const context = this.#pageGhostEl.getContext('2d')!
    this.#pageGhostEl.width = oldCanvas.width
    this.#pageGhostEl.height = oldCanvas.height
    context.drawImage(oldCanvas, 0, 0)
    // this.#pageGhostEl.style.border = '1px solid red'
    // Rescale
    // this.#pageGhostEl.style.transitionProperty = 'all'
    // this.#pageGhostEl.style.transitionTimingFunction =
    //   'cubic-bezier(0.4, 0, 0.2, 1)'
    // this.#pageGhostEl.style.transitionDuration = '1s' //
    this.#pageGhostEl.style.transformOrigin = 'top left'
    this.#pageGhostEl.style.transform = `scale(${width / oldCanvas.width})`

    // Resize container
    // this.#pageGhostEl.parentElement!.style.transitionProperty = 'all'
    // this.#pageGhostEl.parentElement!.style.transitionTimingFunction =
    //   'cubic-bezier(0.4, 0, 0.2, 1)'
    // this.#pageGhostEl.parentElement!.style.transitionDuration = '1s'
    this.#pageGhostEl.parentElement!.style.height = `${height}px`
    this.#pageGhostEl.parentElement!.style.width = `${width}px`

    await new Promise((res) => setTimeout(res, 0))

    this.#showGhost()
  }

  #showGhost(): void {
    // if (!this.#pageGhostEl) return
    // this.#pageGhostEl!.classList.remove('fade-out')
    // this.#pageGhostEl!.classList.add('fade-in')
    // await new Promise((res) => setTimeout(res, 150))
    // this.#pageGhostEl!.style.opacity = '1'
    this.#pageGhostEl.classList.remove('opacity-0')
  }

  #hideGhost(): void {
    // if (!this.#pageGhostEl) return
    // await new Promise((res) => setTimeout(res, 150))
    // this.#pageGhostEl!.classList.remove('fade-in')
    // this.#pageGhostEl!.classList.add('fade-out')
    // this.#pageGhostEl!.style.opacity = '0'
    this.#pageGhostEl.classList.add('opacity-0')
  }

  async #waitForTextLayer(): Promise<void> {
    const timeMs = 100
    return new Promise<void>((res) => {
      const check = () => {
        if (this.#instance.renderingState !== 3) {
          setTimeout(check, timeMs)
          return
        }
        const div = this.#instance.div!
        const textLayer = div.querySelector('.textLayer')
        if ((<HTMLElement>textLayer).querySelector('.endOfContent') === null) {
          setTimeout(check, timeMs)
          return
        }
        res()
      }
      check()
    })
  }

  async search(query: string): Promise<void> {
    await this.#waitForTextLayer()
    const div = this.#instance.div
    const textLayer = div.querySelector('.textLayer')!
    hightlightText(textLayer as HTMLElement, { keyword: query })
  }

  async highlightSearchResult(searchResult: SearchResult): Promise<void> {
    const div = this.#instance.div
    const textLayer = <HTMLElement>div.querySelector('.textLayer')!
    // if (searchResult.pageNum !== this.#pdfPageView.pdfPage.pageNumber) {
    if (searchResult.pageNum !== this.#lastRequest?.pageNum) {
      if (this.#featuredIndex !== undefined)
        removeFeatured(textLayer, this.#featuredIndex)
      this.#featuredIndex = undefined
      return
    }
    if (this.#featuredIndex !== undefined)
      removeFeatured(textLayer, this.#featuredIndex)
    setFeatured(textLayer, searchResult.pageItemIndex)
    this.#featuredIndex = searchResult.pageItemIndex
  }

  dispose(): void {
    this.#unsubscribe.next()
    this.#unsubscribe.complete()
  }
}
