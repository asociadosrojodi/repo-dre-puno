import Mark from 'mark.js'

export function hightlightText(
  context: HTMLElement,
  options:
    | {
        keyword: string
      }
    | {
        ranges: {
          start: number
          length: number
        }[]
      }
) {
  const instance = new Mark(context)
  instance.unmark()

  if ('keyword' in options && options.keyword.length > 0) {
    instance.mark(options.keyword)
  } else if ('ranges' in options) {
    instance.markRanges(options.ranges)
  }
}

export function setFeatured(context: HTMLElement, index: number) {
  const marks = context.querySelectorAll('mark')
  const mark = marks[index]
  if (mark) {
    mark.style.backgroundColor = 'orange'
  } else {
    console.warn('[pdf-reader] Element not founded (setFeatured)')
  }
}

export function removeFeatured(context: HTMLElement, index: number) {
  const marks = context.querySelectorAll('mark')
  const mark = marks[index]
  if (mark) {
    mark.removeAttribute('style')
  } else {
    console.warn('[pdf-reader] Element not founded (removeFeatured)')
  }
}
