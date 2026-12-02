import { Injectable, Scope } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SequelizeModuleOptions, SequelizeOptionsFactory } from '@nestjs/sequelize';
import { Dialect } from 'sequelize/types';
import { HeaderHelper } from '../../common/utils/header';

@Injectable() 
export class TenantConfigService implements SequelizeOptionsFactory {
  constructor(
    private configService: ConfigService,
  ) {}

  async createSequelizeOptions(): Promise<SequelizeModuleOptions> {
    const database = this.configService.get<string>('DATABASE_INSTITUTION');
    const password = HeaderHelper.convertType<string | null>(
      this.configService.get('DATABASE_PASSWORD'),
    );

    const databaseConecction = {
      dialect: this.configService.get<string>('DATABASE_DIALECT') as Dialect,
      port: +this.configService.get<string>('DATABASE_PORT'),
      username: this.configService.get<string>('DATABASE_USERNAME'),
      password: password ? password.toString() : password,
      database: database,
      host: this.configService.get<string>('DATABASE_HOST'),
      synchronize: true,
      autoLoadModels: true,
      logging: false,
      pool: {
        max: 10,
        min: 0,
        acquire: 30000,
        idle: 30000
      }
    };

    return databaseConecction;
  }
}
