import { Injectable } from "@nestjs/common";
import { InjectModel } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Op, Sequelize } from 'sequelize';
import { BookCareerEntity } from "../entities/book_career.entity";
import { CareerEntity } from "../entities/career.entity";
import { CategoryEntity } from "../entities/category.entity";

@Injectable()
export class ConfigBookService {
  constructor(
    @InjectModel(BookCareerEntity, ConnectionEnum.TENANT_CONNECTION)
    private _bookCareerEntity: typeof BookCareerEntity,
    @InjectModel(CareerEntity, ConnectionEnum.TENANT_CONNECTION)
    private _careerEntity: typeof CareerEntity,
    @InjectModel(CategoryEntity, ConnectionEnum.TENANT_CONNECTION)
    private _categoryEntity: typeof CategoryEntity,
  ) { }

  async findAllCC() {
    const find_bc = await this._bookCareerEntity.findAll();

    const careers = await this._careerEntity.findAll({
      attributes: ['id', 'name'],
      where: {
        [Op.or]: [
          { id: { [Op.in]: find_bc.map(i => i.careerId) } },
        ]
      },
      order: [['name', 'asc']],
    });
    const categoriesTenant = await this._categoryEntity.findAll({
      attributes: ['id', 'name', [Sequelize.literal('false'), 'isAssigned']],
      order: [['name', 'asc']],
    });
    const categories = categoriesTenant;

    const result = { careers, categories }
    return result
  }

}