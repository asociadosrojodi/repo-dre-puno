import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { EditionEntity } from '../entities/edition.entity';

@Injectable()
export class EditionHelper {
  constructor(
    @InjectModel(EditionEntity, ConnectionEnum.TENANT_CONNECTION)
    private _editionEntity: typeof EditionEntity,
  ) { }

  async findOne(options: {}) {
    const findEdition = await this._editionEntity.findOne(options);
    if (!findEdition) {
      console.log('__Error__', options)
      throw new Error(`No encontramos la edición`);
    }
    return findEdition;
  }

  async findByNumberEdition(id: number, bookId: number, numberEdition: number) {
    const findEdition = await this._editionEntity.count({
      where: {
        id: { [Op.ne]: id },
        bookId,
        numberEdition
      },
    });
    if (findEdition) {
      throw new Error(`Ya se encuentra el número de edición: ${numberEdition}`);
    }
  }

  async findByIsbn(id: number, isbn: string) {
    const findEdition = await this._editionEntity.count({
      where: {
        id: { [Op.ne]: id },
        isbn
      },
    });
    if (findEdition) {
      throw new Error(`Ya se encuentra el isbn: ${isbn}`);
    }
  }
}
