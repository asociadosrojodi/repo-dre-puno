import { HttpException, Injectable, NotFoundException, HttpStatus } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { UserEntity } from '../entities/user.entity';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { UserProfileEntity } from '../entities/user_profile.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(UserEntity, ConnectionEnum.TENANT_CONNECTION)
    private userEntity: typeof UserEntity,
    @InjectModel(UserProfileEntity, ConnectionEnum.TENANT_CONNECTION)
    private userProfileEntity: typeof UserProfileEntity,
  ) {}
   hasFiveMinutesPassed(date1: Date, date2: Date): boolean {
    const differenceInMilliseconds = date2.getTime() - date1.getTime();
    const fiveMinutesInMilliseconds = 5 * 60 * 1000;
    return differenceInMilliseconds >= fiveMinutesInMilliseconds;
  }
  async findByEmail(email: string): Promise<UserEntity | null> {
    const user = await this.userEntity.findOne({
      where: { email },
    });

    if (!user) {
      throw new NotFoundException(`login fallido, Usuario o contraseña incorrectos`);
    }
    if (!user.isActive) {
      throw new HttpException('Usuario inactivo', HttpStatus.BAD_REQUEST);
    }
    if (!user.isEmailVerified) {
      throw new HttpException('Correo no verificado', HttpStatus.BAD_REQUEST);
    }
    if (user.blockedAt!=null) {
      if(!this.hasFiveMinutesPassed(user.blockedAt, new Date())){
        throw new HttpException('Usuario bloqueado, intente nuevamente en unos minutos', HttpStatus.BAD_REQUEST);
      }
      else{
        user.wrongAttemps=0;
        user.blockedAt=null;
        user.save();
      }
    }
    return user;
  }

  async find(id: number): Promise<UserEntity | null> {
    const user = await this.userEntity.findOne({
      where: {
        id,
      },
    });
    if (!user) throw new NotFoundException(`No encontramos el usuario con id:${id}`);
    return user;
  }

  async getUserProfile(userId: number): Promise<UserProfileEntity | null> {
    const user = await this.find(userId);
    const userProfile = await this.userProfileEntity.findOne({
      where: {
        userId: user.id,
      },
    });
    if (!userProfile)
      throw new HttpException(`No encontramos el user profile del usuario con id:${userId}`, 404);
    return userProfile;
  }
}
