import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { CareerEntity } from '../entities/career.entity';
import { ConnectionEnum } from '@/config/enums/connection.enum';

@Injectable()
export class CareerService {
  constructor(
    @InjectModel(CareerEntity,ConnectionEnum.TENANT_CONNECTION)
    private _careerEntity: typeof CareerEntity,

  ) { }

  async getAll() {
    return await this._careerEntity.findAll({
      attributes: ['id', 'name'],
      order: [['name', 'asc']],
    });
  }
}
