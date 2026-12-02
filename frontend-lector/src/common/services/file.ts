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

  /* https://stackoverflow.com/a/21797381/11026079 */
  static base64ToUint8Array(base64: string): Uint8Array {
    var binary_string = window.atob(base64)
    var len = binary_string.length
    var bytes = new Uint8Array(len)
    for (var i = 0; i < len; i++) {
      bytes[i] = binary_string.charCodeAt(i)
    }
    return bytes
  }
}

export const downloadFile = FileService.download
