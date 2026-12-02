// https://stackoverflow.com/a/15289883
export function dateDiffInMs(a: Date, b: Date) {
  const utc1 = Date.UTC(
    a.getFullYear(),
    a.getMonth(),
    a.getDate(),
    a.getHours(),
    a.getMinutes(),
    a.getSeconds()
  )
  const utc2 = Date.UTC(
    b.getFullYear(),
    b.getMonth(),
    b.getDate(),
    b.getHours(),
    b.getMinutes(),
    b.getSeconds()
  )
  return utc2 - utc1
}

// https://stackoverflow.com/a/3177838
export function timeSince(date: Date) {
  const milliseconds = Math.abs(dateDiffInMs(new Date(), date))
  const seconds = Math.floor(milliseconds / 1000)
  let interval = seconds / 31536000
  if (interval > 1) {
    return Math.floor(interval) + ' años'
  }
  interval = seconds / 2592000
  if (interval > 1) {
    return Math.floor(interval) + ' meses'
  }
  interval = seconds / 86400
  if (interval > 1) {
    return Math.floor(interval) + ' días'
  }
  interval = seconds / 3600
  if (interval > 1) {
    return Math.floor(interval) + ' horas'
  }
  interval = seconds / 60
  if (interval > 1) {
    return Math.floor(interval) + ' minutos'
  }
  return Math.floor(seconds) + ' segundos'
}
