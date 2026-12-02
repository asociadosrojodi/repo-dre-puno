import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { DublinCoreEntity } from '../entities/dublin_core.entity';

@Injectable()
export class DublinCoreHelper {
  constructor(
    @InjectModel(DublinCoreEntity, ConnectionEnum.TENANT_CONNECTION)
    private _dublinCoreEntity: typeof DublinCoreEntity,
  ) { }

  async findOne(options: {}) {
    const findDublinCore = await this._dublinCoreEntity.findOne(options);
    if (!findDublinCore) {
      console.log('__Error__', options)
      throw new Error(`No encontramos el dublin core`);
    }
    return findDublinCore;
  }

  async findByEdition(editionId: number) {
    const findDublinCore = await this._dublinCoreEntity.count({
      where: { editionId }
    });
    if (findDublinCore) {
      throw new Error(`La edición con id:${editionId} ya cuenta con Dublin Core`);
    }
  }
}
