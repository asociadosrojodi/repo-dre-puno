export function downloadArrayBuffer({
  arrayBuffer,
  filename,
  mimeType,
}: {
  arrayBuffer: Uint8Array
  filename: string
  mimeType: string
}) {
  const link = document.createElement('a')

  const object = new Blob([arrayBuffer], { type: mimeType })
  const objectUrl = URL.createObjectURL(object)

  link.setAttribute('href', objectUrl)
  link.setAttribute('download', filename)
  link.style.display = 'none'

  document.body.appendChild(link)

  link.click()

  document.body.removeChild(link)
}
