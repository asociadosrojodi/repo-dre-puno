import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { CareerEntity } from '../entities/career.entity';

@Injectable()
export class CareerHelper {
  constructor(
    @InjectModel(CareerEntity, ConnectionEnum.TENANT_CONNECTION)
    private _careerEntity: typeof CareerEntity,
  ) { }

  async findOne(options: {}) {
    const findCareer = await this._careerEntity.findOne(options);
    if (!findCareer) {
      console.log('__Error__', options)
      throw new Error('No encontramos la carrera')
    };
    return findCareer;
  }

  async findByName(id: number, name: string) {
    const findCareer = await this._careerEntity.count({
      where: {
        id: { [Op.ne]: id },
        name,
      },
    });
    if (findCareer) {
      throw new Error(`Ya se encuentra la carrera con nombre:${name}`)
    };
  }
}
