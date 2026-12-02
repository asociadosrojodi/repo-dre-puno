import {
  Inject,
  Injectable,
  Scope,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { REQUEST } from '@nestjs/core';

import { SequelizeModuleOptions, SequelizeOptionsFactory } from '@nestjs/sequelize';
import { Dialect } from 'sequelize/types';
import { RequestCoreModel } from '../request.model';

@Injectable({ scope: Scope.REQUEST })
export class TenantConfigService implements SequelizeOptionsFactory {
  constructor(
    @Inject(REQUEST) private readonly request: RequestCoreModel,

    private configService: ConfigService,
  ) {}

  async createSequelizeOptions(): Promise<SequelizeModuleOptions> {
    // const origin = this.request.headers.referer;
    const databaseName = this.configService.get<string>('DATABASE_SYSTEM');

    this.request.institution = {
      id: 0,
      subdomain: 'xyz',
      origin: this.configService.get<string>('APP_LECTOR'),
      databaseName,
    };

    return {
      dialect: this.configService.get<string>('DATABASE_DIALECT') as Dialect,
      port: +this.configService.get<string>('DATABASE_PORT'),
      username: this.configService.get<string>('DATABASE_USERNAME'),
      password: this.configService.get<string>('DATABASE_PASSWORD'),
      database: databaseName,
      host: this.configService.get<string>('DATABASE_HOST'),
      synchronize: true,
      autoLoadModels: true,
      logging: false,
      pool: {
        max: 10,
        min: 0,
        acquire: 30000,
        idle: 5000
      }
    };
  }
}
