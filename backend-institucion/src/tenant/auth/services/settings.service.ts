import { Injectable } from '@nestjs/common';

@Injectable()
export class SettingsService {
  constructor() {}

  async getConfig() {
    return {
      applicationName: 'REPOSITORIO DRE - PUNO',
      companyName: 'Rojodi',
      pwaIcon: ' config.pwaIcon',
      favicon: 'config.favicon',
      logo: 'config.logo',
      notificationSound: 'config.notificationSound',
      enableGroupChat: 'config.enableGroupChat',
      membersCanAddGroup: 'config.membersCanAddGroup',
    };
  }
}
