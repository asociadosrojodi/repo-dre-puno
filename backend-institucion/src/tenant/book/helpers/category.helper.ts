import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { CategoryEntity } from '../entities/category.entity';

@Injectable()
export class CategoryHelper {
  constructor(
    @InjectModel(CategoryEntity, ConnectionEnum.TENANT_CONNECTION)
    private _categoryEntity: typeof CategoryEntity,
  ) { }

  async findOne(options: {}) {
    const findCategory = await this._categoryEntity.findOne(options);
    if (!findCategory) {
      console.log('__Error__', options)
      throw new Error('No encontramos la categoria');
    }
    return findCategory;
  }

  async findByName(id: number, name: string) {
    const findCategory = await this._categoryEntity.count({
      where: {
        id: { [Op.ne]: id },
        name,
      },
    });
    if (findCategory) {
      throw new Error(`Ya se encuentra la categoria con nombre:${name}`);
    }
  }
}
