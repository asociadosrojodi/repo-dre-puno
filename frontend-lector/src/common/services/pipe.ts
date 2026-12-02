export class PipeService {
  static filter = <T>(list: Array<T>, search: string | null = null) => {
    if (!search) return list
    if (search === '') return list

    return list.filter(
      (item) =>
        JSON.stringify(item).toLowerCase().indexOf(search.toLowerCase()) !== -1
    )
  }

  static queryParams = <T extends object>(params:T) => {
    return Object.entries(params)
        .filter(([_, value]) => value !== undefined)
        .map(([key, value]) => `${key}=${value}`)
        .join('&')
  }
}
