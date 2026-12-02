import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { AuthorEntity } from '../entities/author.entity';

@Injectable()
export class AuthorHelper {
  constructor(
    @InjectModel(AuthorEntity, ConnectionEnum.TENANT_CONNECTION)
    private _authorEntity: typeof AuthorEntity,
  ) { }

  async findOne(options: {}) {
    const findAuthor = await this._authorEntity.findOne(options);
    if (!findAuthor) {
      console.log('__Error__', options)
      throw new Error('No encontramos el autor');
    }
    return findAuthor;
  }

  async findByName(id: number, name: string, lastname: string) {
    const findAuthor = await this._authorEntity.count({
      where: {
        id: { [Op.ne]: id },
        name,
        lastname,
      },
    });
    if (findAuthor) {
      throw new Error(`Ya se encuentra el autor con nombre:${name}, ${lastname}`);
    }
  }
}
