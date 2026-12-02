import http from '@/common/http'
import { ShortcutsDTO, ShortcutsResponse } from './models'

class ShortcutsRepository {
  private readonly defaultBaseUrl = '/shortcuts'

  getList() {
    return http.get<ShortcutsResponse>(`${this.defaultBaseUrl}/findAll`)
  }

  add(data: ShortcutsDTO) {
    return http.post<ShortcutsDTO>(this.defaultBaseUrl + '/create', data)
  }

  delete(id: number) {
    return http.delete(this.defaultBaseUrl + '/delete/' + id)
  }

  update(id: number, data: ShortcutsDTO) {
    return http.put<{ name: string }>(
      this.defaultBaseUrl + '/update/' + id,
      data
    )
  }
}

export default new ShortcutsRepository()
