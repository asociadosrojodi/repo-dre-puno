import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { SequelizeModule } from '@nestjs/sequelize';
import { jwtConstants } from './constants';
import { AuthController } from './controllers/auth.controller';
import { AuthService } from './services/auth.service';
import { JwtStrategy } from './strategy/jwt.strategy';
import { TokenService } from './services/token.service';
import { ConfigService } from '@nestjs/config';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { StudentEntity } from './entities/student.entity';
import { StudentService } from './services/student.service';
import { SettingsModule } from '../settings/settings.module';
import { CommentEntity } from '../book/entities/comment.entity';
import { CareerEntity } from '../book/entities/career.entity';
import { AsyncContextStorage } from '@/common/utils/async-local-storage';
import { VisitsEntity } from './entities/visits.entity';

@Module({
  imports: [
    SequelizeModule.forFeature(
      [StudentEntity ,CommentEntity, CareerEntity, VisitsEntity],
      ConnectionEnum.TENANT_CONNECTION,
    ),
    JwtModule.register({
      secret: jwtConstants.secret,
      signOptions: { expiresIn: jwtConstants.expiresIn },
    }),
    SettingsModule,
  ],
  controllers: [AuthController],
  providers: [
    JwtStrategy,
    AuthService,
    TokenService,
    ConfigService,
    StudentService,
    AsyncContextStorage,
  ],
  exports: [StudentService],
})
export class AuthModule {}
