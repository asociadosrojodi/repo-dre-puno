export class FileService {
  static fileToUrl(file: File): Promise<string | ArrayBuffer | null> {
    return new Promise((res, rej) => {
      try {
        const reader = new FileReader()
        reader.onload = function () {
          res(reader.result)
        }
        reader.readAsDataURL(file)
      } catch (e) {
        rej(e)
      }
    })
  }

  static async download(
    url: string,
    options?: {
      fileName: string
    }
  ) {
    const response = await fetch(url)
    const blob = await response.blob()

    const anchor = document.createElement('a')
    anchor.href = URL.createObjectURL(blob)
    anchor.target = '_blank'
    anchor.download = options?.fileName ?? ''
    anchor.click()
    anchor.remove()
  }
}

export const downloadFile = FileService.download
