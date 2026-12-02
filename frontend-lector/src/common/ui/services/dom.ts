import { Environment } from '@/common/services/environment'

export class DomService {
  static updateTabInfo(args: {
    favicon?: string | null
    title?: string | null
  }) {
    if (args.favicon !== undefined && args.favicon !== null) {
      DomService.updateFavicon(args.favicon)
    }
    if (args.title !== undefined && args.title !== null) {
      DomService.updateTitle(args.title)
    }
  }

  static updateFavicon(url: string) {
    var link = document.querySelector("link[rel~='icon']") as HTMLLinkElement
    if (!link) {
      link = document.createElement('link')
      link.rel = 'icon'
      document.head.appendChild(link)
    }
    link.href = Environment.getStorageUrlExternal(url, false)!
  }

  static updateTitle(name: string) {
    let title = document.querySelector('head title')
    if (!title) {
      title = document.createElement('title')
      document.getElementsByTagName('head')[0].appendChild(title)
    }
    title.innerHTML = name
  }

  static fileToUrl(file: File): Promise<string | ArrayBuffer | null> {
    return new Promise((res) => {
      const reader = new FileReader()
      reader.onload = function () {
        res(reader.result)
      }
      reader.readAsDataURL(file)
    })
  }
}
