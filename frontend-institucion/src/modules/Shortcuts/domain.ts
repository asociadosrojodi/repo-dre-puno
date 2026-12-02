import { tryDomainTask } from '@/common/domain/try'
import repository from './repository'
import { ShortcutsDTO, ShortcutsResponse } from './models'

class ShortcutsDomain {
  async getList() {
    return tryDomainTask<ShortcutsResponse>(async () => {
      const result = await repository.getList()
      return result
    })
  }

  async add(data: ShortcutsDTO) {
    return tryDomainTask<ShortcutsDTO>(async () => {
      return await repository.add(data)
    })
  }

  async update(id: number, data: ShortcutsDTO) {
    return tryDomainTask<{ name: string }>(async () => {
      const result = await repository.update(id, data)
      return result
    })
  }

  async delete(careerId: number) {
    return tryDomainTask(async () => {
      const result = await repository.delete(careerId)
      return result
    })
  }
}

export default new ShortcutsDomain()
