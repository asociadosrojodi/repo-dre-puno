import http from '@/common/http'
import {
  DashboardDetails,
  DashboardDetailsRequestBody,
  DashboardMoreRequestBody,
  DashboardResponse,
  DownloadRequestBody,
} from './models'

class DashboardRepository {
  private readonly defaultBaseUrl = '/dashboard'
  private readonly defaultBaseUrlAdmin = '/dashboard-admin'

  getDashboardData(layout: boolean, type: string) {
    return http.get(
      `${layout ? this.defaultBaseUrlAdmin : this.defaultBaseUrl}/home?type=${type}`
    )
  }

  getDashboardDetails(
    requestBody: DashboardDetailsRequestBody,
    layout: boolean
  ) {
    return http.post<DashboardDetails>(
      `${layout ? this.defaultBaseUrlAdmin : this.defaultBaseUrl}/home-details`,
      requestBody
    )
  }

  getDashboardMore(requestBody: DashboardMoreRequestBody, layout: boolean) {
    return http.post<DashboardDetails>(
      `${layout ? this.defaultBaseUrlAdmin : this.defaultBaseUrl}/home-more`,
      requestBody
    )
  }

  download(requestBody: DownloadRequestBody, layout: boolean) {
    return http.download(
      `${layout ? this.defaultBaseUrlAdmin : this.defaultBaseUrl}/download`,
      `Dashboard-${requestBody.name}`,
      requestBody
    )
  }
}

export default new DashboardRepository()
