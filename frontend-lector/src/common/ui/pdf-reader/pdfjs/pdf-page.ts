import * as pdfjsLib from 'pdfjs-dist'

export type PdfPageViewport = {
  width: number
  height: number
}

export class PdfPage {
  #instance: pdfjsLib.PDFPageProxy

  constructor(instance: pdfjsLib.PDFPageProxy) {
    this.#instance = instance
  }

  async getText(): Promise<string> {
    const textContent = await this.#instance.getTextContent()
    const pageItems = textContent.items.reduce((prev, item) => {
      if ('str' in item) prev.push(item.str)
      return prev
    }, <string[]>[])
    return pageItems.join(' ')
  }

  getViewport(options: { scale: number }): PdfPageViewport {
    return this.#instance.getViewport(options)
  }

  async hasText(): Promise<boolean> {
    const textContent = await this.#instance.getTextContent()
    return textContent.items.some((item) => 'str' in item)
  }

  get instance(): pdfjsLib.PDFPageProxy {
    return this.#instance
  }
}

// import * as pdfjsViewer from 'pdfjs-dist/web/pdf_viewer'

// export async function pdfPageToPng(pdfPage: pdfjsLib.PDFPageProxy) {
//   // Create temporal container
//   const tmpDiv = document.createElement('div')
//   tmpDiv.style.display = 'none'
//   document.body.appendChild(tmpDiv)

//   // Draw
//   const pdfPageView = new pdfjsViewer.PDFPageView({
//     id: -1,
//     container: tmpDiv,
//     defaultViewport: pdfPage.getViewport({ scale: 8 }),
//     eventBus: new pdfjsViewer.EventBus(),
//   })
//   pdfPageView.setPdfPage(pdfPage)
//   pdfPageView.draw()

//   await new Promise<void>((res) => {
//     const timeMs = 100
//     const check = () => {
//       if (pdfPageView.renderingState !== 3) {
//         setTimeout(check, timeMs)
//         return
//       }
//       res()
//     }
//     check()
//   })

//   const dataUrl = pdfPageView.canvas!.toDataURL()

//   tmpDiv.remove()

//   return dataUrl
// }
