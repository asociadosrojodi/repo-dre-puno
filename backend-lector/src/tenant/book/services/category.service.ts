import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { CategoryEntity } from '../entities/category.entity';
import { ConnectionEnum } from '@/config/enums//connection.enum';

@Injectable()
export class CategoryService {
  constructor(
    @InjectModel(CategoryEntity,ConnectionEnum.TENANT_CONNECTION)
    private _categoryEntity: typeof CategoryEntity,
  ) { }

  async getAll() {
    return await this._categoryEntity.findAll({
      attributes: ['id', 'name'],
      order: [['name', 'asc']],
    });
  }


}
