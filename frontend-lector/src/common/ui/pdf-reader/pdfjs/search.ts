import * as pdfjsLib from 'pdfjs-dist'
import * as pdfjsViewer from 'pdfjs-dist/web/pdf_viewer'

export type SearchResult = {
  pageNum: number
  pageItem: string
  pageItemIndex: number
  queryIndex: number
}

export class PdfSearch {
  static sanitizeQuery(query: string): RegExp {
    // https://stackoverflow.com/a/69404752
    // query = query.replace(/\W/g, '')
    const queryRegexp = new RegExp(query, 'gi')
    return queryRegexp
  }

  static searchInPageText({
    pageNum,
    pageText,
    query,
    queryRegExp,
  }: {
    pageNum: number
    pageText: string
    query: string
    queryRegExp: RegExp
  }): SearchResult[] {
    const matches = [...pageText.matchAll(queryRegExp)]
    let pageItemIndex = 0
    const pageResults = matches.reduce((arr, { index: matchIndex }) => {
      if (matchIndex === undefined) return arr

      const radius = 30
      let pageItem: string
      if (pageText.length < query.length + radius * 2) {
        // Case 1: There can be no radius
        pageItem = pageText
      } else {
        let start = matchIndex - radius
        let end = matchIndex + query.length + radius

        if (start < 0) {
          // Case 3: Not enough characters for left radius
          start = 0
        } else if (end > pageText.length) {
          // Case 4: Not enough characters for right radius
          end = pageText.length
        } else {
          // Case 2: Ideal scenario
          matchIndex = radius
        }

        pageItem = pageText.substring(start, end)

        // Set ellipsis
        if (start === 0) {
          // Case 3: Not enough characters for left radius
          pageItem = pageItem + '...'
        } else if (end === pageText.length) {
          // Case 4: Not enough characters for right radius
          pageItem = '...' + pageItem
          matchIndex += 3
        } else {
          // Case 2: Ideal scenario
          pageItem = '...' + pageItem + '...'
          matchIndex += 3
        }
      }
      arr.push({
        pageNum: pageNum,
        pageItem: pageItem, // chunk of text
        pageItemIndex: pageItemIndex, // index of page results
        queryIndex: matchIndex,
      })
      pageItemIndex++

      return arr
    }, <SearchResult[]>[])

    return pageResults
  }

  static searchInPagesText({
    pages,
    query,
  }: {
    pages: string[]
    query: string
  }): SearchResult[] {
    const queryRegExp = PdfSearch.sanitizeQuery(query)
    const results: SearchResult[] = []

    for (let i = 0; i < pages.length; i++) {
      const pageText = pages[i]

      const pageResults = PdfSearch.searchInPageText({
        pageNum: i + 1,
        pageText,
        query,
        queryRegExp,
      })

      results.push(...pageResults)
    }

    return results
  }
}
