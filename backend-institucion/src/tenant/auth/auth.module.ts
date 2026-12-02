import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { SequelizeModule } from '@nestjs/sequelize';
import { jwtConstants } from './constants';
import { AuthController } from './controllers/auth.controller';
import { UserEntity } from './entities/user.entity';
import { AuthService } from './services/auth.service';
import { JwtStrategy } from './strategy/jwt.strategy';
import { MenuOptionEntity } from './entities/menu_option';
import { MenuEntity } from './entities/menu.entity';
import { ModuleEntity } from './entities/module.entity';
import { OptionEntity } from './entities/option.entity';
import { RoleUserEntity } from './entities/role_user.entity';
import { RoleEntity } from './entities/role.entity';
import { UserProfileEntity } from './entities/user_profile.entity';
import { RoleService } from './services/role.service';
import { ModuleService } from './services/module.service';
import { TokenService } from './services/token.service';
import { ConfigService } from '@nestjs/config';
import { SettingsService } from './services/settings.service';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { SettingsEntity } from '../settings/entities/settings.entity';
import { UserService } from './services/user.service';
import { OptionService } from './services/option.service';
import { MenuService } from './services/menu.service';

@Module({
  imports: [
    SequelizeModule.forFeature(
      [
        MenuOptionEntity,
        MenuEntity,
        ModuleEntity,
        OptionEntity,
        RoleUserEntity,
        RoleEntity,
        UserProfileEntity,
        UserEntity,
        SettingsEntity,
      ],
      ConnectionEnum.TENANT_CONNECTION,
    ),
    JwtModule.register({
      secret: jwtConstants.secret,
      signOptions: { expiresIn: jwtConstants.expiresIn },
    }),
  ],
  controllers: [AuthController],
  providers: [
    JwtStrategy,
    AuthService,
    ModuleService,
    RoleService,
    TokenService,
    ConfigService,
    SettingsService,
    UserService,
    OptionService,
    MenuService,
  ],
})
export class AuthModule {}
