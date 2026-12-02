import { CacheModule, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { TenantModule } from '@/tenant/tenant.module';
import { Environment } from '@/common/utils/env';
import { CommonModule } from './common/common.module';
import { EventsModule } from './events/events.module';
import { CourierModule } from './courier/courier.module';

const envFilePath: string = Environment.path(join(__dirname, '..', 'environments'));
@Module({
  imports: [
    CacheModule.register({
      isGlobal: true,
      host: process.env.REDIS_HOST,
      port: parseInt(process.env.REDIS_PORT),
    }),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath,
    }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'),
      serveRoot: '/public/',
    }),
    TenantModule,
    CommonModule,
    EventsModule,
    CourierModule,
  ],
})
export class AppModule {}
