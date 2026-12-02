import { tryDomainTask } from '@/common/domain/try'
import {
  DashboardDetailsRequestBody,
  DashboardMoreRequestBody,
  DashboardResponse,
  DownloadRequestBody,
} from './models'
import repository from './repository'

class DashboardDomain {
  async getDashboardData(layout: boolean, type: string) {
    return tryDomainTask(async () => {
      return repository.getDashboardData(layout, type)
    })
  }

  async getDashboardDetails(
    requestBody: DashboardDetailsRequestBody,
    layout: boolean
  ) {
    return tryDomainTask(async () => {
      return repository.getDashboardDetails(requestBody, layout)
    })
  }

  async getDashboardMore(
    requestBody: DashboardMoreRequestBody,
    layout: boolean
  ) {
    return tryDomainTask(async () => {
      return repository.getDashboardMore(requestBody, layout)
    })
  }

  download(requestBody: DownloadRequestBody, layout: boolean) {
    return repository.download(requestBody, layout)
  }
}

export default new DashboardDomain()
