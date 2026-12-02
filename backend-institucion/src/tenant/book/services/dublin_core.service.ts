import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Transaction } from 'sequelize';
import { DublinCoreDto } from '../dto/dublin_core.dto';
import { DublinCoreEntity } from '../entities/dublin_core.entity';
import { DublinCoreHelper } from '../helpers/dublin_core.helper';
import { EditionHelper } from '../helpers/edition.helper';

@Injectable()
export class DublinCoreService {
  constructor(
    @InjectModel(DublinCoreEntity, ConnectionEnum.TENANT_CONNECTION)
    private _dublinCoreEntity: typeof DublinCoreEntity,
    private readonly dublinCoreHelper: DublinCoreHelper,
    private readonly editionHelper: EditionHelper,
  ) { }

  async findOneByEdition(editionId: number) {
    const findDublinCore = await this.dublinCoreHelper.findOne({
      where: { editionId },
    });
    return findDublinCore as DublinCoreEntity;
  }

  async create(body: DublinCoreDto, transaction: Transaction) {
    const { editionId } = body;
    await this.editionHelper.findOne({ where: { id: editionId } });
    await this.dublinCoreHelper.findByEdition(editionId);
    const newDublinCore = await this._dublinCoreEntity.create(
      { ...body },
      { transaction }
    );
    return newDublinCore as DublinCoreEntity;
  }

  async update(id: number, body: DublinCoreDto, transaction: Transaction) {
    const { editionId, ...data } = body
    const findDublinCore = await this.dublinCoreHelper.findOne({
      where: { id }
    });
    await findDublinCore.update(
      { ...data },
      { transaction }
    );
    return findDublinCore;
  }

  async delete(id: number, transaction: Transaction) {
    const findDublinCore = await this.dublinCoreHelper.findOne({
      where: { id }
    });
    await findDublinCore.destroy({ transaction });
    return findDublinCore;
  }
}
