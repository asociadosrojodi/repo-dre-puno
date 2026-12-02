export class PipeService {
  static filter = <T>(list: Array<T>, search: string | null = null) => {
    if (!search) return list
    if (search === '') return list

    return list.filter(
      (item) =>
        JSON.stringify(item).toLowerCase().indexOf(search.toLowerCase()) !== -1
    )
  }
}
